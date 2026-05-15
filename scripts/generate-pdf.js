const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

// ============================================================
//  Blockchain Voting System - PDF Documentation Generator
//  Generates a professional PDF explaining the blockchain usage
// ============================================================

const OUTPUT_PATH = path.join(
  __dirname,
  "..",
  "Blockchain_Voting_System_Explanation.pdf"
);

function generatePDF() {
  console.log("📄 Generating Blockchain Voting System Explanation PDF...\n");

  const doc = new PDFDocument({
    size: "A4",
    margins: { top: 60, bottom: 60, left: 60, right: 60 },
    info: {
      Title: "Blockchain Voting System - Technical Documentation",
      Author: "Blockchain Voting System",
      Subject: "How Blockchain Technology Powers Decentralized Voting",
    },
  });

  const stream = fs.createWriteStream(OUTPUT_PATH);
  doc.pipe(stream);

  const colors = {
    primary: "#6366F1",
    secondary: "#8B5CF6",
    accent: "#06B6D4",
    dark: "#0F172A",
    text: "#1E293B",
    lightText: "#64748B",
    success: "#10B981",
    bg: "#F8FAFC",
  };

  // ---- Helper Functions ----
  function addHeader(text, size = 24) {
    doc.moveDown(0.5);
    doc.fontSize(size).fillColor(colors.primary).text(text, { align: "left" });
    doc
      .moveTo(60, doc.y + 5)
      .lineTo(535, doc.y + 5)
      .strokeColor(colors.accent)
      .lineWidth(2)
      .stroke();
    doc.moveDown(0.8);
  }

  function addSubHeader(text) {
    doc.moveDown(0.3);
    doc
      .fontSize(14)
      .fillColor(colors.secondary)
      .text(text, { align: "left" });
    doc.moveDown(0.4);
  }

  function addBody(text) {
    doc
      .fontSize(11)
      .fillColor(colors.text)
      .text(text, { align: "justify", lineGap: 4 });
    doc.moveDown(0.5);
  }

  function addBullet(text) {
    doc
      .fontSize(11)
      .fillColor(colors.text)
      .text(`  •  ${text}`, { indent: 15, lineGap: 3 });
  }

  function addInfoBox(title, content) {
    const boxY = doc.y;
    doc.save();
    doc
      .roundedRect(60, boxY, 475, 80, 8)
      .fillColor("#EEF2FF")
      .fill();
    doc
      .fontSize(12)
      .fillColor(colors.primary)
      .text(title, 75, boxY + 12, { width: 445 });
    doc
      .fontSize(10)
      .fillColor(colors.text)
      .text(content, 75, boxY + 32, { width: 445, lineGap: 3 });
    doc.restore();
    doc.y = boxY + 90;
    doc.moveDown(0.5);
  }

  function checkNewPage(needed = 150) {
    if (doc.y + needed > 750) {
      doc.addPage();
    }
  }

  // ============================================================
  //  COVER PAGE
  // ============================================================
  doc
    .rect(0, 0, 595.28, 841.89)
    .fillColor(colors.dark)
    .fill();

  doc.moveDown(8);
  doc
    .fontSize(36)
    .fillColor("#FFFFFF")
    .text("⛓️ Blockchain Voting System", { align: "center" });

  doc.moveDown(1);
  doc
    .fontSize(16)
    .fillColor(colors.accent)
    .text("Technical Documentation & Architecture Guide", { align: "center" });

  doc.moveDown(2);
  doc
    .fontSize(12)
    .fillColor("#94A3B8")
    .text("A Decentralized, Transparent, and Immutable Voting Platform", {
      align: "center",
    });
  doc.text("Powered by Ethereum Smart Contracts & Polygon Network", {
    align: "center",
  });

  doc.moveDown(6);
  doc
    .fontSize(10)
    .fillColor("#64748B")
    .text(`Generated: ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`, {
      align: "center",
    });
  doc.text("Version 1.0.0", { align: "center" });

  // ============================================================
  //  TABLE OF CONTENTS
  // ============================================================
  doc.addPage();

  addHeader("Table of Contents", 22);
  doc.moveDown(0.5);

  const tocItems = [
    "1. Introduction",
    "2. Problems with Traditional Voting Systems",
    "3. How Blockchain Solves These Problems",
    "4. System Architecture Overview",
    "5. Smart Contract Design & Implementation",
    "6. Voting Flow: Step-by-Step",
    "7. Where Blockchain is Used in This Project",
    "8. Frontend & Blockchain Integration",
    "9. Security Features",
    "10. Advantages of Blockchain Voting",
    "11. Technology Stack",
    "12. Deployment & Configuration",
    "13. Conclusion",
  ];

  tocItems.forEach((item) => {
    doc.fontSize(12).fillColor(colors.text).text(item, { indent: 20 });
    doc.moveDown(0.4);
  });

  // ============================================================
  //  1. INTRODUCTION
  // ============================================================
  doc.addPage();

  addHeader("1. Introduction");
  addBody(
    "The Blockchain Voting System is a decentralized application (DApp) that leverages blockchain technology to create a transparent, secure, and tamper-proof voting platform. Unlike traditional voting systems that rely on centralized databases and trusted intermediaries, this system stores every vote directly on the blockchain, ensuring complete immutability and public verifiability."
  );
  addBody(
    "This project demonstrates the practical application of blockchain technology in solving real-world problems related to electoral integrity. Built on the Polygon network (a Layer-2 Ethereum scaling solution), it combines the security guarantees of blockchain with the speed and low cost necessary for practical deployment."
  );

  addInfoBox(
    "🎯 Key Objective",
    "To create a voting system where every vote is permanently recorded on the blockchain, making it impossible to tamper with results, and where anyone can independently verify the integrity of the election."
  );

  // ============================================================
  //  2. PROBLEMS WITH TRADITIONAL VOTING
  // ============================================================
  checkNewPage(300);
  addHeader("2. Problems with Traditional Voting Systems");

  addSubHeader("2.1 Centralization Risks");
  addBody(
    "Traditional voting systems store data in centralized databases controlled by a single entity. This creates a single point of failure and requires voters to trust that the controlling authority will not manipulate the data."
  );

  addSubHeader("2.2 Lack of Transparency");
  addBody(
    "Voters have no way to independently verify that their vote was counted correctly. The counting process happens behind closed doors, and audits are limited and controlled by the same entities running the election."
  );

  addSubHeader("2.3 Vulnerability to Tampering");
  addBullet("Database records can be altered without detection");
  addBullet("Paper ballots can be destroyed, added, or modified");
  addBullet("Counting processes lack real-time public oversight");
  addBullet("Insider threats from election officials");
  doc.moveDown(0.5);

  addSubHeader("2.4 Double Voting & Identity Issues");
  addBody(
    "Without robust identity verification linked to immutable records, traditional systems are susceptible to double voting, ghost voters, and identity fraud."
  );

  // ============================================================
  //  3. HOW BLOCKCHAIN SOLVES THESE PROBLEMS
  // ============================================================
  doc.addPage();
  addHeader("3. How Blockchain Solves These Problems");

  addSubHeader("3.1 Decentralization");
  addBody(
    "Blockchain distributes data across thousands of independent nodes worldwide. No single entity controls the data, and any attempt to alter records would require simultaneously compromising the majority of the network — a practically impossible feat."
  );

  addSubHeader("3.2 Immutability");
  addBody(
    "Once a vote is recorded on the blockchain, it becomes part of a cryptographically linked chain of blocks. Altering any historical record would break the cryptographic chain, making tampering immediately detectable by every node in the network."
  );

  addSubHeader("3.3 Transparency & Verifiability");
  addBody(
    "Every transaction (vote) on the blockchain is publicly visible and independently verifiable. Anyone can audit the election results by reading the blockchain data directly, without needing permission from any authority."
  );

  addSubHeader("3.4 Smart Contract Enforcement");
  addBody(
    "Voting rules (one vote per address, valid candidate check, voting period enforcement) are encoded in a smart contract — a self-executing program on the blockchain. These rules are enforced automatically by the network, eliminating human discretion and error."
  );

  addInfoBox(
    "🔐 Key Blockchain Properties Used",
    "Immutability: Votes cannot be changed after submission\nTransparency: All votes are publicly auditable\nDecentralization: No single point of control or failure\nSmart Contracts: Rules enforced by code, not humans"
  );

  // ============================================================
  //  4. SYSTEM ARCHITECTURE
  // ============================================================
  doc.addPage();
  addHeader("4. System Architecture Overview");

  addBody(
    "The Blockchain Voting System follows a three-tier architecture combining blockchain backend, smart contract logic, and a modern web frontend:"
  );

  addSubHeader("Architecture Layers:");
  addBullet("Layer 1 — Blockchain Network: Polygon (Ethereum L2) provides the decentralized data layer");
  addBullet("Layer 2 — Smart Contract: Solidity contract enforces voting logic on-chain");
  addBullet("Layer 3 — Frontend DApp: React application provides the user interface");
  addBullet("Bridge — Ethers.js + MetaMask: Connects the frontend to the blockchain");
  doc.moveDown(0.8);

  addSubHeader("Data Flow:");
  addBody(
    "1. User connects MetaMask wallet to the DApp\n2. Frontend reads candidate data from the smart contract\n3. User selects a candidate and submits their vote\n4. MetaMask prompts the user to sign the transaction\n5. Transaction is broadcast to the Polygon network\n6. Miners/Validators include the transaction in a block\n7. Smart contract executes, recording the vote permanently\n8. Frontend receives transaction receipt with confirmation details\n9. Vote counts update in real-time from blockchain data"
  );

  // ============================================================
  //  5. SMART CONTRACT DESIGN
  // ============================================================
  doc.addPage();
  addHeader("5. Smart Contract Design & Implementation");

  addSubHeader("5.1 Contract: BlockchainVoting.sol");
  addBody(
    "The core smart contract is written in Solidity (version 0.8.24) and handles all voting logic entirely on-chain. Key features include:"
  );

  addSubHeader("Data Structures:");
  addBullet("Candidate struct: Stores ID, name, party, vote count, and timestamp");
  addBullet("VoteRecord struct: Creates an audit trail with voter address, candidate ID, timestamp, and block number");
  addBullet("Mappings: hasVoted (prevents double voting), voterChoice (records each voter's selection)");
  doc.moveDown(0.5);

  addSubHeader("5.2 Key Functions:");
  checkNewPage();
  addBullet("vote(candidateId): Casts a vote with double-voting prevention");
  addBullet("getAllCandidates(): Returns all candidate data from the blockchain");
  addBullet("hasUserVoted(address): Checks if an address has already voted");
  addBullet("getTotalVotes(): Returns the total number of votes cast");
  addBullet("getElectionInfo(): Returns election metadata");
  doc.moveDown(0.5);

  addSubHeader("5.3 Events Emitted:");
  addBody(
    "The contract emits blockchain events for every significant action, creating a permanent, searchable log:"
  );
  addBullet("VoteCast: Emitted when a vote is cast (includes voter, candidate, timestamp, block number)");
  addBullet("CandidateAdded: Emitted when a new candidate is registered");
  addBullet("VotingStarted / VotingStopped: Election lifecycle events");
  doc.moveDown(0.5);

  addSubHeader("5.4 Security Measures:");
  addBullet("onlyAdmin modifier: Restricts administrative functions");
  addBullet("Double-vote prevention: hasVoted mapping checked before every vote");
  addBullet("Input validation: Candidate ID range checks");
  addBullet("State checks: votingActive flag must be true to vote");

  // ============================================================
  //  6. VOTING FLOW
  // ============================================================
  doc.addPage();
  addHeader("6. Voting Flow: Step-by-Step");

  const steps = [
    {
      title: "Step 1: Wallet Connection",
      desc: "User opens the DApp and connects their MetaMask wallet. The system verifies the wallet is connected to the correct network (Polygon/Local Hardhat).",
    },
    {
      title: "Step 2: Candidate Discovery",
      desc: "The frontend calls getAllCandidates() on the smart contract, reading candidate data directly from the blockchain. This data is displayed in the voting interface.",
    },
    {
      title: "Step 3: Vote Submission",
      desc: "User selects their preferred candidate and clicks 'Vote'. The frontend calls the vote() function on the smart contract through MetaMask.",
    },
    {
      title: "Step 4: Transaction Signing",
      desc: "MetaMask prompts the user to review and sign the transaction. The user can see the gas fee and contract interaction details before confirming.",
    },
    {
      title: "Step 5: Blockchain Confirmation",
      desc: "The signed transaction is broadcast to the network. Validators include it in a block. The frontend displays real-time status: pending → confirmed.",
    },
    {
      title: "Step 6: Receipt & Verification",
      desc: "Upon confirmation, the frontend displays the transaction hash, block number, gas used, and a direct link to view the transaction on the blockchain explorer.",
    },
  ];

  steps.forEach((s) => {
    checkNewPage(100);
    addSubHeader(s.title);
    addBody(s.desc);
  });

  // ============================================================
  //  7. WHERE BLOCKCHAIN IS USED
  // ============================================================
  doc.addPage();
  addHeader("7. Where Blockchain is Used in This Project");

  addBody(
    "Every critical operation in this voting system is powered by blockchain technology. Here is a comprehensive mapping:"
  );

  const usages = [
    {
      area: "Vote Storage",
      detail: "Every vote is stored as a permanent transaction on the Polygon blockchain. Vote counts are maintained in the smart contract's state variables.",
    },
    {
      area: "Candidate Registry",
      detail: "Candidate information (name, party, ID) is stored on-chain in the smart contract, making the candidate list tamper-proof.",
    },
    {
      area: "Double-Vote Prevention",
      detail: "The smart contract maintains a mapping of addresses that have voted. This check is enforced at the blockchain level — it cannot be bypassed.",
    },
    {
      area: "Audit Trail",
      detail: "Every vote emits a VoteCast event, creating a permanent, searchable log on the blockchain. This provides a complete audit trail.",
    },
    {
      area: "Result Calculation",
      detail: "Vote counts are maintained atomically in the smart contract. Results are read directly from the blockchain, ensuring accuracy.",
    },
    {
      area: "Identity Verification",
      detail: "MetaMask wallet addresses serve as unique voter identifiers. Cryptographic signatures prove vote authenticity.",
    },
  ];

  usages.forEach((u) => {
    checkNewPage(80);
    addSubHeader(`📌 ${u.area}`);
    addBody(u.detail);
  });

  // ============================================================
  //  8. FRONTEND INTEGRATION
  // ============================================================
  doc.addPage();
  addHeader("8. Frontend & Blockchain Integration");

  addSubHeader("8.1 Technology Stack");
  addBullet("React.js: Frontend framework for the user interface");
  addBullet("Vite: Build tool for fast development and bundling");
  addBullet("Ethers.js v6: JavaScript library for blockchain interaction");
  addBullet("MetaMask: Browser wallet for transaction signing");
  doc.moveDown(0.5);

  addSubHeader("8.2 Blockchain Visibility in UI");
  addBody(
    "The frontend is designed to make blockchain activity clearly visible to users. Key UI elements include:"
  );
  addBullet("Transaction status overlay: Shows real-time blockchain interaction progress");
  addBullet("Transaction hash display: Clickable links to blockchain explorer");
  addBullet("Block number and gas fee: Shown after every transaction");
  addBullet("Blockchain Activity page: Live feed of all on-chain events");
  addBullet("'Stored on Blockchain' and 'Verified by Smart Contract' labels throughout the UI");
  doc.moveDown(0.5);

  addSubHeader("8.3 Web3 Context Architecture");
  addBody(
    "The application uses React Context API to manage blockchain state globally. The Web3Context handles wallet connection, network detection, and provider management. The VotingContext manages contract interactions, candidate data, and transaction history."
  );

  // ============================================================
  //  9. SECURITY FEATURES
  // ============================================================
  checkNewPage(300);
  addHeader("9. Security Features");

  addSubHeader("On-Chain Security:");
  addBullet("Solidity require() statements enforce all business rules");
  addBullet("Admin functions protected by onlyAdmin modifier");
  addBullet("Integer overflow protection (Solidity 0.8+ built-in)");
  addBullet("No external contract calls (prevents reentrancy)");
  doc.moveDown(0.5);

  addSubHeader("Client-Side Security:");
  addBullet("MetaMask handles private key management (never exposed to the DApp)");
  addBullet("All state-changing operations require explicit user signature");
  addBullet("Network validation ensures correct chain connection");
  addBullet("Read operations use view functions (no gas cost, no risk)");

  // ============================================================
  //  10. ADVANTAGES
  // ============================================================
  doc.addPage();
  addHeader("10. Advantages of Blockchain Voting");

  const advantages = [
    { title: "🔒 Tamper-Proof", desc: "Votes cannot be altered, deleted, or fabricated once recorded on the blockchain." },
    { title: "🌍 Transparent", desc: "Anyone can audit the election by reading the public blockchain data." },
    { title: "⚡ Real-Time", desc: "Results update immediately as votes are confirmed on-chain." },
    { title: "💰 Cost-Effective", desc: "Polygon's Layer-2 solution provides near-zero gas fees for transactions." },
    { title: "🔐 Secure", desc: "Cryptographic signatures ensure only authorized users can cast votes." },
    { title: "📊 Auditable", desc: "Complete vote history is permanently recorded with timestamps and block numbers." },
    { title: "🌐 Accessible", desc: "Anyone with a web browser and MetaMask can participate from anywhere." },
    { title: "🤖 Automated", desc: "Smart contracts enforce rules automatically — no human intervention needed." },
  ];

  advantages.forEach((a) => {
    checkNewPage(60);
    addSubHeader(a.title);
    addBody(a.desc);
  });

  // ============================================================
  //  11. TECHNOLOGY STACK
  // ============================================================
  checkNewPage(300);
  addHeader("11. Technology Stack");

  const stack = [
    ["Component", "Technology", "Purpose"],
    ["Smart Contract", "Solidity 0.8.24", "On-chain voting logic"],
    ["Blockchain", "Polygon (Amoy Testnet)", "Decentralized data layer"],
    ["Development", "Hardhat", "Contract compilation & deployment"],
    ["Frontend", "React + Vite", "User interface"],
    ["Web3 Library", "Ethers.js v6", "Blockchain interaction"],
    ["Wallet", "MetaMask", "Transaction signing"],
    ["Styling", "Custom CSS", "Modern UI design"],
    ["PDF Generation", "PDFKit", "Documentation"],
  ];

  // Simple table
  const colWidths = [100, 140, 215];
  let tableY = doc.y;

  // Header row
  doc.fontSize(11).fillColor("#FFFFFF");
  doc.rect(60, tableY, 475, 25).fillColor(colors.primary).fill();
  stack[0].forEach((cell, i) => {
    const x = 60 + colWidths.slice(0, i).reduce((a, b) => a + b, 0) + 8;
    doc.fontSize(10).fillColor("#FFFFFF").text(cell, x, tableY + 7, { width: colWidths[i] - 16 });
  });
  tableY += 25;

  // Data rows
  stack.slice(1).forEach((row, rowIdx) => {
    const bgColor = rowIdx % 2 === 0 ? "#F8FAFC" : "#FFFFFF";
    doc.rect(60, tableY, 475, 22).fillColor(bgColor).fill();
    row.forEach((cell, i) => {
      const x = 60 + colWidths.slice(0, i).reduce((a, b) => a + b, 0) + 8;
      doc.fontSize(9).fillColor(colors.text).text(cell, x, tableY + 6, { width: colWidths[i] - 16 });
    });
    tableY += 22;
  });

  doc.y = tableY + 15;

  // ============================================================
  //  12. DEPLOYMENT
  // ============================================================
  doc.addPage();
  addHeader("12. Deployment & Configuration");

  addSubHeader("Local Development:");
  addBody("1. npm install — Install all dependencies\n2. npm run setup — Compile contract, generate ABI, prepare frontend\n3. npm run dev — Start local blockchain + deploy contract + launch frontend");
  
  addSubHeader("Polygon Testnet Deployment:");
  addBody("1. Get testnet MATIC from the Polygon Faucet\n2. Set PRIVATE_KEY in .env file\n3. Run: npm run deploy:testnet\n4. Contract will be deployed to Polygon Amoy testnet");
  
  addSubHeader("Production Deployment:");
  addBody("The frontend can be deployed to Vercel, Netlify, or any static hosting provider. The smart contract, once deployed to a blockchain network, runs permanently and requires no server maintenance.");

  // ============================================================
  //  13. CONCLUSION
  // ============================================================
  checkNewPage(200);
  addHeader("13. Conclusion");
  addBody(
    "The Blockchain Voting System demonstrates how blockchain technology can fundamentally transform the way we conduct elections. By storing every vote on an immutable, decentralized ledger, we eliminate the trust requirements inherent in traditional voting systems."
  );
  addBody(
    "Key achievements of this project include: a fully functional smart contract with comprehensive voting logic, a modern and intuitive user interface that clearly displays blockchain activity, automated deployment scripts for both local and testnet environments, and complete transparency in every voting operation."
  );
  addBody(
    "This system serves as both a practical voting application and an educational tool demonstrating the real-world applications of blockchain technology. The principles demonstrated here — immutability, transparency, decentralization, and smart contract automation — are applicable to countless domains beyond voting."
  );

  addInfoBox(
    "🚀 Future Enhancements",
    "Zero-Knowledge Proofs for voter privacy • Multi-chain deployment • DAO governance integration • Mobile wallet support • IPFS for decentralized frontend hosting"
  );

  // ---- Finalize ----
  doc.end();

  stream.on("finish", () => {
    console.log(`✅ PDF generated successfully: ${OUTPUT_PATH}`);
    console.log(`   File size: ${(fs.statSync(OUTPUT_PATH).size / 1024).toFixed(1)} KB`);
  });
}

generatePDF();
