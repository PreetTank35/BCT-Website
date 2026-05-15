# ⛓️ Blockchain Voting System

A **production-grade, decentralized voting platform** built on blockchain technology. Every vote is permanently recorded on-chain, ensuring complete transparency, immutability, and verifiability.

![Blockchain](https://img.shields.io/badge/Blockchain-Polygon-purple)
![Solidity](https://img.shields.io/badge/Solidity-0.8.24-blue)
![React](https://img.shields.io/badge/React-18-cyan)
![License](https://img.shields.io/badge/License-MIT-green)

---

## 🚀 Quick Start (3 Commands)

### Prerequisites
- **Node.js** v18+ installed ([Download](https://nodejs.org/))
- **MetaMask** browser extension ([Install](https://metamask.io/download/))

### Setup & Run

```bash
# 1. Install all dependencies (root + frontend)
npm install && cd frontend && npm install && cd ..

# 2. Compile contract, generate ABI, create PDF documentation
npm run setup

# 3. Start local blockchain + deploy contract + launch frontend
npm run dev
```

Then:
1. Open **http://localhost:5173** in your browser
2. Click **"Connect Wallet"** (MetaMask will prompt)
3. Import a Hardhat test account into MetaMask (see below)
4. **Vote** and see real blockchain proof instantly!

---

## 🦊 MetaMask Setup for Local Development

### Add Hardhat Network to MetaMask
1. Open MetaMask → Settings → Networks → Add Network
2. Fill in:
   - **Network Name:** Hardhat Local
   - **RPC URL:** http://127.0.0.1:8545
   - **Chain ID:** 31337
   - **Currency Symbol:** ETH

### Import Test Account
Use Hardhat's default Account #0 (has 10,000 ETH):
- **Private Key:** `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`

> ⚠️ **NEVER use this key for real funds!** This is a well-known test key.

---

## 📁 Project Structure

```
blockchain-voting-system/
├── contracts/
│   └── BlockchainVoting.sol     # Solidity smart contract
├── frontend/
│   ├── src/
│   │   ├── components/          # Navbar, WalletConnect, TransactionModal, BlockchainPanel
│   │   ├── context/             # Web3Context, VotingContext
│   │   ├── pages/               # Home, Voting, Results, BlockchainActivity
│   │   ├── config/              # Auto-generated contract config (ABI + address)
│   │   └── utils/               # Contract utility functions
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── scripts/
│   ├── deploy.js                # Hardhat deployment script
│   ├── setup.js                 # Automated setup script
│   ├── start-dev.js             # Dev server orchestrator
│   └── generate-pdf.js          # PDF documentation generator
├── .env                         # Environment variables
├── hardhat.config.js            # Hardhat configuration
├── package.json                 # Root package with all scripts
├── vercel.json                  # Vercel deployment config
└── README.md
```

---

## ⚙️ Available Scripts

| Command | Description |
|---------|-------------|
| `npm run setup` | Compile contract + install frontend + generate ABI + create PDF |
| `npm run dev` | Start local blockchain + deploy + launch frontend |
| `npm run compile` | Compile Solidity contract only |
| `npm run deploy:local` | Deploy to local Hardhat network |
| `npm run deploy:testnet` | Deploy to Polygon Amoy testnet |
| `npm run generate-pdf` | Generate explanation PDF |
| `npm run dev:frontend` | Start frontend only (contract must be deployed) |

---

## 🔗 Polygon Testnet Deployment

To deploy on Polygon Amoy Testnet:

1. Get testnet MATIC from [Polygon Faucet](https://faucet.polygon.technology/)
2. Edit `.env`:
   ```
   PRIVATE_KEY=your_actual_private_key
   NETWORK_MODE=testnet
   ```
3. Deploy:
   ```bash
   npm run deploy:testnet
   ```

---

## 🧠 Smart Contract Features

- **Add Candidates** — Admin can register candidates with name and party
- **Cast Vote** — One vote per wallet address (enforced on-chain)
- **Double-Vote Prevention** — `hasVoted` mapping checked before every vote
- **Event Emission** — `VoteCast` event emitted for every vote (full audit trail)
- **Vote Counting** — Real-time on-chain vote tallying
- **Election Management** — Admin can start/stop voting

---

## 🎨 Frontend Pages

1. **Home** — Hero section, live stats, feature highlights
2. **Voting** — Candidate cards, vote casting with blockchain confirmation
3. **Results** — Live bar charts, percentages, winner indication
4. **Blockchain Activity** — Contract details, wallet info, transaction history feed

---

## 🔥 Blockchain Visibility

Every vote shows:
- ⛓️ "Sending transaction to blockchain..." (during submission)
- ✅ Transaction Hash (clickable link to explorer)
- 📦 Block Number
- ⛽ Gas Used
- ✅ Status: Confirmed
- 🏷️ "Stored on Blockchain" badges throughout UI
- 🏷️ "Verified by Smart Contract" labels

---

## 🌐 Vercel Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

---

## 🛠️ Technology Stack

| Layer | Technology |
|-------|-----------|
| Smart Contract | Solidity 0.8.24 |
| Blockchain | Polygon (Amoy Testnet) / Hardhat Local |
| Development | Hardhat |
| Frontend | React 18 + Vite |
| Web3 | Ethers.js v6 |
| Wallet | MetaMask |
| Styling | Custom CSS (Glassmorphism + Dark Theme) |
| PDF | PDFKit |

---

## 📄 License

MIT License — Built for educational and portfolio purposes.
