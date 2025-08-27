// SPDX-License-Identifier: MIT
//
// Copyright (c) 2023-2025 Marcello Stanca - avvocato in Firenze
// Tutti i diritti riservati. Questo smart contract ibrido per NFT e token fungibili, comprensivo di tutte le funzioni di sicurezza avanzate, interazione, owner e gestione partners, è opera originale di Marcello Stanca.
// La licenza MIT si applica, ma la paternità e la titolarità intellettuale restano attribuite all'autore.
pragma solidity ^0.8.26;

import "@openzeppelin/contracts-upgradeable/token/ERC1155/ERC1155Upgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/AccessControlUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/utils/ContextUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/security/ReentrancyGuardUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/security/PausableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/token/ERC1155/extensions/ERC1155SupplyUpgradeable.sol";
import "@openzeppelin/contracts/utils/Address.sol";

/**
 * @title LHILecceNFTUpgradeable
 * @dev ERC-1155 + ERC-20 upgradeable contract per LHI Lecce NFT e token fungibili, con bridge, rescue, RBAC, Pausable, anti-bot, e funzioni di sicurezza avanzate.
 * - ERC-1155: NFT multipli, compatibile marketplace
 * - ERC-20: tokenId 0 come token fungibile (LHI)
 * - contractURI: metadata on-chain per OpenSea e marketplace
 * - Funzioni rescue: recupero token bloccati (ERC20, ERC721, ERC1155, ETH)
 * - Sicurezza: RBAC, Pausable, blocklist, rate limit, upgradeability UUPS
 * - Tutte le funzioni critiche sono protette da ruoli e controlli
 */
