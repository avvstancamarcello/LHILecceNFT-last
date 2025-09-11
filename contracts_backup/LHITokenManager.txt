
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "@openzeppelin/contracts-upgradeable/access/AccessControlUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract LHITokenManager is Initializable, AccessControlUpgradeable {
    // === Sistema di logging selettivo per eventi amministrativi e di business ===
    mapping(bytes32 => bool) public logEnabled;
    event LogStatusChanged(bytes32 indexed logKey, bool enabled);
    event AccessLogged(address indexed sender, string action);

    /**
     * @notice Abilita o disabilita il log di uno specifico evento (solo admin).
     * @param logKey Keccak256 del nome evento (es: keccak256("PaymentReceived"))
     * @param enabled true per abilitare, false per disabilitare
     */
    function setLogEnabled(bytes32 logKey, bool enabled) external onlyRole(DEFAULT_ADMIN_ROLE) {
        logEnabled[logKey] = enabled;
        emit LogStatusChanged(logKey, enabled);
    }

    /**
     * @notice Abilita/disabilita in massa più log (solo admin).
     * @param logKeys Array di keccak256 dei nomi evento
     * @param enabled true per abilitare, false per disabilitare
     */
    function setLogsEnabled(bytes32[] calldata logKeys, bool enabled) external onlyRole(DEFAULT_ADMIN_ROLE) {
        for (uint256 i = 0; i < logKeys.length; i++) {
            logEnabled[logKeys[i]] = enabled;
            emit LogStatusChanged(logKeys[i], enabled);
        }
    }
    mapping(address => mapping(uint256 => uint256)) lockedForBridge;

    function getLockedForBridge(address user, uint256 tokenId) public view returns (uint256) {
        return lockedForBridge[user][tokenId];
    }
    // Token supportati per i pagamenti
    address public usdc;
    address public usdt;
    address public dai;
    address public weth;

    event PaymentReceived(address indexed payer, address indexed token, uint256 amount, uint256 nftId, uint256 quantity);
    event MintControllerSet(address indexed controller, bool enabled);

    mapping(address => bool) public mintControllers;

    function initialize(address _usdc, address _usdt, address _dai, address _weth) public initializer {
        __AccessControl_init();
        usdc = _usdc;
        usdt = _usdt;
        dai = _dai;
        weth = _weth;
        _setupRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }

    // Permette di abilitare/disabilitare controller per il mint
    function setMintController(address controller, bool enabled) external onlyRole(DEFAULT_ADMIN_ROLE) {
        mintControllers[controller] = enabled;
        emit MintControllerSet(controller, enabled);
        if (logEnabled[keccak256("setMintController")]) emit AccessLogged(msg.sender, "setMintController");
    }

    // Mint NFT pagando con token esterni (USDC, USDT, DAI, WETH)
    function payAndMint(address paymentToken, uint256 amount, address /*to*/, uint256 nftId, uint256 quantity) external {
        require(mintControllers[msg.sender], "Not authorized");
        require(
            paymentToken == usdc || paymentToken == usdt || paymentToken == dai || paymentToken == weth,
            "Unsupported token"
        );
        require(IERC20(paymentToken).transferFrom(msg.sender, address(this), amount), "Payment failed");
        emit PaymentReceived(msg.sender, paymentToken, amount, nftId, quantity);
        if (logEnabled[keccak256("PaymentReceived")]) emit AccessLogged(msg.sender, "PaymentReceived");
        // Qui si può chiamare il mint del main contract tramite interfaccia
    }

    // Bridge: conversione tra NFT value e token fungibili (placeholder, da collegare al main contract)
    // function convertNFTToToken(...) external { ... }
    // function convertTokenToNFT(...) external { ... }
}
