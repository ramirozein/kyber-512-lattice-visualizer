FROM node:26-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY angular.json tsconfig.json tsconfig.app.json .postcssrc.json ./
COPY src ./src
COPY public ./public

RUN npm run build


FROM oven/bun:1.4.2-alpine

WORKDIR /app

COPY scripts/serve.mjs ./
COPY --from=build /app/dist/kyber-512-lattice-visualizer/browser ./browser

ENV NODE_ENV=production PORT=3000
EXPOSE 3000
USER kyber

CMD ["bun", "serve.mjs"]
