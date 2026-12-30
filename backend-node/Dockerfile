FROM node:22-slim

WORKDIR /app

# Install backend dependencies from the lockfile.
COPY package*.json ./
RUN npm ci

# Copy Prisma configuration and schema.
COPY prisma ./prisma
COPY prisma.config.ts ./

# Generate Prisma Client inside the image.
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" npx prisma generate

# Copy backend application code.
COPY . .

# Backend listens on port 3000.
EXPOSE 3000

# Start the Express server.
CMD ["npm", "run", "start"]

