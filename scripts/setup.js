const { execSync, spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

// ============================================================
//  Blockchain Voting System - Automated Setup Script
//  This script handles everything: compile, install, configure
// ============================================================

const ROOT_DIR = path.join(__dirname, "..");
const FRONTEND_DIR = path.join(ROOT_DIR, "frontend");

function printBanner() {
  console.log(`
╔══════════════════════════════════════════════════════════════════╗
║                                                                  ║
║       ⛓️  Blockchain Voting System - Automated Setup             ║
║                                                                  ║
║       This script will:                                          ║
║       1. Compile the Solidity smart contract                     ║
║       2. Install frontend dependencies                           ║
║       3. Generate contract ABI for frontend                      ║
║       4. Generate the project explanation PDF                    ║
║       5. Prepare everything for launch                           ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝
  `);
}

function step(num, msg) {
  console.log(`\n${"═".repeat(60)}`);
  console.log(`  Step ${num}: ${msg}`);
  console.log(`${"═".repeat(60)}\n`);
}

function runCmd(cmd, options = {}) {
  try {
    execSync(cmd, {
      cwd: ROOT_DIR,
      stdio: "inherit",
      shell: true,
      ...options,
    });
    return true;
  } catch (error) {
    console.error(`❌ Command failed: ${cmd}`);
    return false;
  }
}

async function main() {
  printBanner();

  // ----------------------------------------------------------
  // Step 1: Compile Solidity Smart Contract
  // ----------------------------------------------------------
  step(1, "Compiling Solidity Smart Contract");
  console.log("🔨 Running Hardhat compilation...");
  
  if (!runCmd("npx hardhat compile")) {
    console.error("❌ Contract compilation failed. Please check your Solidity code.");
    process.exit(1);
  }
  console.log("✅ Smart contract compiled successfully!");

  // Verify ABI was generated
  const artifactPath = path.join(
    ROOT_DIR,
    "artifacts",
    "contracts",
    "BlockchainVoting.sol",
    "BlockchainVoting.json"
  );

  if (!fs.existsSync(artifactPath)) {
    console.error("❌ Compiled artifact not found. Compilation may have failed.");
    process.exit(1);
  }

  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
  console.log(`📄 ABI generated with ${artifact.abi.length} functions/events`);

  // ----------------------------------------------------------
  // Step 2: Install Frontend Dependencies
  // ----------------------------------------------------------
  step(2, "Installing Frontend Dependencies");
  
  if (!fs.existsSync(path.join(FRONTEND_DIR, "node_modules"))) {
    console.log("📦 Installing frontend packages...");
    if (!runCmd("npm install", { cwd: FRONTEND_DIR })) {
      console.error("❌ Frontend dependency installation failed.");
      process.exit(1);
    }
  } else {
    console.log("✅ Frontend dependencies already installed.");
  }

  // ----------------------------------------------------------
  // Step 3: Create Default Contract Config
  // ----------------------------------------------------------
  step(3, "Generating Contract Configuration");

  const configDir = path.join(FRONTEND_DIR, "src", "config");
  if (!fs.existsSync(configDir)) {
    fs.mkdirSync(configDir, { recursive: true });
  }

  // Create a config with ABI but without address (will be set on deploy)
  const defaultConfig = {
    address: "",
    abi: artifact.abi,
    network: {
      name: "Hardhat Local Network",
      chainId: 31337,
      rpcUrl: "http://127.0.0.1:8545",
      explorerUrl: "",
      currencySymbol: "ETH",
      isTestnet: false,
    },
    deployment: {
      deployer: "",
      transactionHash: "",
      blockNumber: 0,
      gasUsed: "0",
      timestamp: new Date().toISOString(),
    },
  };

  const configPath = path.join(configDir, "contract-config.json");
  // Only write default if no config exists yet
  if (!fs.existsSync(configPath)) {
    fs.writeFileSync(configPath, JSON.stringify(defaultConfig, null, 2));
    console.log("📄 Default contract config created");
  } else {
    // Update ABI in existing config
    const existingConfig = JSON.parse(fs.readFileSync(configPath, "utf8"));
    existingConfig.abi = artifact.abi;
    fs.writeFileSync(configPath, JSON.stringify(existingConfig, null, 2));
    console.log("📄 Contract ABI updated in existing config");
  }

  console.log("✅ Contract configuration ready!");

  // ----------------------------------------------------------
  // Step 4: Generate PDF Documentation
  // ----------------------------------------------------------
  step(4, "Generating PDF Documentation");
  
  try {
    console.log("📄 Generating Blockchain_Voting_System_Explanation.pdf...");
    runCmd("node scripts/generate-pdf.js");
    console.log("✅ PDF documentation generated!");
  } catch (e) {
    console.log("⚠️  PDF generation skipped (non-critical)");
  }

  // ----------------------------------------------------------
  // Step 5: Setup Complete
  // ----------------------------------------------------------
  step(5, "Setup Complete!");

  console.log(`
╔══════════════════════════════════════════════════════════════════╗
║                                                                  ║
║       ✅  Setup Complete! Everything is ready.                   ║
║                                                                  ║
║       To start the application, run:                             ║
║                                                                  ║
║           npm run dev                                            ║
║                                                                  ║
║       This will:                                                 ║
║       • Start a local blockchain (Hardhat)                       ║
║       • Deploy the smart contract automatically                  ║
║       • Launch the frontend at http://localhost:5173              ║
║                                                                  ║
║       Then:                                                      ║
║       1. Open http://localhost:5173 in your browser              ║
║       2. Connect MetaMask (import Hardhat account)               ║
║       3. Start voting!                                           ║
║                                                                  ║
║       For Polygon Testnet deployment:                            ║
║           npm run deploy:testnet                                 ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝
  `);
}

main().catch((error) => {
  console.error("❌ Setup failed:", error.message);
  process.exit(1);
});
