
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import crypto from 'node:crypto';
import { Redis } from 'ioredis';
import type { RedisOptions } from 'ioredis';

export interface RouteTarget {
  prefix: string;
  target: string;
  service: string;
}

/** The Redis surface the rate limiter uses — ioredis and test fakes both fit. */
export interface RedisLike {
  status: string;
  on(event: string, listener: (...args: any[]) => void): unknown;
  eval(script: string, numkeys: number, ...args: (string | number)[]): Promise<unknown>;
}

export type RedisFactory = (url: string, options: RedisOptions) => RedisLike;

/** Effective startup configuration (README "where settings come from"). */
export interface GatewayConfig {
  authUrl: string;
  categoryUrl: string;
  courseUrl: string;
  messageUrl: string;
  profileUrl: string;
  purchaseUrl: string;
  rateLimitMax: number;
  rateLimitWindowMs: number;
  bodyLimit: string;
  redisUrl: string;
}

export interface CreateAppOptions extends Partial<GatewayConfig> {
  /** Inject a fake Redis client in tests (default: real ioredis). */
  createRedis?: RedisFactory;
  /** Inject a fake fetch in tests (default: global fetch). */
  fetchImpl?: typeof fetch;
}

const trim = (u: string): string => String(u || '').replace(/\/+$/, '');

export function loadConfig(env: NodeJS.ProcessEnv = process.env): GatewayConfig {
  return {
    authUrl: trim(env.AUTH_SERVICE_URL || 'http://localhost:3000'),
    categoryUrl: trim(env.CATEGORY_SERVICE_URL || 'http://localhost:3001'),
    courseUrl: trim(env.COURSE_SERVICE_URL || 'http://localhost:3002'),
    messageUrl: trim(env.MESSAGE_SERVICE_URL || 'http://localhost:3003'),
    profileUrl: trim(env.PROFILE_SERVICE_URL || 'http://localhost:3004'),
    purchaseUrl: trim(env.PURCHASE_SERVICE_URL || 'http://localhost:3005'),
    rateLimitMax: Number(env.RATE_LIMIT_MAX || 120),
    rateLimitWindowMs: Number(env.RATE_LIMIT_WINDOW_MS || 60000),
    bodyLimit: env.BODY_LIMIT || '1mb',
    redisUrl: env.REDIS_URL || 'redis://127.0.0.1:6379',
  };
}

export function routesFor(
  cfg: Pick<GatewayConfig, 'authUrl' | 'categoryUrl' | 'courseUrl' | 'messageUrl' | 'profileUrl' | 'purchaseUrl'>
): RouteTarget[] {
  return [
    { prefix: '/auth', target: cfg.authUrl, service: 'auth-service' },
    { prefix: '/category', target: cfg.categoryUrl, service: 'category-service' },
    { prefix: '/course', target: cfg.courseUrl, service: 'course-service' },
    { prefix: '/message', target: cfg.messageUrl, service: 'message-service' },
    { prefix: '/profile', target: cfg.profileUrl, service: 'profile-service' },
    { prefix: '/purchase', target: cfg.purchaseUrl, service: 'purchase-service' },
  ];
}

const HOP_BY_HOP = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
  'host',
  'content-length',
]);

// Identity headers are the gateway's to set, never the caller's: a client
// must not be able to send x-user-id/x-user-role straight to a backend.
const CLIENT_IDENTITY_HEADERS = new Set(['x-user-id', 'x-user-name', 'x-user-role']);

// INCR + set the TTL only on the first hit, atomically (single Lua script):
// concurrent pods can't lose an update and the key always expires by itself.
const LIMIT_SCRIPT = `
local c = redis.call('INCR', KEYS[1])
if c == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end
local ttl = redis.call('PTTL', KEYS[1])
return {c, ttl}
`;

const REDIS_OPTIONS: RedisOptions = {
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false, // reject commands immediately while disconnected
  connectTimeout: 1000,
  retryStrategy: (times: number) => Math.min(times * 500, 5000), // keep reconnecting
};

interface BackendHealth {
  service: string;
  ok: boolean;
  status?: number;
  latencyMs: number;
  error?: string;
}

interface Bucket {
  count: number;
  resetAt: number;
}

interface RateLimitResult {
  count: number;
  retryAfterMs: number;
  backend: 'redis' | 'memory';
}

