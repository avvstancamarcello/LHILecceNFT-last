import { expect } from "chai";
import pkg from "hardhat";
const { ethers, upgrades } = pkg;
const { BigNumber } = ethers;

describe("LHILecceNFTUpgradeable Rescue Functions", function () {
  let NFT, nft, owner, addr1, ERC20Mock, erc20, ERC721Mock, erc721, ERC1155Mock, erc1155;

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
    // ERC20 mock
    ERC20Mock = await ethers.getContractFactory("ERC20Mock");
    erc20 = await ERC20Mock.deploy("Test", "TST", owner.address, 1000);
    await erc20.transfer(nft.address, 100);
    // ERC721 mock
    ERC721Mock = await ethers.getContractFactory("ERC721Mock");
    erc721 = await ERC721Mock.deploy();
    await erc721.mint(nft.address, 1);
    // ERC1155 mock
    ERC1155Mock = await ethers.getContractFactory("ERC1155Mock");
    erc1155 = await ERC1155Mock.deploy();
    await erc1155.mint(nft.address, 2, 10, "0x");
    // Invia ETH
    await owner.sendTransaction({ to: nft.address, value: ethers.utils.parseEther("1") });
  });

  it("rescueERC20 recupera token ERC20 bloccati", async function () {
    const before = await erc20.balanceOf(owner.address);
    await nft.rescueERC20(erc20.address, owner.address, 100);
    const after = await erc20.balanceOf(owner.address);
  expect(after.sub(before).eq(BigNumber.from(100))).to.be.true;
  });

  it("rescueERC721 recupera token ERC721 bloccati", async function () {
    expect(await erc721.ownerOf(1)).to.equal(nft.address);
    await nft.rescueERC721(erc721.address, owner.address, 1);
    expect(await erc721.ownerOf(1)).to.equal(owner.address);
  });

  it("rescueERC1155 recupera token ERC1155 bloccati", async function () {
    const before = await erc1155.balanceOf(nft.address, 2);
  expect(before.eq(BigNumber.from(10))).to.be.true;
    await nft.rescueERC1155(erc1155.address, owner.address, 2, 10, "0x");
    const after = await erc1155.balanceOf(owner.address, 2);
  expect(after.eq(BigNumber.from(10))).to.be.true;
  });

  it("rescueETH recupera ETH bloccati", async function () {
    const before = await ethers.provider.getBalance(owner.address);
    const tx = await nft.rescueETH(owner.address, ethers.utils.parseEther("1"));
    await tx.wait();
    const after = await ethers.provider.getBalance(owner.address);
    // Controlla che il saldo sia aumentato di almeno 0.99 ETH (tolleranza per il gas)
  expect(after.sub(before).gte(ethers.utils.parseEther("0.99"))).to.be.true;
  });
});
