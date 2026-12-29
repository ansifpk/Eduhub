import mongoose from "mongoose";
import dotenv from 'dotenv';
import { logger } from "../../../shared/logger";
dotenv.config();


// Must await: ApiServer calls this before listen(), so a rejection here aborts
// boot (probes keep the pod unready). Retries transient failures (the Atlas
// ETIMEDOUT we saw kill a pod at startup needs no manual delete anymore);
// after MONGO_CONNECT_ATTEMPTS the last error propagates -> ApiServer exits.
const MONGO_CONNECT_ATTEMPTS = 5;
const MONGO_RETRY_DELAY_MS = 5000;

export const connectDB = async (): Promise<void> => {
    for (let attempt = 1; attempt <= MONGO_CONNECT_ATTEMPTS; attempt++) {
        try {
            await mongoose.connect(process.env.MONGO_URL!);
            logger.info("mongodb connected");
            return;
        } catch (error) {
            logger.error({
                attempt,
                maxAttempts: MONGO_CONNECT_ATTEMPTS,
                err: error,
            }, "mongodb connect attempt failed");
            if (attempt === MONGO_CONNECT_ATTEMPTS) throw error;
            await new Promise((resolve) => setTimeout(resolve, MONGO_RETRY_DELAY_MS));
        }
    }
};