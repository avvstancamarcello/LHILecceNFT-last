// SPDX-License-Identifier: MIT
// Copyright © Agosto 2025 Avv. Marcello Stanca - Firenze.
pragma solidity ^0.8.26;

/**
 * @title IMainContractIntegration
 * @dev Interface that the main contract should implement to integrate with Token Manager
 */
interface IMainContractIntegration {
    // =========================
    //     INTEGRATION EVENTS
    // =========================
    event TokenManagerConnected(address indexed tokenManager);
    event TokenManagerDisconnected(address indexed tokenManager);
    event ExternalTokenAdded(uint256 indexed tokenId, address indexed manager);
    event ExternalTokenUpdated(uint256 indexed tokenId, address indexed manager);

    // =========================
    //    INTEGRATION FUNCTIONS
    // =========================
    
    /**
     * @dev Connect a Token Manager to this contract
     * @param tokenManager Address of the Token Manager contract
     */
    function connectTokenManager(address tokenManager) external;
    
    /**
     * @dev Disconnect a Token Manager from this contract
     * @param tokenManager Address of the Token Manager contract
     */
    function disconnectTokenManager(address tokenManager) external;
    
    /**
     * @dev Add a token from external Token Manager to this contract
     * @param tokenId The token ID to add
     * @param priceInWei Price in wei
     * @param maxSupply Maximum supply
     * @param euroValue Euro value in centesimi
     * @param tokenCID IPFS CID for metadata
     * @param encryptedURI Encrypted URI for private data
     */
    function addExternalToken(
        uint256 tokenId,
        uint256 priceInWei,
        uint256 maxSupply,
        uint256 euroValue,
        string calldata tokenCID,
        string calldata encryptedURI
    ) external;
    
    /**
     * @dev Update token data from external Token Manager
     * @param tokenId The token ID to update
     * @param priceInWei New price in wei
     * @param maxSupply New maximum supply
     * @param euroValue New euro value in centesimi
     */
    function updateExternalToken(
        uint256 tokenId,
        uint256 priceInWei,
        uint256 maxSupply,
        uint256 euroValue
    ) external;
    
    /**
     * @dev Check if a token manager is authorized
     * @param tokenManager Address to check
     * @return bool True if authorized
     */
    function isAuthorizedTokenManager(address tokenManager) external view returns (bool);
    
    /**
     * @dev Get all connected token managers
     * @return address[] Array of token manager addresses
     */
    function getConnectedTokenManagers() external view returns (address[] memory);
}
