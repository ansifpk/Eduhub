import dotenv from 'dotenv';
dotenv.config();
import { ApiServer } from './presentation/ApiServer';
import kafkaWrapper from './infrastructure/kafka/kafkaWrapper';
import { logger } from './shared/logger';

// Graceful shutdown: drain HTTP/WS + leave Kafka consumer groups cleanly
// (a hard process.exit() on SIGTERM left sockets dangling and forced
// rebalances on every rollout). A10s watchdog guarantees we never hang the
// kubelet's termination grace period.
async function shutdown(signal: string): Promise<void> {
    logger.info({ signal }, "shutdown initiated");
    const watchdog = setTimeout(() => {
        logger.error({ timeoutMs: 10_000 }, "shutdown timed out — forcing exit");
        process.exit(1);
    }, 10_000);
    
    try {
        await ApiServer.shutdown();          // WS + HTTP + redis
        await kafkaWrapper.disconnectFromKafka(); // consumers leave groups, producer drops
    } catch (error) {
        logger.error({ err: error }, "shutdown error");
    }
    clearTimeout(watchdog);
    process.exit(0);
}

function main() {
    ApiServer.run(Number(process.env.PORT!))
    process.on("SIGTERM", () => void shutdown("SIGTERM"));
    process.on("SIGINT", () => void shutdown("SIGINT"));
}
main();
