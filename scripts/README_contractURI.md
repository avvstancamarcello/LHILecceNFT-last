# Istruzioni per pubblicare il contractURI JSON su IPFS tramite Pinata

## 1. Prerequisiti
- Node.js installato
- Account Pinata (https://pinata.cloud/)
- Ottieni le tue API Key e Secret da Pinata (Dashboard > API Keys)

## 2. Installa le dipendenze

Apri il terminale nella root del progetto e lancia:

```
npm install axios form-data dotenv
```

## 3. Configura le variabili d'ambiente

Crea un file `.env` nella root del progetto con il seguente contenuto:

```
PINATA_API_KEY=la_tua_api_key
PINATA_SECRET_API_KEY=la_tua_secret_api_key
```

## 4. Personalizza il JSON (opzionale)

Modifica il file `scripts/deployContractURI.js` per cambiare i campi del JSON contractURI secondo le tue esigenze (nome, descrizione, immagine, link, royalties, ecc).

## 5. Esegui lo script

Dal terminale, lancia:

```
node scripts/deployContractURI.js
```

## 6. Ottieni l'URL contractURI

Lo script stamperà:
- L'IPFS Hash del file
- L'URL pubblico, ad esempio:
  `https://gateway.pinata.cloud/ipfs/Qm...`

Copia questo URL e usalo come contractURI nel tuo smart contract (funzione `setContractURI`).

---

**Nota:**
- Puoi usare qualsiasi altro servizio IPFS (es. nft.storage, Infura) adattando lo script.
- L'URL deve essere accessibile via HTTPS per compatibilità marketplace.
