const fetch = require('node-fetch');

// Base URI IPFS dei tuoi metadata
const baseUri = "https://ipfs.io/ipfs/bafybeiep63gjj7coo5hvhq7dvhmjp6k2mjqnm2a7zqhanvj4spokredtvy/";
const idsToCheck = Array.from({length: 20}, (_, i) => (i + 1) * 5); // [5, 10, ..., 100]

(async () => {
  for (const id of idsToCheck) {
    const url = `${baseUri}${id}.json`;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
      const data = await res.json();
      console.log(`TokenID ${id}: OK`, data);
    } catch (e) {
      console.log(`TokenID ${id}: Errore o JSON non valido - ${e.message}`);
    }
  }
})();
