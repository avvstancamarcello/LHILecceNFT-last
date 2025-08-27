import { expect } from "chai";
import "@nomicfoundation/hardhat-chai-matchers";
import pkg from "hardhat";
const { ethers, upgrades } = pkg;

describe("LHITokenManager Logging System", function () {
  let TokenManager, manager, owner, addr1;
  const LOG_KEY = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("PaymentReceived"));

  let mockToken;
  beforeEach(async function () {
    [owner, addr1] = await ethers.getSigners();
    // Deploy mock ERC20
    const MockERC20 = await ethers.getContractFactory("MockERC20");
  mockToken = await MockERC20.deploy("MockToken", "MOCK", 1000);
    await mockToken.deployed();
    // Deploy TokenManager con mockToken come usdc
    TokenManager = await ethers.getContractFactory("LHITokenManager");
    manager = await upgrades.deployProxy(TokenManager, [
      mockToken.address,
      ethers.constants.AddressZero,
      ethers.constants.AddressZero,
      ethers.constants.AddressZero
    ], { initializer: "initialize" });
    await manager.deployed();
    // Mint e approva token per il test
    await mockToken.mint(owner.address, 1000);
    await mockToken.approve(manager.address, 1000);
  });

  it("logEnabled default is false", async function () {
    expect(await manager.logEnabled(LOG_KEY)).to.be.false;
  });

  it("owner può abilitare e disabilitare un log singolo", async function () {
    await manager.setLogEnabled(LOG_KEY, true);
    expect(await manager.logEnabled(LOG_KEY)).to.be.true;
    await manager.setLogEnabled(LOG_KEY, false);
    expect(await manager.logEnabled(LOG_KEY)).to.be.false;
  });

  it("owner può abilitare/disabilitare più log in batch", async function () {
    const keys = [LOG_KEY, ethers.utils.keccak256(ethers.utils.toUtf8Bytes("setMintController"))];
    await manager.setLogsEnabled(keys, true);
    expect(await manager.logEnabled(keys[0])).to.be.true;
    expect(await manager.logEnabled(keys[1])).to.be.true;
    await manager.setLogsEnabled(keys, false);
    expect(await manager.logEnabled(keys[0])).to.be.false;
    expect(await manager.logEnabled(keys[1])).to.be.false;
  });

  it("emette LogStatusChanged quando cambia lo stato di un log", async function () {
    await expect(manager.setLogEnabled(LOG_KEY, true))
      .to.emit(manager, "LogStatusChanged")
      .withArgs(LOG_KEY, true);
    await expect(manager.setLogEnabled(LOG_KEY, false))
      .to.emit(manager, "LogStatusChanged")
      .withArgs(LOG_KEY, false);
  });

  it("solo owner può modificare i log", async function () {
    await expect(
      manager.connect(addr1).setLogEnabled(LOG_KEY, true)
    ).to.be.revertedWith("AccessControl: account " + addr1.address.toLowerCase() + " is missing role 0x0000000000000000000000000000000000000000000000000000000000000000");
    await expect(
      manager.connect(addr1).setLogsEnabled([LOG_KEY], true)
    ).to.be.revertedWith("AccessControl: account " + addr1.address.toLowerCase() + " is missing role 0x0000000000000000000000000000000000000000000000000000000000000000");
  });

  it("evento amministrativo viene emesso solo se log abilitato", async function () {
    // Abilita log per PaymentReceived
    await manager.setLogEnabled(LOG_KEY, true);
    await manager.setMintController(owner.address, true);
    await expect(manager.payAndMint(
      mockToken.address, 1, owner.address, 1, 1
    )).to.emit(manager, "AccessLogged");
    // Disabilita log
    await manager.setLogEnabled(LOG_KEY, false);
    await expect(manager.payAndMint(
      mockToken.address, 1, owner.address, 1, 1
    )).to.not.emit(manager, "AccessLogged");
  });
});
