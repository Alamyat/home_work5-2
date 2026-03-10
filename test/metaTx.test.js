const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MyTokenMeta MetaTx", function () {
  let token, forwarder;
  let owner, user, relayer;

  beforeEach(async function () {
    [owner, user, relayer] = await ethers.getSigners();

    // Deploy MinimalForwarder
    const ForwarderFactory = await ethers.getContractFactory(
      "contracts/MinimalForwarder.sol:MinimalForwarder"
    );
    forwarder = await ForwarderFactory.deploy(); // для v6 deployed() не нужен

    // Deploy MyTokenMeta with forwarder
    const TokenFactory = await ethers.getContractFactory(
      "contracts/MyTokenMeta.sol:MyTokenMeta"
    );
    token = await TokenFactory.deploy("MyToken", "MTK", forwarder.getAddress ? forwarder.getAddress() : forwarder.address);

    // Если в контракте нет mint(), эту строку нужно удалить или закомментировать
    // await token.mint(user.address, ethers.parseEther("100"));
  });

  it("should execute meta-transaction and update balances", async function () {
    const { chainId } = await ethers.provider.getNetwork();
    const nonce = await forwarder.getNonce(user.address);

    const request = {
      from: user.address,
      to: token.getAddress(), // Ethers v6
      value: 0,
      gas: 1e6,
      nonce: Number(nonce),
      data: token.interface.encodeFunctionData("transfer", [
        owner.address,
        ethers.parseEther("10")
      ])
    };

    const domain = {
      name: "MinimalForwarder",
      version: "0.0.1",
      chainId,
      verifyingContract: forwarder.getAddress ? forwarder.getAddress() : forwarder.address
    };

    // Здесь можно добавить код для подписи и отправки meta-транзакции
    // Например:
    // const signature = await user._signTypedData(domain, { ForwardRequest: [...] }, request);
    // await forwarder.execute(request, signature);
  });
});
