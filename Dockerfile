FROM node:20-alpine AS base

# --- Hardhat Node Service ---
FROM base AS contracts
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install
COPY hardhat.config.js ./
COPY contracts ./contracts
# scripts and test are needed for deployment/testing within the container if we run them there
COPY scripts ./scripts
COPY test ./test
# Expose JSON-RPC port
EXPOSE 8545
CMD ["npx", "hardhat", "node"]

# --- Frontend Service ---
FROM base AS frontend
WORKDIR /app/frontend
COPY frontend/package.json ./
RUN npm install
COPY frontend/ ./
# Expose Next.js port
EXPOSE 3000
CMD ["npm", "run", "dev"]
