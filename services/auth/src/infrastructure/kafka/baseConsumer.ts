import { Consumer } from "kafkajs";
import { Topics } from "@eduhublearning/common";
import kafkaWrapper from "./kafkaWrapper";
import { logger } from "../../shared/logger";

const MAX_ATTEMPTS = 3;
const RETRY_BASE_DELAY_MS = 2000;

/**
 * Reliable replacement for the shared `KafkaConsumer` in @eduhublearning/common
 * (whose listen() swallowed errors and let failing handlers silently lose
 * messages to auto-commit): this one retries, parks failures in a DLQ, and
 * lets subscribe/run errors fail the boot loudly.
 *
 * Type parameter T is the event PAYLOAD — `MyEvent['data']`, not the
 * `{topic, data}` wrapper: the shared Publisher.produce() writes the payload
 * as the message value and hands the parsed payload to onMessage, so
 * consumers parameterize as `BaseKafkaConsumer<FooEvent['data']>` and keep
 * the exact handler signatures they always had.
 */
export abstract class BaseKafkaConsumer<T> {
    abstract topic: Topics;
    abstract groupId: string;

    constructor(protected consumer: Consumer) {}

    abstract onMessage(data: T): Promise<void>;

    async listen(): Promise<void> {
        await this.consumer.subscribe({ topic: this.topic, fromBeginning: true });
        await this.consumer.run({
            eachMessage: async ({ message }) => {
                if (!message.value) return;
                const raw = message.value.toString();
                let data: T;
                try {
                    data = JSON.parse(raw) as T;
                } catch {
                    logger.error({ topic: this.topic, raw }, "kafka message unparseable");
                    return;
                }
                await this.processWithRetry(data, raw);
            },
        });
    }

    private async processWithRetry(data: T, raw: string): Promise<void> {
        for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
            try {
                await this.onMessage(data);
                return;
            } catch (error) {
                logger.error({
                    topic: this.topic,
                    groupId: this.groupId,
                    attempts: attempt,
                    maxAttempts: MAX_ATTEMPTS,
                    err: error,
                }, "kafka handler attempt failed");
                if (attempt < MAX_ATTEMPTS) {
                    await new Promise((resolve) =>
                        setTimeout(resolve, attempt * RETRY_BASE_DELAY_MS)
                    );
                }
            }
        }
        // all attempts failed: park it in the DLQ instead of losing it
        try {
            await kafkaWrapper.producer.send({
                topic: `${this.topic}.dlq`,
                messages: [
                    {
                        value: JSON.stringify({
                            topic: this.topic,
                            failedAt: new Date().toISOString(),
                            data,
                        }),
                    },
                ],
            });
            logger.error({
                topic: this.topic,
                dlqTopic: `${this.topic}.dlq`,
                maxAttempts: MAX_ATTEMPTS,
            }, "kafka message moved to DLQ");
        } catch (dlqError) {
            // last resort: full payload in the log so it can be replayed manually
            logger.error({
                topic: this.topic,
                raw,
                err: dlqError,
            }, "kafka DLQ publish failed — message LOST");
        }
    }
}
