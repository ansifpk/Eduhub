
import 'dotenv/config';

import { createApp, loadConfig, routesFor } from './app.js';

const PORT = Number(process.env.PORT || process.env.GATEWAY_PORT || 3006);
const config = loadConfig();
const app = createApp(config);
const routes = routesFor(config);

const server = app.listen(PORT, () => {
  console.log(`gateway listening on :${PORT}`);
  console.log(
    JSON.stringify({
      routes,
      rateLimit: { max: config.rateLimitMax, windowMs: config.rateLimitWindowMs },
      redis: config.redisUrl ? 'configured' : 'not configured (per-pod limit only)',
    })
  );
});