function createApp(options: CreateAppOptions = {}) {
  const envConfig = loadConfig();
  const cfg: GatewayConfig = {
    authUrl: options.authUrl ?? envConfig.authUrl,
    categoryUrl: options.categoryUrl ?? envConfig.categoryUrl,
    courseUrl: options.courseUrl ?? envConfig.courseUrl,
    messageUrl: options.messageUrl ?? envConfig.messageUrl,
    profileUrl: options.profileUrl ?? envConfig.profileUrl,
    purchaseUrl: options.purchaseUrl ?? envConfig.purchaseUrl,
    rateLimitMax: options.rateLimitMax ?? envConfig.rateLimitMax,
    rateLimitWindowMs: options.rateLimitWindowMs ?? envConfig.rateLimitWindowMs,
    bodyLimit: options.bodyLimit ?? envConfig.bodyLimit,
    redisUrl: options.redisUrl ?? envConfig.redisUrl,
  };
  const RATE_LIMIT_MAX = cfg.rateLimitMax;
  const RATE_LIMIT_WINDOW_MS = cfg.rateLimitWindowMs;
  const REDIS_URL = cfg.redisUrl;
  const fetchImpl: typeof fetch = options.fetchImpl ?? fetch;
  const createRedis: RedisFactory =
    options.createRedis ?? ((url: string, opts: RedisOptions): RedisLike => new Redis(url, opts));

  const ROUTES: RouteTarget[] = routesFor(cfg);

  const app = express();
  app.disable('x-powered-by');
  // Behind ingress-nginx we trust X-Forwarded-For so rate limiting is per client.
  app.set('trust proxy', true);

  // ---------------------------------------------------------------------------
  // 1. Request ID: accept the caller's, otherwise mint one; always echo it back.
  // ---------------------------------------------------------------------------
  app.use((req, res, next) => {
    const incoming = req.headers['x-request-id'];
    req.requestId =
      typeof incoming === 'string' && incoming.length > 0 && incoming.length <= 128
        ? incoming
        : crypto.randomUUID();
    res.setHeader('X-Request-Id', req.requestId);
    next();
  });

  // ---------------------------------------------------------------------------
  // 2. Access log: one structured JSON line per request, no secrets logged.
  // ---------------------------------------------------------------------------
  app.use((req, res, next) => {
    const start = process.hrtime.bigint();
    res.on('finish', () => {
      const durationMs = Math.round(Number(process.hrtime.bigint() - start) / 1e4) / 100;
      console.log(
        JSON.stringify({
          ts: new Date().toISOString(),
          requestId: req.requestId,
          method: req.method,
          path: req.originalUrl,
          status: res.statusCode,
          durationMs,
          ip: req.ip,
          service: req.targetService || 'gateway',
        })
      );
    });
    next();
  });

  // ---------------------------------------------------------------------------
  // 3. Health: /healthz aggregates backends, /healthz/live is self-only.
  //    The liveness and readiness probes both use /healthz/live: a proxy whose
  //    readiness depended on six other services would never go Ready during a
  //    rolling restart of one of them, taking the whole ingress down with it.
  // ---------------------------------------------------------------------------
  async function checkBackend(name: string, target: string): Promise<BackendHealth> {
    const start = Date.now();
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2000);
    try {
      const r = await fetchImpl(`${target}/healthz`, { signal: ctrl.signal });
      // Backends expose a real /healthz now: 200 = connected and ready,
      // 503 = process up but not ready (e.g. MongoDB down). Any other
      // status (an old image still rolling) counts as not ready.
      return { service: name, ok: r.status === 200, status: r.status, latencyMs: Date.now() - start };
    } catch (err) {
      const e = err as Error;
      return {
        service: name,
        ok: false,
        error: e.name === 'AbortError' ? 'timeout' : e.message,
        latencyMs: Date.now() - start,
      };
    } finally {
      clearTimeout(timer);
    }
  }

  app.get('/healthz', async (req, res) => {
    const backends = await Promise.all(ROUTES.map((r) => checkBackend(r.service, r.target)));
    const ok = backends.every((b) => b.ok);
    res.status(ok ? 200 : 503).json({
      status: ok ? 'ok' : 'degraded',
      service: 'gateway',
      requestId: req.requestId,
      backends,
    });
  });

  app.get('/healthz/live', (req, res) => {
    res.json({ status: 'ok', service: 'gateway', uptimeSeconds: Math.round(process.uptime()) });
  });

  // Public, unthrottled introspection of the running route table.
  app.get('/gateway', (req, res) => {
    res.json({
      service: 'gateway',
      requestId: req.requestId,
      routes: ROUTES.map((r) => ({ prefix: r.prefix, target: r.service })),
      unmatched: '404 (no default route)',
      rateLimit: {
        max: RATE_LIMIT_MAX,
        windowMs: RATE_LIMIT_WINDOW_MS,
        backend: redisReady() ? 'redis (cluster-wide)' : 'memory (per-pod, degraded)',
      },
      auth: 'delegated to backends (cookie-based, verified per request)',
      uptimeSeconds: Math.round(process.uptime()),
    });
  });

  // ---------------------------------------------------------------------------
  // 4. Rate limiting: fixed-window counter per client IP.
  //    Backed by Redis so the limit is CLUSTER-WIDE: every gateway replica
  //    increments the same key, so RATE_LIMIT_MAX means exactly that no matter
  //    how many pods are running. If Redis is unreachable we degrade to the
  //    per-pod in-memory counter (still limits, just locally) — we never fail
  //    open. Health probes never consume the budget: kubelet shares one IP.
  // ---------------------------------------------------------------------------
  const buckets = new Map<string, Bucket>(); // local fallback: ip -> { count, resetAt }

  let redis: RedisLike | null = null;
  let redisDown = false;

  redis = createRedis(REDIS_URL, REDIS_OPTIONS);
  redis.on('error', (err: Error) => {
    if (!redisDown) {
      redisDown = true;
      console.error(
        JSON.stringify({
          ts: new Date().toISOString(),
          level: 'error',
          msg: 'redis unavailable — rate limiting degraded to per-pod memory',
          error: err.message,
        })
      );
    }
  });
  redis.on('ready', () => {
    if (redisDown) {
      redisDown = false;
      console.log(
        JSON.stringify({
          ts: new Date().toISOString(),
          msg: 'redis reconnected — cluster-wide rate limiting active',
        })
      );
    }
  });

  function localCount(ip: string, now: number): RateLimitResult {
    let bucket = buckets.get(ip);
    if (!bucket || now >= bucket.resetAt) {
      bucket = { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
      buckets.set(ip, bucket);
    }
    bucket.count += 1;
    return { count: bucket.count, retryAfterMs: bucket.resetAt - now, backend: 'memory' };
  }

  function redisReady(): boolean {
    return redis !== null && !redisDown && redis.status === 'ready';
  }

  async function rateLimit(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (req.path === '/healthz' || req.path.startsWith('/healthz/')) return next(); // probes

      const ip = req.ip || 'unknown';
      const now = Date.now();

      let result: RateLimitResult | null = null;
      if (redisReady()) {
        try {
          const reply = (await redis!.eval(LIMIT_SCRIPT, 1, `ratelimit:${ip}`, String(RATE_LIMIT_WINDOW_MS))) as [unknown, unknown];
          const count = Number(reply[0]);
          const ttl = Number(reply[1]);
          result = { count, retryAfterMs: ttl > 0 ? ttl : RATE_LIMIT_WINDOW_MS, backend: 'redis' };
        } catch (err) {
          const e = err as Error;
          console.error(
            JSON.stringify({
              ts: new Date().toISOString(),
              level: 'error',
              msg: 'redis rate-limit failed, using local counter for this request',
              error: e.message,
            })
          );
        }
      }
      if (!result) result = localCount(ip, now);

      res.setHeader('X-RateLimit-Limit', String(RATE_LIMIT_MAX));
      res.setHeader('X-RateLimit-Remaining', String(Math.max(0, RATE_LIMIT_MAX - result.count)));

      if (result.count > RATE_LIMIT_MAX) {
        const retryAfter = Math.max(1, Math.ceil(result.retryAfterMs / 1000));
        res.setHeader('Retry-After', String(retryAfter));
        res.status(429).json({
          error: 'rate limit exceeded',
          limit: RATE_LIMIT_MAX,
          windowMs: RATE_LIMIT_WINDOW_MS,
          retryAfterSeconds: retryAfter,
          requestId: req.requestId,
        });
        return;
      }
      next();
    } catch (err) {
      // Unexpected failure: log loudly and let the request through — a broken
      // limiter must not take the whole gateway down.
      const e = err as Error;
      console.error(
        JSON.stringify({ ts: new Date().toISOString(), level: 'error', msg: 'rate limiter error', error: e.message })
      );
      if (!res.headersSent) next();
    }
  }

  // Periodically drop expired buckets so the local map cannot grow unbounded.
  setInterval(() => {
    const now = Date.now();
    for (const [ip, bucket] of buckets) if (now >= bucket.resetAt) buckets.delete(ip);
  }, Math.max(1000, RATE_LIMIT_WINDOW_MS)).unref();

  app.use(rateLimit);

  // ---------------------------------------------------------------------------
  // 5. Body: keep it raw so the gateway can forward it byte-for-byte
  //    (Stripe's webhook signature check depends on the exact bytes).
  // ---------------------------------------------------------------------------
  app.use(express.raw({ type: () => true, limit: cfg.bodyLimit }));

  // ---------------------------------------------------------------------------
  // 6. Internal cluster-only endpoints are never exposed through the gateway —
  //    rejected before the proxy so they never reveal anything about the cluster.
  // ---------------------------------------------------------------------------
  app.use((req, res, next) => {
    const p = req.path;
    if (p === '/internal' || p.startsWith('/internal/') || p.startsWith('/auth/internal')) {
      res.status(404).json({ error: 'not found', requestId: req.requestId });
      return;
    }
    next();
  });

  // ---------------------------------------------------------------------------
  // 7. Proxy: forward to the matching backend, preserving path and query.
  // ---------------------------------------------------------------------------
  function targetFor(path: string): RouteTarget | null {
    return ROUTES.find((r) => path === r.prefix || path.startsWith(`${r.prefix}/`)) ?? null;
  }

  async function proxy(req: Request, res: Response, route: RouteTarget): Promise<void> {
    const { target, service } = route;
    req.targetService = service;

    const headers: Record<string, string | string[]> = {};
    for (const [key, value] of Object.entries(req.headers)) {
      if (!HOP_BY_HOP.has(key) && !CLIENT_IDENTITY_HEADERS.has(key) && value !== undefined) headers[key] = value;
    }
    headers['x-request-id'] = req.requestId!;

    // undici's HeadersInit / BodyInit are narrower than Node's header/buffer
    // types, but fetch accepts them verbatim at runtime (the gateway used
    // plain fetch before the TypeScript port) — cast at this boundary only.
    const init: RequestInit = { method: req.method, headers: headers as unknown as HeadersInit };
    if (Buffer.isBuffer(req.body) && req.body.length > 0) {
      init.body = req.body as unknown as BodyInit;
      headers['content-length'] = String(req.body.length);
    }

    let upstream;
    try {
      upstream = await fetchImpl(`${target}${req.originalUrl}`, init);
    } catch (err) {
      const e = err as Error;
      console.error(
        JSON.stringify({
          ts: new Date().toISOString(),
          level: 'error',
          requestId: req.requestId,
          msg: 'upstream unreachable',
          service,
          target,
          error: e.message,
        })
      );
      res.status(502).json({ error: 'bad gateway', detail: `${service} unreachable`, requestId: req.requestId });
      return;
    }

    const outHeaders: Record<string, string> = {};
    upstream.headers.forEach((value, key) => {
      // set-cookie is handled separately: Headers.forEach collapses duplicates
      // into one comma-joined value, which would corrupt a login response that
      // sets accessToken + refreshToken + role cookies together.
      if (!HOP_BY_HOP.has(key) && key !== 'set-cookie') outHeaders[key] = value;
    });

    res.status(upstream.status);
    res.set(outHeaders);
    const getSetCookie = (upstream.headers as Headers & { getSetCookie?: () => string[] }).getSetCookie;
    const setCookies = typeof getSetCookie === 'function' ? getSetCookie.call(upstream.headers) : [];
    if (setCookies.length > 0) res.setHeader('set-cookie', setCookies);

    const buf = Buffer.from(await upstream.arrayBuffer());
    res.end(buf);
  }

  app.use((req, res) => {
    const route = targetFor(req.path);
    if (!route) {
      res.status(404).json({
        error: 'no route',
        path: req.path,
        requestId: req.requestId,
        routes: ROUTES.map((r) => r.prefix),
      });
      return;
    }
    proxy(req, res, route).catch((err: unknown) => {
      const e = err as Error;
      console.error(
        JSON.stringify({ ts: new Date().toISOString(), level: 'error', requestId: req.requestId, msg: 'proxy failed', error: e.message })
      );
      if (!res.headersSent) res.status(500).json({ error: 'gateway error', requestId: req.requestId });
    });
  });

  return app;
}

export { createApp };
