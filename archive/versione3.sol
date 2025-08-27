// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "./LHILecceNFTV2Upgradeable.sol";

import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC1155/IERC1155.sol";

/**
 * @title LHILecceNFTV3Upgradeable
 * @notice V3 consolidata: unifica V1+V2, corregge criticità, aggiunge UUPS, rescue sicuri,
 *         prezzi generici per tokenId, wallet di prelievo configurabile, logging selettivo,
 *         ERC20-compat su id=0 (per marketing) + hook per wrapper ERC20 reale (per exchange).
 *
 * Design choices (in base alle tue preferenze):
 * - Manteniamo ERC1155 ibrido su id=0 per immediatezza marketing.
 * - Aggiungiamo registro di un ERC20 wrapper esterno per compatibilità exchange.
 * - Nome e simbolo sempre aggiornabili.
 * - Proxy: UUPSUpgradeable.
 */
contract LHILecceNFTV3Upgradeable is
    LHILecceNFTV2Upgradeable, // Preserva lo storage delle versioni precedenti
    UUPSUpgradeable
{
    using SafeERC20 for IERC20;

    // ============================
    // V3: Nuovo storage (aggiunto in coda!)
    // ============================

    // Prezzo per tokenId arbitrario (in wei). Se non impostato, si possono usare fallback logici.
    mapping(uint256 => uint256) private _mintPriceWei;
    // Valuta indicativa per audit/log (facoltativa): tokenId => simbolo valuta
    mapping(uint256 => string) private _mintPriceCurrency;

    // Wallet di prelievo configurabile
    address public withdrawWalletV3;

    // ERC20 wrapper (opzionale) per id=0: quando avrai un vero ERC20, lo registri qui
    address public erc20Wrapper; // es. un ERC20 wrapper che “wrappa” id=0

    // Eventi V3
    event MintPriceUpdated(uint256 indexed tokenId, uint256 priceWei, string currency);
    event MintPriceCapped(uint256 indexed tokenId, uint256 newCappedPriceWei);
    event WithdrawWalletUpdated(address indexed newWallet);
    event ERC20WrapperUpdated(address indexed wrapper);

    // ============================
    // Inizializzazione V3
    // ============================

    /**
     * @notice Reinitializer V3. Puoi passare:
     * - newWithdrawWallet: wallet per prelievi di fondi
     * - defaultPricesIds/Values opzionali per setup rapido (puoi passare array vuoti)
     */
    function initializeV3(
        address newWithdrawWallet,
        uint256[] calldata defaultPriceIds,
        uint256[] calldata defaultPriceWei,
        string[] calldata defaultPriceCurrency
    ) external reinitializer(3) {
        require(newWithdrawWallet != address(0), "Invalid withdraw wallet");
        withdrawWalletV3 = newWithdrawWallet;
        emit WithdrawWalletUpdated(newWithdrawWallet);

        // opzionale: set prezzi iniziali
        require(
            defaultPriceIds.length == defaultPriceWei.length &&
            defaultPriceIds.length == defaultPriceCurrency.length,
            "Length mismatch"
        );
        for (uint256 i = 0; i < defaultPriceIds.length; i++) {
            _mintPriceWei[defaultPriceIds[i]] = defaultPriceWei[i];
            _mintPriceCurrency[defaultPriceIds[i]] = defaultPriceCurrency[i];
            emit MintPriceUpdated(defaultPriceIds[i], defaultPriceWei[i], defaultPriceCurrency[i]);
        }
    }

    // ============================
    // UUPS auth
    // ============================

    function _authorizeUpgrade(address newImplementation)
        internal
        override
        onlyRole(DEFAULT_ADMIN_ROLE)
    {}

    // ============================
    // Prezzi & Mint dinamico
    // ============================

    /**
     * @notice Imposta il prezzo di mint (in wei) per un tokenId arbitrario.
     */
    function setMintPrice(uint256 tokenId, uint256 priceWei, string calldata currency)
        external
        onlyRole(DEFAULT_ADMIN_ROLE)
    {
        _mintPriceWei[tokenId] = priceWei;
        _mintPriceCurrency[tokenId] = currency;
        emit MintPriceUpdated(tokenId, priceWei, currency);

        if (logEnabled[keccak256("setMintPrice")]) {
            emit AccessLogged(msg.sender, "setMintPrice");
        }
    }

    /**
     * @notice Imposta un tetto massimo: se il prezzo attuale supera maxValueWei, viene ridotto.
     */
    function setMintPriceWithCap(uint256 tokenId, uint256 maxValueWei)
        external
        onlyRole(DEFAULT_ADMIN_ROLE)
    {
        if (_mintPriceWei[tokenId] > maxValueWei) {
            _mintPriceWei[tokenId] = maxValueWei;
            emit MintPriceCapped(tokenId, maxValueWei);
            emit MintPriceUpdated(tokenId, maxValueWei, _mintPriceCurrency[tokenId]);
        }
        if (logEnabled[keccak256("setMintPriceWithCap")]) {
            emit AccessLogged(msg.sender, "setMintPriceWithCap");
        }
    }

    /**
     * @notice Legge il prezzo impostato per tokenId (0 se non impostato).
     */
    function mintPriceWei(uint256 tokenId) public view returns (uint256) {
        return _mintPriceWei[tokenId];
    }

    /**
     * @notice Mint di NFT generici con pagamento in ETH/MATIC in base al prezzo impostato.
     * @dev Se vuoi usare il vecchio meccanismo (es. id=100 con prezzo legacy), setta anche _mintPriceWei[100].
     */
    function mintNFT(uint256 tokenId, uint256 quantity)
        external
        payable
        whenNotPaused
        notBlocked(msg.sender)
        rateLimited(msg.sender)
        nonReentrant
    {
        require(quantity > 0, "Invalid quantity");
        uint256 price = _mintPriceWei[tokenId];
        require(price > 0, "Price not set");
        uint256 totalCost = price * quantity;
        require(msg.value >= totalCost, "Insufficient payment");

        _mint(msg.sender, tokenId, quantity, "");

        if (logEnabled[keccak256("mintNFT")]) {
            emit AccessLogged(msg.sender, "mintNFT");
        }
    }

    /**
     * @notice (Back-compat) aggiorna prezzo id=0 (LHISA fungibile) esprimendolo in wei / currency label
     */
    function setTokenPriceEur(uint256 newPriceWei, string calldata currency)
        public
        override
        onlyRole(DEFAULT_ADMIN_ROLE)
    {
        // Manteniamo il comportamento V1/V2 e in più riflettiamo su mapping V3
        tokenPriceEur = newPriceWei;
        lastPriceUpdate = block.timestamp;
        emit PriceUpdated(0, newPriceWei, currency, block.timestamp);

        _mintPriceWei[0] = newPriceWei;
        _mintPriceCurrency[0] = currency;
        emit MintPriceUpdated(0, newPriceWei, currency);

        if (logEnabled[keccak256("setTokenPriceEur")]) {
            emit AccessLogged(msg.sender, "setTokenPriceEur");
        }
    }

    /**
     * @notice Mint del token fungibile id=0 (ibrido ERC1155) pagando il prezzo dinamico impostato.
     */
    function mintLHISA(uint256 amount)
        external
        payable
        whenNotPaused
        notBlocked(msg.sender)
        rateLimited(msg.sender)
        nonReentrant
    {
        require(amount > 0, "Invalid amount");
        uint256 price = _mintPriceWei[0];
        require(price > 0, "Price not set");
        require(msg.value >= amount * price, "Insufficient payment");

        _mint(msg.sender, 0, amount, "");

        if (logEnabled[keccak256("mintLHISA")]) {
            emit AccessLogged(msg.sender, "mintLHISA");
        }
    }

    // ============================
    // ERC20-compat su id=0 + Wrapper
    // ============================

    /**
     * @notice Imposta l'address del wrapper ERC20 reale (opzionale, per exchange).
     *         Una volta deployato l'ERC20 wrapper, lo registri qui per comporre l’ecosistema.
     */
    function setERC20Wrapper(address wrapper) external onlyRole(DEFAULT_ADMIN_ROLE) {
        erc20Wrapper = wrapper;
        emit ERC20WrapperUpdated(wrapper);
        if (logEnabled[keccak256("setERC20Wrapper")]) {
            emit AccessLogged(msg.sender, "setERC20Wrapper");
        }
    }

    // Transfer/Approve/Allowance (mapping legacy già presente in V1)
    function transfer(address to, uint256 amount)
        public
        override
        whenNotPaused
        notBlocked(msg.sender)
        nonReentrant
        returns (bool)
    {
        require(ERC1155Upgradeable.balanceOf(_msgSender(), 0) >= amount, "ERC20: balance too low");
        // Usiamo safeTransferFrom per riflettere un trasferimento “vero” dell’id=0
        safeTransferFrom(_msgSender(), to, 0, amount, "");
        emit Transfer(_msgSender(), to, amount);
        if (logEnabled[keccak256("erc20transfer")]) emit AccessLogged(msg.sender, "erc20transfer");
        return true;
    }

    function approve(address spender, uint256 amount)
        public
        override
        whenNotPaused
        notBlocked(msg.sender)
        returns (bool)
    {
        _allowances20[_msgSender()][spender] = amount;
        emit Approval(_msgSender(), spender, amount);
        if (logEnabled[keccak256("erc20approve")]) emit AccessLogged(msg.sender, "erc20approve");
        return true;
    }

    function transferFrom(address from, address to, uint256 amount)
        public
        override
        whenNotPaused
        notBlocked(from)
        nonReentrant
        returns (bool)
    {
        uint256 current = _allowances20[from][_msgSender()];
        require(current >= amount, "ERC20: insufficient allowance");
        require(ERC1155Upgradeable.balanceOf(from, 0) >= amount, "ERC20: balance too low");
        unchecked {
            _allowances20[from][_msgSender()] = current - amount;
        }
        emit Approval(from, _msgSender(), _allowances20[from][_msgSender()]);

        // Per coerenza ERC1155, l'operatore deve essere approvato o owner.
        // Se vuoi evitare la necessità di setApprovalForAll, potresti tornare a burn+mint.
        // Qui preferiamo la semantica trasferimento reale:
        if (from != _msgSender()) {
            require(isApprovedForAll(from, _msgSender()), "ERC1155: operator not approved");
        }
        safeTransferFrom(from, to, 0, amount, "");

        emit Transfer(from, to, amount);
        if (logEnabled[keccak256("erc20transferFrom")]) emit AccessLogged(msg.sender, "erc20transferFrom");
        return true;
    }

    // ============================
    // Metadata / Branding (rimangono aggiornabili)
    // ============================

    function setName(string memory newName) public override onlyRole(DEFAULT_ADMIN_ROLE) {
        name = newName;
        if (logEnabled[keccak256("setName")]) emit AccessLogged(msg.sender, "setName");
    }

    function setSymbol(string memory newSymbol) public override onlyRole(DEFAULT_ADMIN_ROLE) {
        symbol = newSymbol;
        if (logEnabled[keccak256("setSymbol")]) emit AccessLogged(msg.sender, "setSymbol");
    }

    // uri(id) già override in V2: se c’è CID → _baseURI+CID, altrimenti super.uri(id)

    // ============================
    // Fondi & Rescue
    // ============================

    function setWithdrawWallet(address newWallet) external onlyRole(DEFAULT_ADMIN_ROLE) {
        require(newWallet != address(0), "Invalid address");
        withdrawWalletV3 = newWallet;
        emit WithdrawWalletUpdated(newWallet);
        if (logEnabled[keccak256("setWithdrawWallet")]) emit AccessLogged(msg.sender, "setWithdrawWallet");
    }

    function withdrawFunds() external onlyRole(DEFAULT_ADMIN_ROLE) nonReentrant {
        uint256 bal = address(this).balance;
        require(bal > 0, "No funds");
        (bool ok, ) = payable(withdrawWalletV3).call{value: bal}("");
        require(ok, "Withdraw failed");
        if (logEnabled[keccak256("withdrawFunds")]) emit AccessLogged(msg.sender, "withdrawFunds");
    }

    function rescueERC20(address token, address to, uint256 amount)
        external
        override
        onlyRole(DEFAULT_ADMIN_ROLE)
        nonReentrant
    {
        require(to != address(0), "Invalid to");
        IERC20(token).safeTransfer(to, amount);
        if (logEnabled[keccak256("rescueERC20")]) emit AccessLogged(msg.sender, "rescueERC20");
    }

    function rescueERC721(address token, address to, uint256 tokenId)
        public
        override
        onlyRole(DEFAULT_ADMIN_ROLE)
        nonReentrant
    {
        require(to != address(0), "Invalid to");
        IERC721(token).safeTransferFrom(address(this), to, tokenId);
        if (logEnabled[keccak256("rescueERC721")]) emit AccessLogged(msg.sender, "rescueERC721");
    }

    function rescueERC1155(address token, address to, uint256 id, uint256 amount, bytes calldata data)
        public
        override
        onlyRole(DEFAULT_ADMIN_ROLE)
        nonReentrant
    {
        require(to != address(0), "Invalid to");
        IERC1155(token).safeTransferFrom(address(this), to, id, amount, data);
        if (logEnabled[keccak256("rescueERC1155")]) emit AccessLogged(msg.sender, "rescueERC1155");
    }

    function rescueETH(address payable to, uint256 amount)
        public
        override
        onlyRole(DEFAULT_ADMIN_ROLE)
        nonReentrant
    {
        require(to != address(0), "Invalid to");
        (bool sent, ) = to.call{value: amount}("");
        require(sent, "ETH rescue failed");
        if (logEnabled[keccak256("rescueETH")]) emit AccessLogged(msg.sender, "rescueETH");
    }

    receive() external payable {}

    // ============================
    // SupportsInterface
    // ============================

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(LHILecceNFTUpgradeable, AccessControlUpgradeable)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
