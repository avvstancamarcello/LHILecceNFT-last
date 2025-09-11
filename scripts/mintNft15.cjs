// scripts/mintNft15.cjs
//
// Questo script esegue una transazione di minting per un NFT con Token ID 15
// utilizzando il contratto proxy e le credenziali del wallet su Polygon Mainnet.
//
// Best Practice Copyright Marcello Stanca applicata:
// - La regola della coerenza: usa l'indirizzo del proxy corretto.
// - La regola della precisione: usa la sintassi corretta per le variabili di mappatura.
//

const { ethers } = require("hardhat");

async function main() {

  // Indirizzo corretto del contratto proxy
  // Questo è l'indirizzo che hai ottenuto dal deploy riuscito.
  const proxyAddress = "0x7F964C6F26CfD64592e598ec8677C393014b003e";


  // Parametri per il minting
  const tokenId = 15;
  const quantity = 1;


  console.log(`Inizio il processo di minting di ${quantity} NFT (Token ID: ${tokenId})...`);

  // Recupera il primo account del file .env per firmare la transazione
  const [signer] = await ethers.getSigners();
  
  // Interagisce con il proxy per accedere alla logica del contratto di implementazione
  const contract = await ethers.getContractAt(
    "LHILecceNFTV3Upgradeable",
    proxyAddress,
    signer
  );


  // Recupera il prezzo del NFT dal contratto tramite la mappatura pubblica pricesInWei
  const pricePerUnit = await contract.pricesInWei(tokenId);
  const totalCost = pricePerUnit.mul(quantity);


  if (totalCost.eq(0)) {
    console.error(`❌ Errore: Il prezzo del Token ID ${tokenId} non è stato impostato. Assicurati che il prezzo sia maggiore di zero.`);
    return;
  }


  // Esegue la transazione di minting
  const tx = await contract.mintNFT(tokenId, quantity, {
    value: totalCost
  });


  console.log("Transazione di minting inviata, in attesa di conferma...");
  await tx.wait();


  console.log(`✅ Minting completato! È stato generato un NFT (ID: ${tokenId}).`);
}


main().catch((error) => {
  console.error(error);
  process.exit(1);
});
