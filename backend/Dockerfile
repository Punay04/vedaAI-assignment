FROM node:20-bookworm-slim AS deps

WORKDIR /app
COPY package*.json ./
RUN npm install

FROM deps AS dev
WORKDIR /app
COPY tsconfig.json ./
COPY src ./src
EXPOSE 5050
CMD ["npm", "run", "dev"]

FROM deps AS builder
WORKDIR /app
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM node:20-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist

EXPOSE 5050
CMD ["npm", "run", "start"]
