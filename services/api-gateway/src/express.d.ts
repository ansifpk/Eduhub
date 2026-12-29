// Request fields added by gateway middleware. Declared here so every handler
// can read them without `as any` casts — same pattern as auth-service's
// presentation/express.d.ts and user-service's src/express.d.ts.
import 'express';

declare global {
    namespace Express {
        interface Request {
            /** Correlation id from X-Request-Id (or generated). */
            requestId?: string;
            /** Backend selected by the proxy (set in the access-log fields). */
            targetService?: string;
        }
    }
}
