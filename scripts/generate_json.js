// generate_json.js
import fs from 'fs';

const imageCid = "cabafybeihas55untudt53ikivw6i5nicxqev2vtegrldlla7ddd2naxf7idq";
const baseImageUri = `ipfs://${imageCid}/`;
const outputDir = './metadata';

if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir);
}

for (let i = 5; i <= 100; i += 5) {
    const tokenId = i;
    const jsonContent = {
        name: `LHI Lecce NFT #${tokenId}`,
        description: `Depression Free together. LHISA LECCE Money NFT for Medical Research and Healing from DEPRESSION.`,
        image: `${baseImageUri}${tokenId}.jpg`,
        attributes: [
          {
            "trait_type": "Valore nominale",
            "value": `${tokenId} MATIC`
          },
          {
            "trait_type": "Series",
            "value": "Collezione LHI Lecce"
          },
          {
            "trait_type": "type",
            "value": "Token ERC-1155"
          }
        ]
    };
    const fileName = `${outputDir}/${tokenId}.json`;
    fs.writeFileSync(fileName, JSON.stringify(jsonContent, null, 2));
    console.log(`File ${fileName} creato con successo.`);
}
