const { ethers } = require("ethers");

const provider = new ethers.JsonRpcProvider("https://api.roninchain.com/rpc");

async function analyzeWallet(address) {
  try {
    console.log("Fetching wallet info...");

    const [balance, txCount] = await Promise.all([
      provider.getBalance(address),
      provider.getTransactionCount(address),
    ]);

    console.log("\n===== Wallet Analysis =====");
    console.log("Address:      ", address);
    console.log("RON Balance:  ", ethers.formatEther(balance), "RON");
    console.log("Total TX Sent:", txCount);

  } catch (err) {
    console.error("Error:", err.message);
  }
}

async function getRecentTransactions(address) {
  try {
    console.log("\nFetching latest block transactions...");

    const latestBlock = await provider.getBlockNumber();
    const txs = [];

    // Scan last 10 blocks for txs from/to this address
    for (let i = latestBlock; i > latestBlock - 1000; i--) {
      const block = await provider.getBlock(i, true); // true = include txs
      if (!block || !block.transactions) continue;

      for (const tx of block.transactions) {
        if (
          tx.from?.toLowerCase() === address.toLowerCase() ||
          tx.to?.toLowerCase() === address.toLowerCase()
        ) {
          txs.push(tx);
        }
      }
    }

    if (txs.length === 0) {
      console.log("No recent transactions found in last 10 blocks.");
      return;
    }

    console.log(`\nFound ${txs.length} recent transaction(s):\n`);
    for (const tx of txs) {
      const receipt = await provider.getTransactionReceipt(tx.hash);
      const gasUsed = receipt?.gasUsed ?? BigInt(0);
      const gasPrice = tx.gasPrice ?? BigInt(0);
      const gasCost = gasUsed * gasPrice;

      console.log("------------------------");
      console.log("Hash:      ", tx.hash);
      console.log("From:      ", tx.from);
      console.log("To:        ", tx.to);
      console.log("Value:     ", ethers.formatEther(tx.value), "RON");
      console.log("Gas Used:  ", gasUsed.toString());
      console.log("Gas Price: ", ethers.formatUnits(gasPrice, "gwei"), "gwei");
      console.log("Gas Fee:   ", ethers.formatEther(gasCost), "RON");
      console.log("Status:    ", receipt?.status === 1 ? "✅ Success" : "❌ Failed");
    }

  } catch (err) {
    console.error("Error fetching txs:", err.message);
  }
}

const WALLET = "0xdbcfdef93c1887a9fe3534f175414a6f2212bb9a";

analyzeWallet(WALLET).then(() => getRecentTransactions(WALLET));