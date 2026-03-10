const { expect } = require("chai");
const { ethers, upgrades } = require("hardhat");

describe("Meta-Transaction Test", function () {
  let forwarder;
  let token;
  let owner, user, relayer;

  beforeEach(async function () {
    [owner, user, relayer] = await ethers.getSigners();

    // Деплой MinimalForwarder
    const Forwarder = await ethers.getContractFactory("MinimalForwarder");
    forwarder = await Forwarder.deploy();
    await forwarder.deployed();

    // Деплой MyTokenMeta с trustedForwarder
    const Token = await ethers.getContractFactory("MyTokenMeta");
    token = await Token.deploy("MetaToken", "MTK", forwarder.address);
    await token.deployed();
  });

  it("Should execute meta-transaction correctly", async function () {
    // Пример: user хочет вызвать transfer через relayer
    const amount = ethers.utils.parseEther("10");
    await token.connect(owner).mint(user.address, amount);

    // Подготовка meta-tx
    const { request, signature } = await buildMetaTx(user, token, forwarder, {
      to: token.address,
      value: 0,
      data: token.interface.encodeFunctionData("transfer", [owner.address, amount]),
    });

    // Relayer отправляет транзакцию
    await expect(forwarder.connect(relayer).execute(request, signature))
      .to.emit(token, "Transfer")
      .withArgs(user.address, owner.address, amount);

    // Проверка балансов
    expect(await token.balanceOf(owner.address)).to.equal(amount);
    expect(await token.balanceOf(user.address)).to.equal(0);
  });
});

// Вспомогательная функция для подписи meta-tx
async function buildMetaTx(signer, token, forwarder, tx) {
  const nonce = await forwarder.getNonce(signer.address);
  const request = {
    from: signer.address,
    to: tx.to,
    value: tx.value,
    gas: 1e6,
    nonce: nonce.toNumber(),
    data: tx.data,
  };

  const domain = {
    name: "MinimalForwarder",
    version: "0.0.1",
    chainId: (await signer.provider.getNetwork()).chainId,
    verifyingContract: forwarder.address,
  };

  const types = {
    ForwardRequest: [
      { name: "from", type: "address" },
      { name: "to", type: "address" },
      { name: "value", type: "uint256" },
      { name: "gas", type: "uint256" },
      { name: "nonce", type: "uint256" },
      { name: "data", type: "bytes" },
    ],
  };

  const signature = await signer._signTypedData(domain, types, request);
  return { request, signature };
}

