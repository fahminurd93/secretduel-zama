// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint8, euint32, ebool, externalEuint8} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title SecretDuel — confidential Rock-Paper-Scissors on Zama FHEVM
/// @notice Your move is encrypted before it ever touches the chain. The house
///         move is generated as encrypted randomness onchain. The winner is
///         computed entirely over ciphertexts; only the round outcome
///         (draw / win / lose) is made publicly decryptable, so anyone can
///         verify the result while neither move is ever revealed.
/// @dev Moves: 0 = Rock, 1 = Paper, 2 = Scissors.
///      Outcome: 0 = draw, 1 = player wins, 2 = house wins.
///      Score (encrypted, only decryptable by the player): win +10, draw +3.
contract SecretDuel is ZamaEthereumConfig {
    struct Round {
        euint8 outcome;
        uint256 playedAt;
    }

    mapping(address => Round) private _lastRound;
    mapping(address => euint32) private _score;
    mapping(address => uint256) public roundsPlayed;

    event RoundPlayed(address indexed player, uint256 indexed roundNumber);
    event ScoreReset(address indexed player);

    /// @notice Play one round with an encrypted move.
    /// @param encryptedMove externalEuint8 handle for 0/1/2 (Rock/Paper/Scissors)
    /// @param inputProof ZK proof binding the ciphertext to this contract + sender
    function play(externalEuint8 encryptedMove, bytes calldata inputProof) external {
        euint8 move = FHE.rem(FHE.fromExternal(encryptedMove, inputProof), 3);
        // Bounded rand requires a power-of-two bound; full-range rand + rem 3
        // gives a negligible (<2^-6 relative) bias, documented in README.
        euint8 house = FHE.rem(FHE.randEuint8(), 3);

        // diff = (move + 3 - house) % 3  ->  0 draw, 1 player, 2 house
        euint8 diff = FHE.rem(FHE.sub(FHE.add(move, FHE.asEuint8(3)), house), 3);

        ebool isWin = FHE.eq(diff, FHE.asEuint8(1));
        ebool isDraw = FHE.eq(diff, FHE.asEuint8(0));
        euint32 points = FHE.select(isWin, FHE.asEuint32(10), FHE.select(isDraw, FHE.asEuint32(3), FHE.asEuint32(0)));

        _score[msg.sender] = FHE.add(_score[msg.sender], points);
        FHE.allowThis(_score[msg.sender]);
        FHE.allow(_score[msg.sender], msg.sender);

        _lastRound[msg.sender] = Round({outcome: diff, playedAt: block.timestamp});
        FHE.allowThis(diff);
        FHE.allow(diff, msg.sender);
        FHE.makePubliclyDecryptable(diff);

        roundsPlayed[msg.sender] += 1;
        emit RoundPlayed(msg.sender, roundsPlayed[msg.sender]);
    }

    /// @notice Encrypted outcome handle of the caller's last round.
    /// @dev Publicly decryptable via the relayer SDK `publicDecrypt`.
    function lastOutcome(address player) external view returns (euint8) {
        return _lastRound[player].outcome;
    }

    function lastPlayedAt(address player) external view returns (uint256) {
        return _lastRound[player].playedAt;
    }

    /// @notice Encrypted total score; only `player` can user-decrypt it.
    function scoreOf(address player) external view returns (euint32) {
        return _score[player];
    }
}
