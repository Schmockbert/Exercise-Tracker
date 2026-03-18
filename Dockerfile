FROM node:24-alpine AS base

RUN apk add --no-cache python3 make g++ postgresql-client
RUN npm install -g pnpm@10

WORKDIR /app

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml tsconfig.base.json tsconfig.json ./

COPY lib/db/package.json ./lib/db/
COPY lib/api-spec/package.json ./lib/api-spec/
COPY lib/api-zod/package.json ./lib/api-zod/
COPY lib/api-client-react/package.json ./lib/api-client-react/
COPY scripts/package.json ./scripts/
COPY artifacts/api-server/package.json ./artifacts/api-server/
COPY artifacts/exercise-tracker/package.json ./artifacts/exercise-tracker/

RUN pnpm install --no-frozen-lockfile

COPY . .

FROM base AS builder

RUN pnpm --filter @workspace/api-spec run codegen
RUN pnpm --filter @workspace/exercise-tracker run build
RUN pnpm --filter @workspace/api-server run build

FROM node:24-alpine AS runner

RUN apk add --no-cache postgresql-client
RUN npm install -g pnpm@10

WORKDIR /app

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY lib/db/package.json ./lib/db/
COPY lib/api-spec/package.json ./lib/api-spec/
COPY lib/api-zod/package.json ./lib/api-zod/
COPY lib/api-client-react/package.json ./lib/api-client-react/
COPY scripts/package.json ./scripts/
COPY artifacts/api-server/package.json ./artifacts/api-server/
COPY artifacts/exercise-tracker/package.json ./artifacts/exercise-tracker/

RUN pnpm install --no-frozen-lockfile --prod

COPY --from=builder /app/artifacts/api-server/dist ./artifacts/api-server/dist
COPY --from=builder /app/artifacts/exercise-tracker/dist/public ./artifacts/exercise-tracker/dist

COPY lib/db/drizzle.config.ts ./lib/db/drizzle.config.ts
COPY lib/db/src ./lib/db/src

COPY docker-entrypoint.sh ./docker-entrypoint.sh
RUN chmod +x ./docker-entrypoint.sh

ENV PORT=3000
ENV NODE_ENV=production

EXPOSE 3000

ENTRYPOINT ["./docker-entrypoint.sh"]
