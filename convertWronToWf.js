require("dotenv").config();

console.log("Key length:", process.env.PRIVATE_KEY?.length);
console.log("Starts with 0x:", process.env.PRIVATE_KEY?.startsWith("0x"));
const { ethers } = require("ethers");

// ✅ Loaded from .env
const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const wallet   = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

const KATANA_ROUTER = "0x7d0556d55ca1a92708681e2e231733ebd922597d";
const WRON          = "0xe514d9deb7966c8be0ca922de8a064264ea6bcd4";
const WF            = "0x03affae7e23fd11c85d0c90cc40510994d49e175";

const ERC20_ABI = [
  "function approve(address spender, uint amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint)",
  "function balanceOf(address owner) view returns (uint)"
];

const KATANA_ABI = [
  "function swapExactTokensForTokens(uint amountIn, uint amountOutMin, address[] path, address to, uint deadline) returns (uint[] amounts)",
  "function getAmountsOut(uint amountIn, address[] path) view returns (uint[] amounts)"
];

async function swapWRONtoWF(amountIn) {
  const wron   = new ethers.Contract(WRON, ERC20_ABI, wallet);
  const katana = new ethers.Contract(KATANA_ROUTER, KATANA_ABI, wallet);

  // Check WRON balance
  const balance = await wron.balanceOf(wallet.address);
  console.log("Wallet:       ", wallet.address);
  console.log("WRON Balance: ", ethers.formatEther(balance), "WRON");

  if (balance < ethers.parseEther(amountIn.toString())) {
    console.log("❌ Insufficient WRON balance");
    return;
  }

  // Approve Katana to spend WRON
  const allowance = await wron.allowance(wallet.address, KATANA_ROUTER);
  if (allowance < ethers.parseEther(amountIn.toString())) {
    console.log("📝 Approving WRON...");
    const approveTx = await wron.approve(KATANA_ROUTER, ethers.MaxUint256);
    await approveTx.wait();
    console.log("✅ WRON Approved");
  }

  // Get expected output
  const amounts = await katana.getAmountsOut(
    ethers.parseEther(amountIn.toString()),
    [WRON, WF]
  );
  console.log("Expected WF:  ", ethers.formatEther(amounts[1]), "WF");

  // Send swap
  const deadline = Math.floor(Date.now() / 1000) + 60;
  const tx = await katana.swapExactTokensForTokens(
    ethers.parseEther(amountIn.toString()),
    ethers.parseEther("0"),
    [WRON, WF],
    wallet.address,
    deadline,
    { gasLimit: 200000 }
  );

  console.log("📤 TX Sent:   ", tx.hash);
  const receipt = await tx.wait();
  console.log("Status:       ", receipt.status === 1 ? "✅ Success" : "❌ Failed");
  console.log("Gas Used:     ", receipt.gasUsed.toString());
}

swapWRONtoWF(1000);