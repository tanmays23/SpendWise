FROM node:22-slim

WORKDIR /app

# Install OpenSSL for Prisma compatibility.
RUN apt-get update -y && apt-get install -y openssl \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci

COPY prisma ./prisma
COPY prisma.config.ts ./

RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" npx prisma generate

COPY . .

EXPOSE 3000

CMD ["npm", "run", "start"]