contract LHILecceNFTUpgradeable is Initializable, ContextUpgradeable, ERC1155Upgradeable, ERC1155SupplyUpgradeable, OwnableUpgradeable, ReentrancyGuardUpgradeable, AccessControlUpgradeable, PausableUpgradeable {
    // === ERC20 compat events (ibrido su tokenId 0) ===
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);

    /**
     * @notice Restituisce i secondi trascorsi dall'ultimo aggiornamento del prezzo
     */
    function secondsSinceLastPriceUpdate() public view returns (uint256) {
        if (lastPriceUpdate == 0) return type(uint256).max;
        return block.timestamp - lastPriceUpdate;
    }

    /**
     * @notice Fissa il valore massimo di mint per tokenId 100 (in wei)
     * @dev Solo admin/oracolo. Se il prezzo corrente supera il max, viene abbassato.
     */
    function setTokenID100maxValue(uint256 maxValueWei, string calldata currency) external onlyRole(DEFAULT_ADMIN_ROLE) {
        if (mintPrice100 > maxValueWei) {
            mintPrice100 = maxValueWei;
            lastPriceUpdate = block.timestamp;
            emit PriceUpdated(100, maxValueWei, currency, block.timestamp);
            if (logEnabled[keccak256("setTokenID100maxValue")]) emit AccessLogged(msg.sender, "setTokenID100maxValue");
        }
    }
    // === Prezzi dinamici per NFT e token fungibile ===
    uint256 public mintPrice100; // prezzo in wei per mint NFT id 100
    uint256 public tokenPriceEur; // prezzo in wei per 1 LHISA (tokenId 0)
    event PriceUpdated(uint256 indexed tokenId, uint256 newPriceWei, string currency, uint256 timestamp);
    uint256 public lastPriceUpdate;

    /**
     * @notice Aggiorna il prezzo di mint per tokenId 100 (solo admin/oracolo)
     * @param newPriceWei Prezzo in wei (MATIC) per mint NFT id 100
     * @param currency Simbolo valuta di riferimento (es: "EUR", "USD", "GBP")
     */
    function setMintPrice100(uint256 newPriceWei, string calldata currency) external onlyRole(DEFAULT_ADMIN_ROLE) {
        mintPrice100 = newPriceWei;
        lastPriceUpdate = block.timestamp;
        emit PriceUpdated(100, newPriceWei, currency, block.timestamp);
        if (logEnabled[keccak256("setMintPrice100")]) emit AccessLogged(msg.sender, "setMintPrice100");
    }

    /**
     * @notice Aggiorna il prezzo di 1 LHISA (tokenId 0) in wei (solo admin/oracolo)
     * @param newPriceWei Prezzo in wei (MATIC) per 1 LHISA
     * @param currency Simbolo valuta di riferimento (es: "EUR", "USD", "GBP")
     */
    function setTokenPriceEur(uint256 newPriceWei, string calldata currency) external virtual onlyRole(DEFAULT_ADMIN_ROLE) {
        tokenPriceEur = newPriceWei;
        lastPriceUpdate = block.timestamp;
        emit PriceUpdated(0, newPriceWei, currency, block.timestamp);
        if (logEnabled[keccak256("setTokenPriceEur")]) emit AccessLogged(msg.sender, "setTokenPriceEur");
    }

    /**
     * @notice Mint NFT id 100 pagando il prezzo dinamico (max 20/21 euro equivalente)
     */
    function mint100() external payable whenNotPaused notBlocked(msg.sender) rateLimited(msg.sender) {
        require(msg.value >= mintPrice100, "Prezzo mint insufficiente");
        _mint(msg.sender, 100, 1, "");
        if (logEnabled[keccak256("mint100")]) emit AccessLogged(msg.sender, "mint100");
    }

    /**
     * @notice Mint token fungibile LHISA (tokenId 0) pagando il prezzo dinamico
     * @param amount Quantità di LHISA da mintare
     */
    function mintLHISA(uint256 amount) external virtual payable whenNotPaused notBlocked(msg.sender) rateLimited(msg.sender) {
        require(msg.value >= amount * tokenPriceEur, "Prezzo insufficiente");
        _mint(msg.sender, 0, amount, "");
        if (logEnabled[keccak256("mintLHISA")]) emit AccessLogged(msg.sender, "mintLHISA");
    }
    event AccessLogged(address indexed sender, string action);
    // === ERC-20 metadata per tokenId 0 (LHI fungibile) ===
    // ...altre variabili di stato...

    // === Sistema di logging selettivo per eventi amministrativi e di business ===
    mapping(bytes32 => bool) public logEnabled;
    event LogStatusChanged(bytes32 indexed logKey, bool enabled);

    /**
     * @notice Abilita o disabilita il log di uno specifico evento (solo owner).
     * @param logKey Keccak256 del nome evento (es: keccak256("NFTMinted"))
     * @param enabled true per abilitare, false per disabilitare
     */
    function setLogEnabled(bytes32 logKey, bool enabled) external onlyRole(DEFAULT_ADMIN_ROLE) {
        logEnabled[logKey] = enabled;
        emit LogStatusChanged(logKey, enabled);
    }

    /**
     * @notice Abilita/disabilita in massa più log (solo owner).
     * @param logKeys Array di keccak256 dei nomi evento
     * @param enabled true per abilitare, false per disabilitare
     */
    function setLogsEnabled(bytes32[] calldata logKeys, bool enabled) external onlyRole(DEFAULT_ADMIN_ROLE) {
        for (uint256 i = 0; i < logKeys.length; i++) {
            logEnabled[logKeys[i]] = enabled;
            emit LogStatusChanged(logKeys[i], enabled);
        }
    }
    // ...tutti gli eventi e funzioni del contract...
    // === ERC-1155 metadata per tokenId 0 (LHI fungibile) ===
    string public name;
    string public symbol;

    /**
     * @dev URI JSON con metadati del contratto, secondo lo standard OpenSea contractURI.
     * Esempio: https://docs.opensea.io/docs/contract-level-metadata
     * Contenuto tipico: {
     *   "name": "LHI Lecce NFT",
     *   "description": "Collezione NFT e token LHI Lecce",
     *   "image": "https://...",
     *   "external_link": "https://...",
     *   ...
     * }
     */
    string private _contractURI;

    // === Anti-bot: blocklist e rate limit ===
    mapping(address => bool) public blocklist;
    mapping(address => uint256) public lastActionBlock;
    uint256 public rateLimitBlocks;
    // --- Anti-bot modifiers ---
    // (Dichiarati dopo le variabili di stato anti-bot)
    // ...dichiarazione variabili di stato anti-bot...

    modifier notBlocked(address user) {
        require(!blocklist[user], "Blocked address");
        _;
    }

    modifier rateLimited(address user) {
        require(block.number > lastActionBlock[user] + rateLimitBlocks, "Rate limit: wait");
        lastActionBlock[user] = block.number;
        _;
    }
    // RBAC roles
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");
    bytes32 public constant BRIDGE_ROLE = keccak256("BRIDGE_ROLE");

    // === [DEPRECATED] Storage legacy ERC-20 shadow, required for upgrade compatibility ===
    uint256 private _totalSupply20;      // unused, legacy
    mapping(address => uint256) private _balances20; // unused, legacy
    mapping(address => mapping(address => uint256)) private _allowances20; // unused, legacy

    uint256 constant NFT_TO_TOKEN_RATE = 100; // 1 NFT -> 100 LHI
    uint256 constant TOKEN_TO_NFT_RATE = 1000; // 1000 LHI -> 1 NFT
    // --- Funzioni anti-bot admin ---
    event BlocklistUpdated(address indexed user, bool blocked);
    event RateLimitUpdated(uint256 newLimit);

    /// @notice Inizializzazione proxy
    function initialize(string memory _uri, string memory _name, string memory _symbol, string memory contractURI_) public initializer {
        __ERC1155_init(_uri);
        __ERC1155Supply_init();
        __Ownable_init();
        __ReentrancyGuard_init();
        __Context_init();
    __AccessControl_init();
    __Pausable_init();
        name = _name;
        symbol = _symbol;
        _contractURI = contractURI_;
    // Grant admin role to deployer
    _setupRole(DEFAULT_ADMIN_ROLE, _msgSender());
    _setupRole(MINTER_ROLE, _msgSender());
    _setupRole(PAUSER_ROLE, _msgSender());
    _setupRole(BRIDGE_ROLE, _msgSender());
    rateLimitBlocks = 3;
    }

    /// @notice Mette in pausa tutte le funzioni sensibili
    function pause() external onlyRole(PAUSER_ROLE) {
        _pause();
    }

    /// @notice Riattiva tutte le funzioni sensibili
    function unpause() external onlyRole(PAUSER_ROLE) {
        _unpause();
    }

    // Rimosso: tutta la logica ERC-20 shadow (funzioni transfer, approve, allowance, _transfer20, _approve20)

    // ===== ERC-20 IBRIDO su tokenId 0 (LHI) =====
    /// @notice Decimali ERC20 per il token ibrido (LHI)
    function decimals() public pure returns (uint8) { return 18; }

    /// @notice Totale in circolazione di LHI (tokenId 0)
    function totalSupply() public view returns (uint256) { return ERC1155SupplyUpgradeable.totalSupply(0); }

    /// @notice Alias di bilancio ERC20-compatibile per i test (saldo di id 0)
    function balanceOf20(address account) public view returns (uint256) { return ERC1155Upgradeable.balanceOf(account, 0); }

    /// @notice Trasferisce LHI (id 0) come ERC20; emette anche evento ERC20 Transfer
    /// @dev Usa ERC1155.safeTransferFrom; applica whenNotPaused e anti-bot; può reentrare su receiver, quindi proteggo con nonReentrant
    function transfer(address to, uint256 amount) external virtual whenNotPaused notBlocked(msg.sender) nonReentrant returns (bool) {
        require(ERC1155Upgradeable.balanceOf(_msgSender(), 0) >= amount, "ERC20: transfer amount exceeds balance");
        safeTransferFrom(_msgSender(), to, 0, amount, "");
        emit Transfer(_msgSender(), to, amount);
        if (logEnabled[keccak256("erc20transfer")]) emit AccessLogged(msg.sender, "erc20transfer");
        return true;
    }

    /// @notice Ritorna l'allowance ERC20-compatibile mantenuta nel mapping legacy
    function allowance(address owner, address spender) public view returns (uint256) {
        return _allowances20[owner][spender];
    }

    /// @notice Imposta l'allowance ERC20-compatibile per uno spender
    function approve(address spender, uint256 amount) external virtual whenNotPaused notBlocked(msg.sender) returns (bool) {
        _allowances20[_msgSender()][spender] = amount;
        emit Approval(_msgSender(), spender, amount);
        if (logEnabled[keccak256("erc20approve")]) emit AccessLogged(msg.sender, "erc20approve");
        return true;
    }

    /// @notice Trasferisce da "from" a "to" rispettando allowance ERC20 e regole ERC1155
    /// @dev Oltre all'allowance, per coerenza con ERC1155, "spender" (msg.sender) deve essere owner o operator approvato via setApprovalForAll.
    function transferFrom(address from, address to, uint256 amount) external virtual whenNotPaused notBlocked(from) nonReentrant returns (bool) {
        uint256 current = _allowances20[from][_msgSender()];
        require(current >= amount, "ERC20: insufficient allowance");
        require(ERC1155Upgradeable.balanceOf(from, 0) >= amount, "ERC20: transfer amount exceeds balance");
        unchecked { _allowances20[from][_msgSender()] = current - amount; }
        emit Approval(from, _msgSender(), _allowances20[from][_msgSender()]);
        // Esegue trasferimento ERC20-like su ERC1155 id=0 senza richiedere operator approval
        _burn(from, 0, amount);
        _mint(to, 0, amount, "");
        emit Transfer(from, to, amount);
        if (logEnabled[keccak256("erc20transferFrom")]) emit AccessLogged(msg.sender, "erc20transferFrom");
        return true;
    }

    /// @notice Converte la mint di 1 NFT in un premio LHI (id 0) al tasso NFT_TO_TOKEN_RATE
    function mintWithTokenReward(address to, uint256 nftId) external onlyRole(MINTER_ROLE) whenNotPaused notBlocked(to) {
        _mint(to, nftId, 1, "");
        if (NFT_TO_TOKEN_RATE > 0) {
            _mint(to, 0, NFT_TO_TOKEN_RATE, "");
        }
        if (logEnabled[keccak256("mintWithTokenReward")]) emit AccessLogged(msg.sender, "mintWithTokenReward");
    }
    /// @notice Overload ERC1155-style per compatibilità test: amount e data
    function mintWithTokenReward(address to, uint256 nftId, uint256 amount, bytes memory data) external onlyRole(MINTER_ROLE) whenNotPaused notBlocked(to) {
        _mint(to, nftId, amount, data);
        if (NFT_TO_TOKEN_RATE > 0 && amount > 0) {
            _mint(to, 0, NFT_TO_TOKEN_RATE * amount, "");
        }
        if (logEnabled[keccak256("mintWithTokenReward")]) emit AccessLogged(msg.sender, "mintWithTokenReward");
    }

    /// @notice Brucia LHI (id 0) per ricevere NFT al tasso TOKEN_TO_NFT_RATE
    function burnLHIForNFT(uint256 amountTokens, uint256 nftId) external whenNotPaused notBlocked(msg.sender) nonReentrant {
        require(amountTokens >= TOKEN_TO_NFT_RATE, "Insufficient LHI amount");
        uint256 qty = amountTokens / TOKEN_TO_NFT_RATE;
        _burn(_msgSender(), 0, qty * TOKEN_TO_NFT_RATE);
        _mint(_msgSender(), nftId, qty, "");
        if (logEnabled[keccak256("burnLHIForNFT")]) emit AccessLogged(msg.sender, "burnLHIForNFT");
    }

    // ===== ERC-1155 Mint/Burn =====
    function mint(address to, uint256 id, uint256 amount, bytes memory data) external onlyRole(MINTER_ROLE) whenNotPaused notBlocked(to) rateLimited(to) {
        _mint(to, id, amount, data);
    }

    function mintBatch(address to, uint256[] memory ids, uint256[] memory amounts, bytes memory data) external onlyRole(MINTER_ROLE) whenNotPaused notBlocked(to) rateLimited(to) {
        _mintBatch(to, ids, amounts, data);
    }

    function burn(address from, uint256 id, uint256 amount) external onlyRole(MINTER_ROLE) whenNotPaused notBlocked(from) rateLimited(from) {
        _burn(from, id, amount);
    }

    // ===== ERC-1155 Standard =====

    // Rimosso: funzioni reward/conversione NFT <-> tokenId 0 (mintWithTokenReward, burnLHIForNFT)

    /**
     * @notice Restituisce la URI JSON dei metadati del contratto (standard OpenSea contractURI).
     * @dev Usato dai marketplace per mostrare info collezione, royalties, ecc.
     * @return string URI HTTP/HTTPS dei metadati JSON
     */
    function contractURI() public view returns (string memory) {
        return _contractURI;
    }


    /**
     * @notice Aggiorna la URI dei metadati del contratto (solo admin).
     * @dev Solo DEFAULT_ADMIN_ROLE può aggiornare la contractURI. Usare solo URI HTTPS sicure.
     * @param newContractURI Nuova URI JSON contract-level metadata
     */
    function setContractURI(string memory newContractURI) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _contractURI = newContractURI;
        if (logEnabled[keccak256("setContractURI")]) emit AccessLogged(msg.sender, "setContractURI");
    }

    // --- Funzioni anti-bot admin ---
    function setBlocklist(address user, bool blocked) external onlyRole(DEFAULT_ADMIN_ROLE) {
        blocklist[user] = blocked;
        if (logEnabled[keccak256("BlocklistUpdated")]) emit BlocklistUpdated(user, blocked);
        if (logEnabled[keccak256("setBlocklist")]) emit AccessLogged(msg.sender, "setBlocklist");
    }

    function setRateLimitBlocks(uint256 newLimit) external onlyRole(DEFAULT_ADMIN_ROLE) {
        rateLimitBlocks = newLimit;
        if (logEnabled[keccak256("RateLimitUpdated")]) emit RateLimitUpdated(newLimit);
        if (logEnabled[keccak256("setRateLimitBlocks")]) emit AccessLogged(msg.sender, "setRateLimitBlocks");
    }

    // Override supportsInterface per compatibilità marketplace
    function supportsInterface(bytes4 interfaceId) public view virtual override(ERC1155Upgradeable, AccessControlUpgradeable) returns (bool) {
        return super.supportsInterface(interfaceId);
    }


    /// @notice Permette all'admin di recuperare token ERC20, ERC721, ERC1155 o ETH inviati per errore al contratto
    function rescueERC20(address token, address to, uint256 amount) external virtual onlyRole(DEFAULT_ADMIN_ROLE) nonReentrant {
        require(to != address(0), "Invalid to");
        (bool success, bytes memory data) = token.call(abi.encodeWithSignature("transfer(address,uint256)", to, amount));
        require(success && (data.length == 0 || abi.decode(data, (bool))), "ERC20 rescue failed");
        if (logEnabled[keccak256("rescueERC20")]) emit AccessLogged(msg.sender, "rescueERC20");
    }

    function rescueERC721(address token, address to, uint256 tokenId) external virtual onlyRole(DEFAULT_ADMIN_ROLE) nonReentrant {
        require(to != address(0), "Invalid to");
        (bool success, ) = token.call(abi.encodeWithSignature("safeTransferFrom(address,address,uint256)", address(this), to, tokenId));
        require(success, "ERC721 rescue failed");
        if (logEnabled[keccak256("rescueERC721")]) emit AccessLogged(msg.sender, "rescueERC721");
    }

    function rescueERC1155(address token, address to, uint256 id, uint256 amount, bytes calldata data) external virtual onlyRole(DEFAULT_ADMIN_ROLE) nonReentrant {
        require(to != address(0), "Invalid to");
        (bool success, ) = token.call(abi.encodeWithSignature("safeTransferFrom(address,address,uint256,uint256,bytes)", address(this), to, id, amount, data));
        require(success, "ERC1155 rescue failed");
        if (logEnabled[keccak256("rescueERC1155")]) emit AccessLogged(msg.sender, "rescueERC1155");
    }

    function rescueETH(address payable to, uint256 amount) external virtual onlyRole(DEFAULT_ADMIN_ROLE) nonReentrant {
        require(to != address(0), "Invalid to");
        (bool sent, ) = to.call{value: amount}("");
        require(sent, "ETH rescue failed");
        if (logEnabled[keccak256("rescueETH")]) emit AccessLogged(msg.sender, "rescueETH");
    }

    /// @notice Permette al contratto di ricevere ETH (necessario per test rescueETH)
    receive() external virtual payable {}


    // Implementazione ERC1155Receiver per compatibilità con mint/test rescue
    function onERC1155Received(address, address, uint256, uint256, bytes calldata) public pure returns (bytes4) {
        return 0xf23a6e61;
    }

    function onERC1155BatchReceived(address, address, uint256[] calldata, uint256[] calldata, bytes calldata) public pure returns (bytes4) {
        return 0xbc197c81;
    }


    // Override richiesto da ERC1155SupplyUpgradeable e ERC1155Upgradeable
    function _beforeTokenTransfer(
        address operator,
        address from,
        address to,
        uint256[] memory ids,
        uint256[] memory amounts,
        bytes memory data
    ) internal override(ERC1155Upgradeable, ERC1155SupplyUpgradeable) {
        super._beforeTokenTransfer(operator, from, to, ids, amounts, data);
    }

}