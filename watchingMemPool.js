require("dotenv").config();
const { ethers } = require("ethers");

const BIG_BUY_THRESHOLD  = ethers.parseEther(process.env.BIG_BUY_THRESHOLD  || "1000");
const BIG_SELL_THRESHOLD = ethers.parseEther(process.env.BIG_SELL_THRESHOLD || "5000");

const wsProvider = new ethers.WebSocketProvider(process.env.WS_URL);
const provider   = new ethers.JsonRpcProvider(process.env.RPC_URL);
const wallet     = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

const KATANA_ROUTER     = "0x7d0556d55ca1a92708681e2e231733ebd922597d";
const WRON              = "0xe514d9deb7966c8be0ca922de8a064264ea6bcd4";
const WF                = "0x03affae7e23fd11c85d0c90cc40510994d49e175";

console.log("RPC_URL:            ", process.env.RPC_URL);
console.log("WS_URL:             ", process.env.WS_URL);
console.log("BIG_BUY_THRESHOLD:  ", process.env.BIG_BUY_THRESHOLD);
console.log("BIG_SELL_THRESHOLD: ", process.env.BIG_SELL_THRESHOLD);


const SWAP_SELECTORS = {
  "0x38ed1739": "swapExactTokensForTokens",
  "0x8803dbee": "swapTokensForExactTokens",
  "0x7ff36ab5": "swapExactETHForTokens",
  "0x4a25d94a": "swapTokensForExactETH",
  "0x18cbafe5": "swapExactTokensForETH",
  "0xfb3bdb41": "swapETHForExactTokens",
};

const KATANA_ABI = [
  "function swapExactTokensForTokens(uint amountIn, uint amountOutMin, address[] path, address to, uint deadline)",
  "function swapExactETHForTokens(uint amountOutMin, address[] path, address to, uint deadline)",
  "function swapExactTokensForETH(uint amountIn, uint amountOutMin, address[] path, address to, uint deadline)",
  "function swapTokensForExactTokens(uint amountOut, uint amountInMax, address[] path, address to, uint deadline)",
  "function swapTokensForExactETH(uint amountOut, uint amountInMax, address[] path, address to, uint deadline)",
  "function swapETHForExactTokens(uint amountOut, address[] path, address to, uint deadline)",
];
const iface = new ethers.Interface(KATANA_ABI);

// ─── Determine if TX is a BUY or SELL of WF ─────────────────────────────────
function detectTradeDirection(path) {
  const first = path[0].toLowerCase();
  const last  = path[path.length - 1].toLowerCase();

  if (last === WF.toLowerCase()) {
    return "BUY";   // path ends in WF   → someone buying WF
  }
  if (first === WF.toLowerCase()) {
    return "SELL";  // path starts in WF → someone selling WF
  }
  return null; // WF not involved
}

// ─── Format path for display ─────────────────────────────────────────────────
function formatPath(path) {
  return path.map((addr) => {
    if (addr.toLowerCase() === WF.toLowerCase())   return "WF";
    if (addr.toLowerCase() === WRON.toLowerCase()) return "WRON";
    return addr.slice(0, 6) + "...";
  }).join(" → ");
}

// ─── Main Monitor ─────────────────────────────────────────────────────────────
function startMonitor() {
  console.log("👀 Mempool monitor started...");
  console.log(`   BIG BUY  threshold:  ${ethers.formatEther(BIG_BUY_THRESHOLD)} WRON`);
  console.log(`   BIG SELL threshold:  ${ethers.formatEther(BIG_SELL_THRESHOLD)} WF`);
  console.log("─────────────────────────────────────\n");

  wsProvider.on("pending", async (txHash) => {
    try {
      const tx = await wsProvider.getTransaction(txHash);
      if (!tx) return;
      if (tx.to?.toLowerCase() !== KATANA_ROUTER.toLowerCase()) return;

      const selector = tx.data.slice(0, 10);
      if (!SWAP_SELECTORS[selector]) return;

      const decoded = iface.parseTransaction({ data: tx.data });
      if (!decoded) return;

      const path      = decoded.args.path;
      const direction = detectTradeDirection(path);
      if (!direction) return; // WF not involved

      const amountIn  = decoded.args.amountIn  || tx.value || BigInt(0);
      const amountOut = decoded.args.amountOut || BigInt(0);
      const gasPrice  = tx.gasPrice;

      if (direction === "BUY") {
        console.log(`🟢 BUY  | ${ethers.formatEther(amountIn).padEnd(12)} WRON → WF`);
        console.log(`        | Path: ${formatPath(path)}`);
        console.log(`        | Gas:  ${ethers.formatUnits(gasPrice, "gwei")} gwei`);
        console.log(`        | Hash: ${tx.hash}`);

        // 🚨 Big buy — someone is about to pump the price
        if (amountIn >= BIG_BUY_THRESHOLD) {
          console.log("        | 🚨 BIG BUY — front-run opportunity!");
          // → trigger front-run buy here
          // await frontRunBuy(tx);
        }

      } else if (direction === "SELL") {
        console.log(`🔴 SELL | ${ethers.formatEther(amountIn).padEnd(12)} WF → WRON`);
        console.log(`        | Path: ${formatPath(path)}`);
        console.log(`        | Gas:  ${ethers.formatUnits(gasPrice, "gwei")} gwei`);
        console.log(`        | Hash: ${tx.hash}`);

        // 🚨 Big sell — someone is about to dump the price
        if (amountIn >= BIG_SELL_THRESHOLD) {
          console.log("        | 🚨 BIG SELL — consider selling before them!");
          // → trigger front-run sell here
          // await frontRunSell(tx);
        }
      }

      console.log("─────────────────────────────────────");

    } catch (err) {
      // skip failed fetches silently
    }
  });

  // Auto reconnect if WebSocket drops
  wsProvider.websocket.on("close", () => {
    console.log("⚠️  WebSocket dropped — reconnecting in 3s...");
    setTimeout(startMonitor, 3000);
  });

  wsProvider.websocket.on("error", (err) => {
    console.log("⚠️  WebSocket error:", err.message);
  });
}

startMonitor();
