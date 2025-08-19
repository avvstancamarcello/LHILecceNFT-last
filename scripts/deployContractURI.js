// Esempio di script Node.js per pubblicare un contractURI JSON su IPFS tramite Pinata
// Richiede: npm install axios form-data dotenv
// Crea un file .env con PINATA_API_KEY e PINATA_SECRET_API_KEY

require('dotenv').config();
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

// Salva il JSON contractURI su disco
const contractMetadata = {
  name: "LHI Lecce NFT",
  description: "Collezione ufficiale NFT e token fungibili LHI Lecce. Include funzionalità bridge, rescue, anti-bot e sicurezza avanzata.",
  image: "https://yourdomain.com/images/lhi-lecce-logo.png",
  external_link: "https://yourproject.com",
  seller_fee_basis_points: 500,
  fee_recipient: "0xYourRoyaltyAddress",
  attributes: [
    { trait_type: "Blockchain", value: "Polygon" },
    { trait_type: "Standard", value: "ERC-1155 + ERC-20" }
  ]
};

fs.writeFileSync('contract-metadata.json', JSON.stringify(contractMetadata, null, 2));

async function uploadToPinata() {
  const url = `https://api.pinata.cloud/pinning/pinFileToIPFS`;
  const data = new FormData();
  data.append('file', fs.createReadStream('contract-metadata.json'));

  const res = await axios.post(url, data, {
    maxContentLength: Infinity,
    headers: {
      ...data.getHeaders(),
      pinata_api_key: process.env.PINATA_API_KEY,
      pinata_secret_api_key: process.env.PINATA_SECRET_API_KEY
    }
  });
  console.log('IPFS Hash:', res.data.IpfsHash);
  console.log('Public URL: https://gateway.pinata.cloud/ipfs/' + res.data.IpfsHash);
}

uploadToPinata().catch(console.error);
