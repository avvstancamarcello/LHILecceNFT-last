// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "./LHILecceNFTUpgradeable.sol";

/**
 * @title LHILecceNFTV2Upgradeable
 * @dev V2 upgrade: aggiunge setBaseURI, setTokenCID, storage per CIDs, e reinitializer V2.
 */
contract LHILecceNFTV2Upgradeable is LHILecceNFTUpgradeable {
    // === V2: Storage per CIDs per tokenId ===
    mapping(uint256 => string) private _tokenCIDs;
    string private _baseURI;
    bool private _v2Initialized;
    string private _copyright;

    event BaseURIUpdated(string newBaseURI);
    event TokenCIDUpdated(uint256 indexed tokenId, string newCID);

    event CopyrightUpdated(string newCopyright);

    /**
     * @notice Reinitializer per V2 (da chiamare dopo upgrade)
     */
    function initializeV2(string memory baseURI_) public reinitializer(2) {
        _baseURI = baseURI_;
        _v2Initialized = true;
        emit BaseURIUpdated(baseURI_);
    }

    /**
     * @notice Aggiorna la baseURI per i metadata (solo admin)
     */
    function setBaseURI(string memory newBaseURI) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _baseURI = newBaseURI;
        emit BaseURIUpdated(newBaseURI);
        if (logEnabled[keccak256("setBaseURI")]) emit AccessLogged(msg.sender, "setBaseURI");
    }

    /**
     * @notice Aggiorna il CID per un tokenId specifico (solo admin)
     */
    function setTokenCID(uint256 tokenId, string memory newCID) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _tokenCIDs[tokenId] = newCID;
        emit TokenCIDUpdated(tokenId, newCID);
        if (logEnabled[keccak256("setTokenCID")]) emit AccessLogged(msg.sender, "setTokenCID");
    }

    /**
     * @notice Restituisce la baseURI corrente
     */
    function baseURI() public view returns (string memory) {
        return _baseURI;
    }

    /**
     * @notice Restituisce il CID per un tokenId (vuoto se non impostato)
     */
    function tokenCID(uint256 tokenId) public view returns (string memory) {
        return _tokenCIDs[tokenId];
    }

    // Override uri per supportare baseURI e CID personalizzati
    function uri(uint256 id) public view override returns (string memory) {
        string memory cid = _tokenCIDs[id];
        if (bytes(cid).length > 0) {
            return string(abi.encodePacked(_baseURI, cid));
        } else {
            return super.uri(id);
        }
    }

    /**
     * @notice Aggiorna la dichiarazione di copyright (solo admin)
     */
    function setCopyright(string memory newCopyright) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _copyright = newCopyright;
        emit CopyrightUpdated(newCopyright);
        if (logEnabled[keccak256("setCopyright")]) emit AccessLogged(msg.sender, "setCopyright");
    }

    /**
     * @notice Restituisce la dichiarazione di copyright
     */
    function copyright() public view returns (string memory) {
        return _copyright;
    }
    /**
     * @notice Aggiorna il nome del contratto (solo admin)
     */
    function setName(string memory newName) external virtual onlyRole(DEFAULT_ADMIN_ROLE) {
        name = newName;
        if (logEnabled[keccak256("setName")]) emit AccessLogged(msg.sender, "setName");
    }

    /**
     * @notice Aggiorna il simbolo del contratto (solo admin)
     */
    function setSymbol(string memory newSymbol) external virtual onlyRole(DEFAULT_ADMIN_ROLE) {
        symbol = newSymbol;
        if (logEnabled[keccak256("setSymbol")]) emit AccessLogged(msg.sender, "setSymbol");
    }
}
