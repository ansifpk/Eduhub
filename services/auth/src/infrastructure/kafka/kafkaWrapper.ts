import { Consumer, Kafka, Partitioners, Producer } from 'kafkajs'
import dotenv from 'dotenv';
import { logger } from "../../shared/logger";
dotenv.config(); 

class KafkaWrapper {
    private _kafka: Kafka
    private _producer?: Producer;
    private _consumer?: Consumer;
    private _consumers: Consumer[] = [];
    constructor() {                
        this._kafka = new Kafka({
            clientId: 'auth-service',
            brokers: [process.env.KAFKA_BROKER!],
        })
    }

    async connect(): Promise<void> {
        try {
            this._producer = this._kafka.producer({ createPartitioner: Partitioners.DefaultPartitioner });
            await this._producer.connect();
            logger.info({ clientId: 'auth-service', brokers: process.env.KAFKA_BROKER }, "kafka producer connected");
        } catch (error) {
            // rethrow: boot must fail fast (ApiServer exits, kubelet restarts)
            // instead of serving traffic where every publish throws at request
            logger.error({ brokers: process.env.KAFKA_BROKER, err: error }, "kafka producer connect failed");
            throw error;
        }
    }

    get producer() {
        if (!this._producer) throw new Error('not producer initialized');
        return this._producer
    };

    get consumer() {
        if (!this._consumer) throw new Error('consumer not initialized');
        return this._consumer;
    }
    
    async createConsumer(groupId: string) {
        this._consumer = this._kafka.consumer({ groupId,retry: { retries: 5 } });
        await this._consumer.connect();
        this._consumers.push(this._consumer);
        logger.info({ groupId }, "kafka consumer connected");
        return this.consumer
    }



    async disconnectFromKafka() {
        // graceful shutdown: leave all consumer groups cleanly (avoids the
        // rebalance storm on every rollout), then drop the producer
        for (const consumer of this._consumers) {
            try {
                await consumer.disconnect();
            } catch (error) {
                logger.error({ err: error }, "kafka consumer disconnect failed");
            }
        }
        this._consumers = [];
        try {
            await this._producer?.disconnect();
            logger.info("kafka disconnected")
        } catch (error) {
            logger.error({ err: error }, "kafka producer disconnect failed");
        }
    }
}

const kafkaWrapper = new KafkaWrapper();

export default kafkaWrapper