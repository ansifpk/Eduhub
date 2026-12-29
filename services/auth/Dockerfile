
# node:24 required: @prometheus-io/client engines = ^22 || ^24 || >=26
# (node:20 went EOL in April 2026)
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

ENV PORT=3000
EXPOSE 3000

USER node
CMD ["node", "dist/index.js"]
