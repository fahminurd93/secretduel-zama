const { ethers } = require("ethers");
const fs = require("fs");
const { createInstance, SepoliaConfig } = require("@zama-fhe/relayer-sdk/node");
async function main() {
  const dep = JSON.parse(fs.readFileSync("deployment.json", "utf8"));
  const key = fs.readFileSync(process.env.HOME + "/workspace/gamatiles/testnet-key.txt", "utf8").trim();
  const provider = new ethers.JsonRpcProvider("https://ethereum-sepolia-rpc.publicnode.com");
  const wallet = new ethers.Wallet(key, provider);
  const abi = JSON.parse(fs.readFileSync("artifacts/contracts/SecretDuel.sol/SecretDuel.json", "utf8")).abi;
  const duel = new ethers.Contract(dep.address, abi, wallet);
  const fhevm = await createInstance({ ...SepoliaConfig, network: "https://ethereum-sepolia-rpc.publicnode.com" });
  const enc = await fhevm.createEncryptedInput(dep.address, wallet.address).add8(1).encrypt();
  const tx = await duel.play(enc.handles[0], enc.inputProof);
  console.log("play tx", tx.hash);
  await tx.wait();
  const handle = await duel.lastOutcome(wallet.address);
  console.log("outcome handle", handle);
  const res = await fhevm.publicDecrypt([handle]);
  console.log("publicDecrypt", JSON.stringify(res, (k, v) => (typeof v === "bigint" ? v.toString() : v)));
  console.log("roundsPlayed", (await duel.roundsPlayed(wallet.address)).toString());
}
main().catch((e) => { console.error(e); process.exit(1); });
