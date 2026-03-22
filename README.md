# CryptoTest 🤖

A collection of JavaScript tools for interacting with the **Ronin blockchain** and **Katana DEX** — including wallet analysis, token swapping, and mempool monitoring.

---

## 📁 Project Structure

```
CryptoTest/
├── checkFrontRunBotGasPrice.js   # Analyze wallet address & recent transactions
├── convertWronToWf.js            # Swap WRON → WF on Katana DEX
├── watchingMemPool.js            # Monitor mempool/blocks for WF buy & sell activity
├── .env                          # Environment variables (never commit this)
├── .gitignore
└── package.json
```

---

## ⚙️ Prerequisites

- [Node.js](https://nodejs.org) v18+ (LTS recommended)
- A [Ronin Wallet](https://wallet.roninchain.com) with RON/WRON balance
- A funded bot wallet (separate from your main wallet)

---

## 🚀 Installation

```bash
# Clone the repo
git clone https://github.com/gopu234/CryptoTest.git
cd CryptoTest

# Install dependencies
npm install
```

---

## 🔐 Environment Setup

Create a `.env` file in the root of the project:

```env
# Wallet private key (export from Ronin Wallet → Settings → Export Private Key)
PRIVATE_KEY=0xYOUR_PRIVATE_KEY_HERE

# RPC endpoints (dRPC - free and reliable)
RPC_URL=https://ronin.drpc.org
WS_URL=wss://ronin.drpc.org

# Thresholds for big trade detection
BIG_BUY_THRESHOLD=1000
BIG_SELL_THRESHOLD=5000
```

> ⚠️ **Never share your `.env` file or push it to GitHub. Always use a dedicated bot wallet.**

---

## 📜 Scripts

### 1. Check Wallet & Transaction Gas

Analyzes a Ronin wallet address — shows RON balance, total transactions sent, and recent transaction gas usage.

```bash
node checkFrontRunBotGasPrice.js
```

---

### 2. Swap WRON → WF

Swaps WRON tokens to WF (Wild Forest) on Katana DEX. Includes balance check and simulation before sending.

```bash
node convertWronToWf.js
```

To change the swap amount, edit the last line of the file:

```javascript
swapWRONtoWF(0.1);  // change 0.1 to your desired amount
```

---

### 3. Watch Mempool / Blocks for WF Trades

Monitors the Ronin network for WF buy and sell activity in real time. Alerts when trades exceed the configured thresholds.

```bash
node watchingMemPool.js
```

Sample output:
```
👀 Watching blocks for WF swaps...

🟢 BUY  | 50.0          WRON → WF
        | Hash: 0xabc123...
        | Gas Price: 20.0 gwei
─────────────────────────────────────
🔴 SELL | 6000.0        WF → WRON
        | Hash: 0xdef456...
        | 🚨 BIG SELL — threshold exceeded for WF!
─────────────────────────────────────
```

---

## 🔗 Token Addresses (Ronin Mainnet)

| Token | Contract Address |
|-------|-----------------|
| WRON  | `0xe514d9deb7966c8be0ca922de8a064264ea6bcd4` |
| WF    | `0x03affae7e23fd11c85d0c90cc40510994d49e175` |
| USDC  | `0x0b7007c13325c48911f73a2dad5fa5dcbf808adc` |

---

## 🌐 RPC Endpoints

| Provider | HTTP | WebSocket |
|----------|------|-----------|
| dRPC (recommended) | `https://ronin.drpc.org` | `wss://ronin.drpc.org` |
| Official Ronin | `https://api.roninchain.com/rpc` | — |

---

## 📦 Dependencies

| Package | Purpose |
|---------|---------|
| `ethers` | Interact with Ronin blockchain |
| `dotenv` | Load environment variables from `.env` |

---

## ⚠️ Disclaimer

This project is for **educational purposes only**. Use at your own risk. Always test with small amounts first. Never use your main wallet as a bot wallet.

---

## 📄 License

MIT
