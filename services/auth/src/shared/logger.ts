import pino from "pino";

/**
 * pino logger — one JSON line per entry on stdout:
 *
 *   {"level":"info","time":"2026-12-29T...Z","service":"auth-service",
 *    "msg":"...", ...context}
 *
 * Configured to keep the team's agreed log shape:
 *   - `time` as ISO-8601 (pino's default is epoch ms),
 *   - `level` as the label string ("info") instead of the numeric code,
 *   - `service` on every line (SERVICE_NAME, default auth-service),
 *   - `err` through pino's standard serializer ({type,message,stack,...}).
 *
 * Call convention is pino's native one — context first, message last:
 *
 *   logger.error({ topic, groupId, attempts, err }, "kafka handler attempt failed");
 *
 * so pino tooling (pino-http, pino-pretty, transports, redaction) works
 * unmodified. LOG_LEVEL env controls verbosity (default "info").
 */
export const logger = pino(
    {
        level: process.env.LOG_LEVEL ?? "info",
        base: { service: process.env.SERVICE_NAME ?? "auth-service" },
        timestamp: pino.stdTimeFunctions.isoTime,
        formatters: {
            level: (label) => ({ level: label }),
        },
        serializers: {
            err: pino.stdSerializers.err,
        },
    },
    // sync stdout: shutdown calls process.exit() right after its last log
    // line — pino's default async sonic-boom buffer would drop it
    pino.destination({ dest: 1, sync: true })
);
