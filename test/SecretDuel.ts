import { ethers, fhevm } from "hardhat";
import { expect } from "chai";
import { FhevmType } from "@fhevm/hardhat-plugin";

describe("SecretDuel", function () {
  beforeEach(async function () {
    if (!fhevm.isMock) this.skip();
  });

  it("plays a full round: outcome in {0,1,2}, score matches outcome", async function () {
    const [alice] = await ethers.getSigners();
    const factory = await ethers.getContractFactory("SecretDuel");
    const duel = await factory.deploy();
    const addr = await duel.getAddress();

    const enc = await fhevm.createEncryptedInput(addr, alice.address).add8(1).encrypt(); // Paper
    await (await duel.play(enc.handles[0], enc.inputProof)).wait();

    expect(await duel.roundsPlayed(alice.address)).to.eq(1n);
    const outcome = await fhevm.userDecryptEuint(FhevmType.euint8, await duel.lastOutcome(alice.address), addr, alice);
    expect([0n, 1n, 2n]).to.include(outcome);
    const score = await fhevm.userDecryptEuint(FhevmType.euint32, await duel.scoreOf(alice.address), addr, alice);
    expect(score).to.eq(outcome === 1n ? 10n : outcome === 0n ? 3n : 0n);
  });
});
