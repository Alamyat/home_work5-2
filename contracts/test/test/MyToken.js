import { expect } from "chai";
import pkg from "hardhat";
const { ethers } = pkg;

describe("MyToken", function () {
  it("Should assign the total supply to the owner", async function () {
    const [owner] = await ethers.getSigners();
    const MyToken = await ethers.getContractFactory("MyToken");
    const token = await MyToken.deploy(1000);
    await token.deployed();

    const ownerBalance = await token.balanceOf(owner.address);
    expect(await token.totalSupply()).to.equal(ownerBalance);
  });
});

