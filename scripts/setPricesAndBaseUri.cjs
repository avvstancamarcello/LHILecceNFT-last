// scripts/setPricesAndBaseUri.cjs

/*
  INFORMAZIONE PER IL FRONTEND:
  Su rete Polygon Mainnet, la valuta nativa è ora denominata "POL" (Polygon Ecosystem Token),
  anche se in molti wallet e marketplace (come MetaMask, OpenSea, Rarible) può essere ancora visualizzata come "MATIC".
  
  - Per NFT (ERC-1155):
    La valuta usata per mint, acquisto e vendita è sempre la valuta nativa della chain, cioè POL (ex MATIC),
    visualizzata come "POL" o "MATIC" a seconda della piattaforma.
    La conversione nei contratti avviene sempre in wei (18 decimali).
    La ricerca e la visualizzazione degli NFT su marketplace Polygon avverrà in POL/MATIC.

  - Per FT (ERC-20):
    I token fungibili creati dal contratto possono essere visualizzati come POL, MATIC o altro ticker,
    a seconda della configurazione e del supporto del wallet/marketplace.
    L'utente potrà visualizzare e trasferire FT solo se il wallet supporta lo standard ERC-20 e il token è stato aggiunto.

  - Conversione POL/ETH:
    POL può essere convertito in ETH tramite exchange che supportano entrambe le valute (es. Uniswap, Binance, ecc.).
    La disponibilità e il tasso di conversione dipendono dall'exchange e dal mercato.

  Nota: Se il wallet mostra saldo POL=0 ma hai MATIC, verifica di aver aggiunto il token POL o aggiorna la configurazione della rete Polygon in MetaMask.
*/
const { ethers } = require("hardhat");

async function main() {
  // Initialize contract first
  const proxyAddress = "0x7F964C6F26CfD64592e598ec8677C393014b003e";
  const [signer] = await ethers.getSigners();
  const contract = await ethers.getContractAt(
    "LHILecceNFTV3Upgradeable",
    proxyAddress,
    signer
  );

  // Imposta il contractURI per la collezione (visibilità su MetaMask/OpenSea)
  const contractUriCid = "bafkreiagf2q6q3i4uxm52lirxdjf4jmtxk4de6dorlckya6tj72p7s5obe";
  const contractUri = `ipfs://${contractUriCid}`;
  if (typeof contract.setContractURI === "function") {
    const txContractUri = await contract.setContractURI(contractUri);
    await txContractUri.wait();
    console.log(`✅ contractURI impostato: ${contractUri}`);
  } else {
    console.warn("⚠️  La funzione setContractURI non è disponibile sul contratto.");
  }

  // Imposta la base URI per tutti i token
  const baseUri = "ipfs://bafybeiep63gjj7coo5hvhq7dvhmjp6k2mjqnm2a7zqhanvj4spokredtvy/";
  const txBaseUri = await contract.setBaseURI(baseUri);
  await txBaseUri.wait();
  console.log(`✅ Base URI impostata: ${baseUri}`);

  const currency = "POL";

  for (let i = 1; i <= 20; i++) {
    const tokenId = i * 5;
    // Prezzo in MATIC: 5, 10, ..., 100
    const priceMatic = tokenId; // 5, 10, ..., 100
    const priceWei = ethers.utils.parseUnits(priceMatic.toString(), 18); // 18 decimali per MATIC
    const tx = await contract.setMintPrice(tokenId, priceWei, currency);
    await tx.wait();
    console.log(`✅ Prezzo impostato per tokenId ${tokenId}: ${priceMatic} ${currency} (${priceWei} wei)`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
