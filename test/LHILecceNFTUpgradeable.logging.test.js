import { expect } from "chai";
import "@nomicfoundation/hardhat-chai-matchers";
import pkg from "hardhat";
const { ethers, upgrades } = pkg;

describe("LHILecceNFTUpgradeable Logging System", function () {
  let NFT, nft, owner, addr1;
  const LOG_KEY = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("setContractURI"));

  beforeEach(async function () {
    [owner, addr1] = await ethers.getSigners();
    NFT = await ethers.getContractFactory("LHILecceNFTUpgradeable");
    nft = await upgrades.deployProxy(NFT, [
      "https://api.lhi/metadata/{id}.json",
      "LHI Lecce Token",
      "LHILECCE",
      "https://api.lhi/contract.json"
    ], { initializer: "initialize" });
    await nft.deployed();
  });

  it("logEnabled default is false", async function () {
    expect(await nft.logEnabled(LOG_KEY)).to.be.false;
  });

  it("owner può abilitare e disabilitare un log singolo", async function () {
    await nft.setLogEnabled(LOG_KEY, true);
    expect(await nft.logEnabled(LOG_KEY)).to.be.true;
    await nft.setLogEnabled(LOG_KEY, false);
    expect(await nft.logEnabled(LOG_KEY)).to.be.false;
  });

  it("owner può abilitare/disabilitare più log in batch", async function () {
    const keys = [LOG_KEY, ethers.utils.keccak256(ethers.utils.toUtf8Bytes("rescueETH"))];
    await nft.setLogsEnabled(keys, true);
    expect(await nft.logEnabled(keys[0])).to.be.true;
    expect(await nft.logEnabled(keys[1])).to.be.true;
    await nft.setLogsEnabled(keys, false);
    expect(await nft.logEnabled(keys[0])).to.be.false;
    expect(await nft.logEnabled(keys[1])).to.be.false;
  });


  it("emette LogStatusChanged quando cambia lo stato di un log", async function () {
    await expect(nft.setLogEnabled(LOG_KEY, true))
      .to.emit(nft, "LogStatusChanged")
      .withArgs(LOG_KEY, true);
    await expect(nft.setLogEnabled(LOG_KEY, false))
      .to.emit(nft, "LogStatusChanged")
      .withArgs(LOG_KEY, false);
  });


  it("solo owner può modificare i log", async function () {
    await expect(
      nft.connect(addr1).setLogEnabled(LOG_KEY, true)
    ).to.be.revertedWith("AccessControl: account 0x70997970c51812dc3a010c7d01b50e0d17dc79c8 is missing role 0x0000000000000000000000000000000000000000000000000000000000000000");
    await expect(
      nft.connect(addr1).setLogsEnabled([LOG_KEY], true)
    ).to.be.revertedWith("AccessControl: account 0x70997970c51812dc3a010c7d01b50e0d17dc79c8 is missing role 0x0000000000000000000000000000000000000000000000000000000000000000");
  });


  it("evento amministrativo viene emesso solo se log abilitato", async function () {
    // Abilita log per setContractURI
    await nft.setLogEnabled(LOG_KEY, true);
    await expect(nft.setContractURI("https://new.uri/")).to.emit(nft, "AccessLogged");
    // Disabilita log
    await nft.setLogEnabled(LOG_KEY, false);
    await expect(nft.setContractURI("https://another.uri/")).to.not.emit(nft, "AccessLogged");
  });
});
