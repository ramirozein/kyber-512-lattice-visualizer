FROM node:24-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY angular.json tsconfig.json tsconfig.app.json .postcssrc.json ./
COPY src ./src
COPY public ./public

RUN npm run build


FROM oven/bun:1.4.2-alpine

WORKDIR /app

COPY docker/serve.mjs ./
COPY --from=build /app/dist/modelo-cifrado/browser ./browser

ENV NODE_ENV=production PORT=8080
EXPOSE 8080
USER bun

CMD ["bun", "serve.mjs"]
