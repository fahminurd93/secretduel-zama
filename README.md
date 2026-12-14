# 🤫 SecretDuel — Confidential Rock · Paper · Scissors

**A game that cannot exist on a transparent blockchain.** On a normal chain, rock-paper-scissors is broken:
whoever moves second reads the first move from the mempool/explorer and always wins. Commit-reveal fixes it
only by adding a second transaction, a reveal deadline, and a griefing vector (refuse to reveal when losing).

SecretDuel removes the problem instead of patching it. With Zama FHEVM:

1. **Your move is FHE-encrypted in your browser** (`externalEuint8` + ZK input proof) — the chain only ever sees ciphertext.
2. **The house move is encrypted randomness generated onchain** (`FHE.randEuint8`) — nobody, including us, knows it.
3. **The winner is computed entirely over ciphertexts** — `(move + 3 − house) mod 3`, compared and scored with `FHE.eq` / `FHE.select`.
4. **Only the outcome is publicly decryptable** (`FHE.makePubliclyDecryptable`) — anyone can verify the result with the relayer SDK, while neither hand is ever revealed. Your cumulative score stays encrypted and is user-decryptable only by you.

One transaction per round. No commit phase, no reveal phase, no way to spy, no way to grief.

## Live on Sepolia

| | |
|---|---|
| Contract | [`0xb59C12b70F170ADdf1aeeCB651cf6F4D37e3B1C8`](https://sepolia.etherscan.io/address/0xb59C12b70F170ADdf1aeeCB651cf6F4D37e3B1C8) |
| Proof round tx | [`0xbe7aff2e…db4b67d6`](https://sepolia.etherscan.io/tx/0xbe7aff2e9e37cce9984a9ee22208c88d328949e9bf5f4cd90c3ee474db4b67d6) — played Paper, outcome publicly decrypted = house wins |
| Frontend | `frontend/index.html` — open it, connect MetaMask on Sepolia, pick a move, play |

Scoring: win **+10**, draw **+3**, lose **+0** — accumulated in an encrypted `euint32` only you can decrypt.

## Fairness notes

- House randomness is generated inside the FHE coprocessor; the contract operator cannot bias or preview it.
- Bounded `randEuint8(n)` requires a power-of-two bound, so the house move is `randEuint8() mod 3`.
  The resulting bias is below 2⁻⁶ relative — negligible for a game, and documented here rather than hidden.
- Invalid moves are folded with `mod 3`, so no input can break a round.

## Run it

```bash
npm install
npx hardhat test test/SecretDuel.ts      # mock FHEVM: full round, outcome in {0,1,2}, score matches
node scripts/deploy-sepolia.js           # deploy (key file path inside)
node scripts/play-sepolia.js             # play a real encrypted round on Sepolia + publicDecrypt
```

## Layout

- `contracts/SecretDuel.sol` — the whole game (~50 lines of FHE)
- `frontend/index.html` — single-file dApp (ethers + Zama relayer SDK)
- `test/SecretDuel.ts` — end-to-end mock test
- `scripts/` — Sepolia deploy + play proof

Built for **Zama Developer Program Mainnet Season 5: Confidential Gaming**.
