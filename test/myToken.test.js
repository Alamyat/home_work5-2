const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MyToken", function () {
  it("Should deploy and assign initial supply", async function () {
    const [owner] = await ethers.getSigners();

    // Используем fully qualified name для контракта
    const MyToken = await ethers.getContractFactory("contracts/MyToken.sol:MyToken");

    // Деплой контракта (v6)
    const token = await MyToken.deploy(1000);

    // Ждём, пока контракт будет развернут
    await token.waitForDeployment();

    // Проверяем баланс владельца
    expect(await token.balanceOf(owner.address)).to.equal(1000);
  });
});
