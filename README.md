# MerkleMint NFT Launchpad

A full-featured NFT launchpad implementing ERC-721, Merkle Tree allowlists, and a Next.js minting DApp.

## 🌟 Features

- **Smart Contract**: 
  - ERC-721 Standard (OpenZeppelin)
  - Gas-efficient Allowlist using Merkle Proofs
  - Public Minting
  - Metadata Reveal Mechanism
  - Owner-only administrative functions (Pause, Withdraw, Setters)
- **Frontend**:
  - Next.js & React
  - Wallet connection via RainbowKit & Wagmi
  - Real-time supply and status tracking
  - Automatic Merkle Proof verification for allowlist
- **Infrastructure**:
  - Dockerized setup (Hardhat Node + Frontend)
  - Automated deployment scripts

## 🛠 Prerequisites

- Docker & Docker Compose
- Node.js (v18+)

## 🚀 Getting Started

### 1. Environment Setup

Copy the example environment file:
```bash
cp .env.example .env
```
Fill in the necessary variables (or leave defaults for local testing).

### 2. Run with Docker (Recommended)

Start the entire stack (Blockchain + DApp):
```bash
docker-compose up --build
```
- **Frontend**: http://localhost:3000
- **Hardhat Node**: http://localhost:8545

### 3. Manual Run (Development)

**Terminal 1: Blockchain**
```bash
npm install
npx hardhat node
```

**Terminal 2: Deploy & Scripts**
```bash
# Deploy Contract
npx hardhat run scripts/deploy.js --network localhost

# Generate Merkle Root (from allowlist.json)
node scripts/generate-merkle.js
```

**Terminal 3: Frontend**
```bash
cd frontend
npm install
npm run dev
```

## 📂 Project Structure

- `contracts/`: Solidity smart contracts (`MyNFT.sol`)
- `frontend/`: Next.js DApp source code
- `scripts/`: Deployment and off-chain utility scripts
- `test/`: Hardhat unit tests
- `docker-compose.yml`: Container orchestration

## 🧪 Testing

Run smart contract unit tests:
```bash
npx hardhat test
```

## 📜 License

MIT
