# Multi-stage build: compile TypeScript in the build stage, ship only the
# compiled JS + production dependencies in the final image.
#
# Built from THIS folder (like every other service):
#   docker build -t login-demo/auth-service:1.0 services/auth-service
# Connection settings come from the environment (k8s Secret) — the image ships
# no .env (secrets stay out of images); src/config/mongodb.ts reads MONGODB_URL.

# --- build stage: tsc -------------------------------------------------------
FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY tsconfig.json tsconfig.build.json ./
COPY src ./src
RUN npm run build && npm prune --omit=dev --no-audit --no-fund

# --- runtime stage: compiled JS only ---------------------------------------
FROM node:24-alpine
WORKDIR /app

COPY package.json package-lock.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist

ENV PORT=3006
EXPOSE 3006

USER node
CMD ["node", "dist/index.js"]
