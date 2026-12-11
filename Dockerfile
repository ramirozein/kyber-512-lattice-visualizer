FROM oven/bun:1.4.2-alpine AS bun-base

FROM node:26-alpine AS build

WORKDIR /app

COPY --from=bun-base /usr/local/bin/bun /usr/local/bin/bun
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY angular.json tsconfig.json tsconfig.app.json .postcssrc.json ./
COPY src ./src
COPY public ./public
COPY scripts/build.mjs ./scripts/

ARG SITE_ORIGIN

RUN bun run build


FROM bun-base AS runtime

WORKDIR /app

COPY scripts/serve.mjs ./
COPY --from=build /app/dist/kyber-512-lattice-visualizer/browser ./browser

ENV NODE_ENV=production PORT=3000
EXPOSE 3000
USER bun

CMD ["bun", "serve.mjs"]
