import { ethers } from "hardhat";
import { expect } from "chai";

describe("MyTokenMeta with MinimalForwarder", function () {
  it("should mint initial supply and allow transfer via forwarder", async function () {
    const [owner, user, relayer] = await ethers.getSigners();

    // Deploy forwarder
    const Forwarder = await ethers.getContractFactory("MinimalForwarder");
    const forwarder = await Forwarder.deploy();

    // Deploy token with forwarder
    const Token = await ethers.getContractFactory("MyTokenMeta");
    const token = await Token.deploy(await forwarder.getAddress());

    // Check initial balance
    expect(await token.balanceOf(owner.address)).to.equal(1000n * 10n ** 18n);

    // Encode transfer
    const data = token.interface.encodeFunctionData("transfer", [
      user.address,
      100n * 10n ** 18n,
    ]);

    const request = {
      from: owner.address,
      to: await token.getAddress(),
      value: 0,
      gas: 1_000_000,
      nonce: await forwarder.getNonce(owner.address),
      data,
    };

    // Execute via relayer (без подписи, так как forwarder упрощён)
    await forwarder.connect(relayer).execute(request, "0x");

    // Проверяем баланс
    expect(await token.balanceOf(user.address)).to.equal(100n * 10n ** 18n);
  });
});

