const { ethers } = require("hardhat");
const fs = require("fs");
async function main() {
  const key = fs.readFileSync(process.env.HOME + "/workspace/gamatiles/testnet-key.txt", "utf8").trim();
  const provider = new ethers.JsonRpcProvider("https://ethereum-sepolia-rpc.publicnode.com");
  const wallet = new ethers.Wallet(key, provider);
  console.log("deployer", wallet.address, "balance", ethers.formatEther(await provider.getBalance(wallet.address)));
  const factory = await ethers.getContractFactory("SecretDuel", wallet);
  const duel = await factory.deploy();
  await duel.waitForDeployment();
  const addr = await duel.getAddress();
  console.log("SecretDuel deployed:", addr);
  fs.writeFileSync("deployment.json", JSON.stringify({ network: "sepolia", chainId: 11155111, contract: "SecretDuel", address: addr, deployer: wallet.address }, null, 2));
}
main().catch((e) => { console.error(e); process.exit(1); });
