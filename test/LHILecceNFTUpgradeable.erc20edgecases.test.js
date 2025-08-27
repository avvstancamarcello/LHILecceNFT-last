import { expect } from "chai";
import pkg from "hardhat";
const { ethers, upgrades } = pkg;

describe("LHILecceNFTUpgradeable - ERC20 Ibrido Edge Cases", function () {
  let NFT, nft, owner, spender, recipient;

  beforeEach(async function () {
    [owner, spender, recipient] = await ethers.getSigners();
    NFT = await ethers.getContractFactory("LHILecceNFTUpgradeable");
    nft = await upgrades.deployProxy(
      NFT,
      [
        "https://api.lhi/metadata/{id}.json",
        "LHI Lecce Token",
        "LHILECCE",
        "https://api.lhi/contract.json",
      ],
      { initializer: "initialize" }
    );
    await nft.deployed();
    // Mint supply LHI (id 0) all'owner per i test ERC20
    await nft.mint(owner.address, 0, 1000, "0x");
  });

  it("allowance zero-reset: si può azzerare e poi impostare un nuovo valore senza side-effects", async function () {
    // Approva 100, poi azzera, poi 50
    await nft.approve(spender.address, 100);
    expect((await nft.allowance(owner.address, spender.address)).toString()).to.equal("100");
    await nft.approve(spender.address, 0);
    expect((await nft.allowance(owner.address, spender.address)).toString()).to.equal("0");
    await nft.approve(spender.address, 50);
    expect((await nft.allowance(owner.address, spender.address)).toString()).to.equal("50");

    // spender usa tutta l'allowance da 50 in un'unica operazione
    await nft.connect(spender).transferFrom(owner.address, recipient.address, 50);
    expect((await nft.allowance(owner.address, spender.address)).toString()).to.equal("0");
    expect((await nft.balanceOf20(recipient.address)).toString()).to.equal("50");

    // Nessun residuo: ulteriore transferFrom deve fallire
    await expect(
      nft.connect(spender).transferFrom(owner.address, recipient.address, 1)
    ).to.be.rejectedWith("ERC20: insufficient allowance");
  });

  it("multiple transferFrom: l'allowance scala correttamente su più operazioni", async function () {
    // Approva 150 a spender
    await nft.approve(spender.address, 150);
    // Primo prelievo 40
    await nft.connect(spender).transferFrom(owner.address, recipient.address, 40);
    expect((await nft.allowance(owner.address, spender.address)).toString()).to.equal("110");
    // Secondo prelievo 60
    await nft.connect(spender).transferFrom(owner.address, recipient.address, 60);
    expect((await nft.allowance(owner.address, spender.address)).toString()).to.equal("50");

    // 60 dovrebbe fallire (allowance 50)
    await expect(
      nft.connect(spender).transferFrom(owner.address, recipient.address, 60)
    ).to.be.rejectedWith("ERC20: insufficient allowance");

    // Prelievo finale 50
    await nft.connect(spender).transferFrom(owner.address, recipient.address, 50);
    expect((await nft.allowance(owner.address, spender.address)).toString()).to.equal("0");
    expect((await nft.balanceOf20(recipient.address)).toString()).to.equal("150");
  });

  it("pausable: durante pausa, transfer/approve/transferFrom ERC20 sono bloccati", async function () {
    // Metti in pausa
    await nft.pause();
    // approve/transfer/transferFrom devono fallire
    await expect(nft.approve(spender.address, 10)).to.be.rejected; // whenNotPaused
    await expect(nft.transfer(recipient.address, 10)).to.be.rejected; // whenNotPaused
    // Per transferFrom serve allowance preesistente; verifica che fallisce anche senza allowance
    await expect(nft.connect(spender).transferFrom(owner.address, recipient.address, 1)).to.be.rejected; // whenNotPaused
  });
});
