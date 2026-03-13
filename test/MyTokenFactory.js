const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MyTokenFactory", function () {
  it("should create a new token with correct name and symbol", async function () {
    // Деплой реализации токена
    const MyToken = await ethers.getContractFactory("MyTokenUpgradeable");
    const impl = await MyToken.deploy();
    await impl.deployed();

    // Деплой фабрики
    const Factory = await ethers.getContractFactory("MyTokenFactory");
    const factory = await Factory.deploy(impl.address);
    await factory.deployed();

    // Создание нового токена через фабрику
    const tx = await factory.createToken("TestToken", "TTK");
    const receipt = await tx.wait();
    const cloneAddress = receipt.events.find(e => e.event === "TokenCreated").args.newToken;

    // Проверка имени и символа
    const clone = await ethers.getContractAt("MyTokenUpgradeable", cloneAddress);
    expect(await clone.name()).to.equal("TestToken");
    expect(await clone.symbol()).to.equal("TTK");
  });
});

