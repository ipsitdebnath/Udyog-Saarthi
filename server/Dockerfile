# Multi-stage production Dockerfile for Udyog Saarthi Backend
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .

FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5001

COPY --from=builder /app ./

EXPOSE 5001

USER node

CMD ["node", "src/server.js"]
