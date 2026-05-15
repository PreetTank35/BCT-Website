const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("\n╔══════════════════════════════════════════════════════════════╗");
  console.log("║       ⛓️  Blockchain Voting System - Contract Deployment     ║");
  console.log("╚══════════════════════════════════════════════════════════════╝\n");

  const network = hre.network.name;
  const chainId = hre.network.config.chainId;

  console.log(`📡 Network: ${network}`);
  console.log(`🔗 Chain ID: ${chainId}`);

  // Get deployer info
  const [deployer] = await hre.ethers.getSigners();
  const balance = await hre.ethers.provider.getBalance(deployer.address);

  console.log(`👤 Deployer: ${deployer.address}`);
  console.log(`💰 Balance: ${hre.ethers.formatEther(balance)} ETH/MATIC\n`);

  // Deploy the contract
  console.log("📦 Deploying BlockchainVoting contract...");
  try {
    const Voting = await hre.ethers.getContractFactory("BlockchainVoting");
    const voting = await Voting.deploy();
    
    // Wait for deployment with timeout
    const deploymentPromise = voting.waitForDeployment();
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Deployment timeout")), 60000)
    );
    
    await Promise.race([deploymentPromise, timeoutPromise]);

    const contractAddress = await voting.getAddress();
    const deployTx = voting.deploymentTransaction();

    if (!deployTx) {
      throw new Error("Failed to get deployment transaction");
    }

    console.log(`\n✅ Contract deployed successfully!`);
    console.log(`📍 Contract Address: ${contractAddress}`);
    console.log(`📝 Transaction Hash: ${deployTx.hash}`);

    // Get deployment receipt for gas info
    const receipt = await deployTx.wait(1); // Wait for 1 confirmation
    if (!receipt) {
      throw new Error("Failed to get deployment receipt");
    }

    console.log(`⛽ Gas Used: ${receipt.gasUsed.toString()}`);
    console.log(`📦 Block Number: ${receipt.blockNumber}`);

    // Determine network config
    let networkConfig;
    if (network === "amoy") {
      networkConfig = {
        name: "Polygon Amoy Testnet",
        chainId: 80002,
        rpcUrl: "https://rpc-amoy.polygon.technology",
        explorerUrl: "https://amoy.polygonscan.com",
        currencySymbol: "MATIC",
        isTestnet: true,
      };
    } else {
      networkConfig = {
        name: "Hardhat Local Network",
        chainId: 31337,
        rpcUrl: "http://127.0.0.1:8545",
        explorerUrl: "",
        currencySymbol: "ETH",
        isTestnet: false,
      };
    }

    // Read the ABI from compiled artifacts
    const artifactPath = path.join(
      __dirname,
      "..",
      "artifacts",
      "contracts",
      "BlockchainVoting.sol",
      "BlockchainVoting.json"
    );
    const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

    // Create contract config for frontend
    const contractConfig = {
      address: contractAddress,
      abi: artifact.abi,
      network: networkConfig,
      deployment: {
        deployer: deployer.address,
        transactionHash: deployTx.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString(),
        timestamp: new Date().toISOString(),
      },
    };

    // Write config to frontend
    const configDir = path.join(__dirname, "..", "frontend", "src", "config");
    if (!fs.existsSync(configDir)) {
      fs.mkdirSync(configDir, { recursive: true });
    }

    const configPath = path.join(configDir, "contract-config.json");
    fs.writeFileSync(configPath, JSON.stringify(contractConfig, null, 2));

    console.log(`\n📄 Contract config written to: frontend/src/config/contract-config.json`);

    // Verify initial state
    console.log("\n🔍 Verifying contract state...");
    const electionInfo = await voting.getElectionInfo();
    console.log(`   Election: ${electionInfo[0]}`);
    console.log(`   Active: ${electionInfo[2]}`);
    console.log(`   Candidates: ${electionInfo[4].toString()}`);
    console.log(`   Total Votes: ${electionInfo[5].toString()}`);

    const candidates = await voting.getAllCandidates();
    console.log("\n📋 Registered Candidates:");
    candidates.forEach((c, i) => {
      console.log(`   ${i + 1}. ${c.name} (${c.party})`);
    });

    // Explorer link
    if (networkConfig.explorerUrl) {
      console.log(`\n🔗 View on Explorer: ${networkConfig.explorerUrl}/address/${contractAddress}`);
    }

    console.log("\n╔══════════════════════════════════════════════════════════════╗");
    console.log("║              ✅ Deployment Complete! Ready to vote.          ║");
    console.log("╚══════════════════════════════════════════════════════════════╝\n");
  } catch (deployError) {
    console.error("❌ Contract deployment failed:", deployError.message);
    throw deployError;
  }
}

main()
  .then(() => {
    // Exit gracefully
    setTimeout(() => process.exit(0), 1000);
  })
  .catch((error) => {
    console.error("\n❌ Deployment failed:", error);
    // Force exit after a delay to allow cleanup
    setTimeout(() => process.exit(1), 1000);
  });
