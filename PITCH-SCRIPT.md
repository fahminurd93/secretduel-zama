# 3-minute video pitch script (real person, English)

**0:00–0:30 — Hook.** "Rock-paper-scissors cannot exist on a transparent blockchain. Whoever moves second
reads the first move on the explorer and always wins. Commit-reveal patches it with two transactions and a
griefing problem. I built SecretDuel to delete the problem with Zama FHEVM."

**0:30–1:30 — Live demo.** Open frontend, connect MetaMask Sepolia. Pick Paper. "My move is encrypted in
the browser — the chain only sees ciphertext." Send tx, show Etherscan: no move visible. Wait, outcome
decrypts: win/draw/lose. "Only the outcome is publicly decryptable. Neither hand was ever revealed, and
anyone can verify this result."

**1:30–2:30 — How it works.** Show SecretDuel.sol: encrypted input, `FHE.randEuint8` house move,
`(move+3−house) mod 3` over ciphertexts, `FHE.select` scoring into an encrypted score only I can decrypt.
"Nobody — not me, not the house — ever knows either move. Fairness is cryptographic, not trusted."

**2:30–3:00 — Close.** "One transaction per round, no commit, no reveal, no spying, no griefing. This is
the smallest game that proves the biggest point: hidden-information games finally work onchain. SecretDuel,
live on Sepolia now."

## X post draft (Bos posts from @congcorang82)
🤫 SecretDuel — rock-paper-scissors where nobody can see your move.
Encrypted with @zama FHEVM: your hand is ciphertext, the house hand is encrypted randomness,
the winner is computed over ciphertexts, only the outcome is publicly verifiable.
Live on Sepolia 👇 [repo link]
#Zama #FHEVM #ConfidentialGaming
