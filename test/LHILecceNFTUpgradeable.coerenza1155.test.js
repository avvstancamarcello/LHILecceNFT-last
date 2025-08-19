import { expect } from "chai";
import hardhat from "hardhat";
const { ethers } = hardhat;

describe("LHILecceNFTUpgradeable - Coerenza saldi ERC-1155 id=0", function () {
  let contract, owner, user1, user2;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("LHILecceNFTUpgradeable");
    contract = await Factory.deploy();
    await contract.deployed();
    // Inizializza con parametri dummy
    await contract.initialize("https://dummy.uri/{id}.json", "LHI Lecce NFT", "LHI", "https://dummy.contracturi.json");
    // Sblocca ruoli per test
    await contract.grantRole(await contract.MINTER_ROLE(), owner.address);
  });

  it("mint, transfer, burn: saldo id=0 sempre coerente", async function () {
  // Mint 1000 token id=0 a user1
  await contract.mint(user1.address, 0, 1000, "0x");
  expect((await contract.balanceOf(user1.address, 0)).toBigInt()).to.equal(1000n);

  // Avanza blocco per superare rate limit
  await ethers.provider.send("evm_mine");

  // Transfer 400 token id=0 da user1 a user2
  await contract.connect(user1).safeTransferFrom(user1.address, user2.address, 0, 400, "0x");
  expect((await contract.balanceOf(user1.address, 0)).toBigInt()).to.equal(600n);
  expect((await contract.balanceOf(user2.address, 0)).toBigInt()).to.equal(400n);

  // Avanza blocco per superare rate limit
  await ethers.provider.send("evm_mine");

  // Burn 200 token id=0 da user2
  await contract.burn(user2.address, 0, 200);
  expect((await contract.balanceOf(user2.address, 0)).toBigInt()).to.equal(200n);

  // Avanza blocco per superare rate limit
  await ethers.provider.send("evm_mine");

  // Burn 100 token id=0 da user1
  await contract.burn(user1.address, 0, 100);
  expect((await contract.balanceOf(user1.address, 0)).toBigInt()).to.equal(500n);

  // Avanza blocco per superare rate limit
  await ethers.provider.send("evm_mine");

  // Mint altri 50 token id=0 a user2
  await contract.mint(user2.address, 0, 50, "0x");
  expect((await contract.balanceOf(user2.address, 0)).toBigInt()).to.equal(250n);

  // Verifica totale supply id=0
  const total = (await contract.balanceOf(user1.address, 0)).toBigInt() + (await contract.balanceOf(user2.address, 0)).toBigInt();
  expect(total).to.equal(750n);
  });
});
