const { ethers } = require('ethers');
const fetch = require('node-fetch');

// Indirizzo del contratto e provider
const contractAddress = 'YOUR_CONTRACT_ADDRESS';
const abi = [ // ABI minima
  "function uri(uint256) view returns (string)",
  "function baseURI() view returns (string)", // solo se presente
  "function exists(uint256) view returns (bool)" // solo se presente
];
const provider = new ethers.JsonRpcProvider('YOUR_RPC_URL');
const contract = new ethers.Contract(contractAddress, abi, provider);

const idsToCheck = Array.from({length: 20}, (_, i) => (i + 1) * 5);

(async () => {
  // Verifica baseURI (modifica in base alla funzione effettiva)
  try {
    let baseUri;
    if (contract.baseURI) baseUri = await contract.baseURI();
    else baseUri = await contract.uri(0); // fallback ERC1155
    console.log('Base URI dal contratto:', baseUri);
  } catch (e) {
    console.log('Impossibile leggere la baseURI:', e.message);
  }

  // Verifica esistenza dei TokenID (opzionale)
  for (const id of idsToCheck) {
    try {
      if (contract.exists) {
        const exist = await contract.exists(id);
        console.log(`TokenID ${id}: ${exist ? 'Esiste' : 'Non esiste'}`);
      }
    } catch (e) {
      // Funzione non supportata, ignora
    }
  }
})();
