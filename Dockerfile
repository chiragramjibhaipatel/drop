# Two stages only because we want bun's installer with node's runtime.
# Deps are installed inside the image, never copied from the host: several
# packages (lightningcss, esbuild, oxc) ship platform-specific binaries.
FROM oven/bun:1.3.14 AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

FROM node:24.14.1-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY . .
EXPOSE 44100
CMD ["node", "--import", "remix/node-tsx", "server.ts"]
