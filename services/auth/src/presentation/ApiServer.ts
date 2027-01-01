
import { Server, Socket } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import Redis from 'ioredis';
import kafkaWrapper from '../infrastructure/kafka/kafkaWrapper';
import { InstructorAprovedConsumer } from '../infrastructure/kafka/consumer/instructor-approved-consumer';
import { UserProfileUpdatedConsumer } from '../infrastructure/kafka/consumer/user-profile-updated-consumer';
import { EmailChangedConsumer } from '../infrastructure/kafka/consumer/email-changed-consumer';
import { allowedOrgins, httpServer } from '../app';
import { connectDB } from '../infrastructure/db/models/config';
import { logger } from '../shared/logger';
import dotenv from 'dotenv';
dotenv.config();

interface OnlineUser {
    userId: string;
    socketId: string;
}

export class ApiServer {
    private static io?: Server;
    private static redisClients: Redis[] = [];

    public static async run(port:number):Promise<void>{  
        try {  
            await connectDB();

            //* socket.io over a Redis adapter: rooms/broadcasts reach every
            //* replica, so presence and block events work with 2+ pods
            const redisUrl = process.env.REDIS_URL!;
            const pub = new Redis(redisUrl, { maxRetriesPerRequest: 2 });
            const sub = pub.duplicate();
            // fail fast if Redis is unreachable — same policy as DB/Kafka boot
            await Promise.all([pub.ping(), sub.ping()]);
            ApiServer.redisClients = [pub, sub];

            const io = new Server(httpServer,{
                cors:{
                    origin: allowedOrgins,
                    credentials:true
                },
                path: process.env.SOCKET_PATH || "/auth/socket.io/",
                adapter: createAdapter(pub, sub),
            });
            ApiServer.io = io;

            // presence list is derived from the adapter (global), never from
            // pod-local memory: fetchSockets() sees sockets on all replicas
            const listOnlineUsers = async (): Promise<OnlineUser[]> => {
                const sockets = await io.fetchSockets();
                const seen = new Set<string>();
                const online: OnlineUser[] = [];
                for (const remote of sockets) {
                    const userId = remote.data.userId as string | undefined;
                    if (userId && !seen.has(userId)) {
                        seen.add(userId);
                        online.push({ userId, socketId: remote.id });
                    }
                }
                return online;
            };

            io.on("connection",(socket:Socket)=>{
                const userId = socket.handshake.query.userId as string;
                // one room per user: a block event reaches every tab of that
                // user, on whichever pod their socket lives
                socket.data.userId = userId;
                socket.join(`user:${userId}`);
                void listOnlineUsers().then((online) => io.emit("getOnlineUsers", online));

                socket.on("blockUser",(blockedUserId:string)=>{
                    io.to(`user:${blockedUserId}`).emit(`block:${blockedUserId}`)
                })

                //*disconnect user when
                socket.on("disconnect",()=>{
                    void listOnlineUsers().then((online) => io.emit("getOnlineUsers", online))
                })
            })

            await kafkaWrapper.connect();
            // createConsumer() already connects — no second (floating) connect
            const consumer = await kafkaWrapper.createConsumer("auth-instructor-aproved-group")
            const consumer2 = await kafkaWrapper.createConsumer("auth-profile-updated-group")
            const consumer3 = await kafkaWrapper.createConsumer("email-changed-group")
            await new InstructorAprovedConsumer(consumer).listen()
            await new UserProfileUpdatedConsumer(consumer2).listen()
            await new EmailChangedConsumer(consumer3).listen()
            httpServer.listen(port,()=>logger.info({ port }, "auth service listening"));
        } catch (error) {
            // Fail fast: boot didn't complete (DB/Kafka/Redis unreachable...).
            // Exiting lets the kubelet restart us with clean state instead of
            // leaving a process alive that never listens and only fails probes.
            logger.error({ err: error }, "auth service failed to start");
            process.exit(1);
        }
    }

    /**
     * Graceful shutdown (called from index.ts on SIGTERM/SIGINT):
     * close WS + drain in-flight HTTP (bounded — WS would otherwise hold the
     * server open forever), then drop the Redis connections. Kafka is
     * disconnected by kafkaWrapper afterwards. The client's socket.io will
     * reconnect to the new pod automatically.
     */
    public static async shutdown(): Promise<void> {
        const io = ApiServer.io;
        const closed = new Promise<void>((resolve) => {
            if (!io) {
                resolve();
                return;
            }
            io.close(() => resolve());
        });
        await Promise.race([
            closed,
            new Promise<void>((resolve) => setTimeout(resolve, 5000)),
        ]);
        // safety net: ensure the HTTP server is closed even if io.close()
        // did not close it (no-op/error callback when already closed)
        await new Promise<void>((resolve) => httpServer.close(() => resolve()));
        for (const client of ApiServer.redisClients) {
            try {
                client.disconnect();
            } catch (error) {
                logger.error({ err: error }, "redis connection close failed");
            }
        }
        ApiServer.redisClients = [];
    }
}
