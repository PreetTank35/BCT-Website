const { execSync, spawn } = require("child_process");
const path = require("path");
const net = require("net");

// ============================================================
//  Blockchain Voting System - Development Server Launcher
//  Starts Hardhat node, deploys contract, and launches frontend
// ============================================================

const ROOT_DIR = path.join(__dirname, "..");
const FRONTEND_DIR = path.join(ROOT_DIR, "frontend");

function printBanner() {
  console.log(`
╔══════════════════════════════════════════════════════════════════╗
║       ⛓️  Starting Blockchain Voting System...                   ║
╚══════════════════════════════════════════════════════════════════╝
  `);
}

function waitForPort(port, host = "127.0.0.1", timeout = 30000) {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();

    function tryConnect() {
      const socket = new net.Socket();
      socket.setTimeout(1000);

      socket.on("connect", () => {
        socket.destroy();
        resolve();
      });

      socket.on("timeout", () => {
        socket.destroy();
        retry();
      });

      socket.on("error", () => {
        socket.destroy();
        retry();
      });

      socket.connect(port, host);
    }

    function retry() {
      if (Date.now() - startTime >= timeout) {
        reject(new Error(`Timeout waiting for port ${port}`));
      } else {
        setTimeout(tryConnect, 500);
      }
    }

    tryConnect();
  });
}

async function main() {
  printBanner();

  // Step 1: Start Hardhat Node
  console.log("🔗 Starting Hardhat local blockchain node...\n");

  const hardhatNode = spawn("npx", ["hardhat", "node"], {
    cwd: ROOT_DIR,
    shell: true,
    stdio: ["pipe", "pipe", "pipe"],
  });

  let nodeOutput = "";

  hardhatNode.stdout.on("data", (data) => {
    const text = data.toString();
    nodeOutput += text;
    // Only show key messages, not all the accounts
    if (
      text.includes("Started HTTP") ||
      text.includes("Account #") ||
      text.includes("eth_")
    ) {
      // Suppress verbose RPC logs after initial startup
      if (text.includes("Started HTTP")) {
        process.stdout.write(text);
      }
    }
  });

  hardhatNode.stderr.on("data", (data) => {
    const text = data.toString();
    if (!text.includes("WARNING") && !text.includes("ExperimentalWarning")) {
      process.stderr.write(data);
    }
  });

  hardhatNode.on("error", (err) => {
    console.error("❌ Failed to start Hardhat node:", err.message);
    process.exit(1);
  });

  // Step 2: Wait for Hardhat node to be ready
  console.log("⏳ Waiting for blockchain node to start...");
  try {
    await waitForPort(8545, "127.0.0.1", 45000);
    console.log("✅ Hardhat node is running on http://127.0.0.1:8545\n");
  } catch (e) {
    console.error("❌ Hardhat node failed to start within timeout");
    hardhatNode.kill();
    process.exit(1);
  }

  // Longer delay to ensure RPC is fully ready and stable
  await new Promise((resolve) => setTimeout(resolve, 3000));

  // Step 3: Deploy contract to local network
  console.log("📦 Deploying smart contract to local blockchain...\n");
  try {
    execSync("npx hardhat run scripts/deploy.js --network localhost", {
      cwd: ROOT_DIR,
      stdio: "inherit",
      shell: true,
    });
  } catch (e) {
    console.error("❌ Contract deployment failed");
    hardhatNode.kill();
    process.exit(1);
  }

  // Step 4: Start Vite frontend
  console.log("\n🌐 Starting frontend development server...\n");

  const frontend = spawn("npm", ["run", "dev"], {
    cwd: FRONTEND_DIR,
    shell: true,
    stdio: "inherit",
  });

  frontend.on("error", (err) => {
    console.error("❌ Failed to start frontend:", err.message);
    hardhatNode.kill();
    process.exit(1);
  });

  // Handle cleanup on exit
  let isExiting = false;

  function cleanup() {
    if (isExiting) return;
    isExiting = true;

    console.log("\n\n🛑 Shutting down...");

    // Kill processes with proper timeout
    const killWithTimeout = (proc, name, timeout = 5000) => {
      return new Promise((resolve) => {
        if (!proc || proc.killed) {
          resolve();
          return;
        }

        const timer = setTimeout(() => {
          if (!proc.killed) {
            try {
              // Force kill on Windows
              if (process.platform === "win32") {
                execSync(`taskkill /PID ${proc.pid} /F 2>nul || true`, {
                  shell: true,
                });
              } else {
                proc.kill("SIGKILL");
              }
            } catch (e) {}
          }
          resolve();
        }, timeout);

        try {
          if (process.platform === "win32") {
            execSync(`taskkill /PID ${proc.pid} /T 2>nul || true`, {
              shell: true,
            });
          } else {
            proc.kill("SIGTERM");
          }
        } catch (e) {}

        proc.on("exit", () => {
          clearTimeout(timer);
          resolve();
        });
      });
    };

    Promise.all([
      killWithTimeout(frontend, "Frontend"),
      killWithTimeout(hardhatNode, "Hardhat Node"),
    ]).then(() => {
      process.exit(0);
    });

    setTimeout(() => {
      process.exit(1);
    }, 15000);
  }

  process.on("SIGINT", cleanup);
  process.on("SIGTERM", cleanup);
  process.on("exit", cleanup);

  frontend.on("exit", (code) => {
    console.log(`Frontend exited with code ${code}`);
    cleanup();
  });
}

main().catch((err) => {
  console.error("❌ Fatal error:", err.message);
  process.exit(1);
});
