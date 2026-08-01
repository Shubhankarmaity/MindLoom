FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json* ./
COPY packages/ ./packages/
COPY apps/backend/ ./apps/backend/

RUN npm install
RUN npm run build --workspace=apps/backend

FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

COPY package.json package-lock.json* ./
COPY packages/ ./packages/
COPY apps/backend/package.json ./apps/backend/

RUN npm install --only=production

COPY --from=builder /app/apps/backend/dist ./apps/backend/dist
COPY --from=builder /app/packages/ ./packages/

EXPOSE 5000

CMD ["node", "apps/backend/dist/server.js"]
