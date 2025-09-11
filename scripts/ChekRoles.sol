// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

interface ILHILecceNFTUpgradeable {
    function hasRole(bytes32 role, address account) external view returns (bool);
    function owner() external view returns (address);
}

contract CheckRoles {
    ILHILecceNFTUpgradeable public nft;

    constructor(address _contract) {
        nft = ILHILecceNFTUpgradeable(_contract);
    }

    // Ruoli pre-calcolati (come da tuo contratto)
    bytes32 public constant DEFAULT_ADMIN_ROLE = 0x00;
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");
    bytes32 public constant BRIDGE_ROLE = keccak256("BRIDGE_ROLE");

    function checkMyRoles(address user) external view returns (
        bool isAdmin,
        bool isMinter,
        bool isPauser,
        bool isBridge,
        bool isOwner
    ) {
        isAdmin = nft.hasRole(DEFAULT_ADMIN_ROLE, user);
        isMinter = nft.hasRole(MINTER_ROLE, user);
        isPauser = nft.hasRole(PAUSER_ROLE, user);
        isBridge = nft.hasRole(BRIDGE_ROLE, user);
        isOwner = (nft.owner() == user);
    }
}
