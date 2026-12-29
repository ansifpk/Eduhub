import mongoose from "mongoose";
import dotenv from 'dotenv';
dotenv.config();


// Must await: ApiServer calls this before listen(), so a rejection here aborts
// boot (probes keep the pod unready). The old version fired a floating
// .then() with no .catch — await returned immediately and a failed connect
// became an unhandled rejection that killed the process at a random point.
export const connectDB = async (): Promise<void> => {
    await mongoose.connect(process.env.MONGO_URL!);
    console.log("Auth service mongodb connected");
};