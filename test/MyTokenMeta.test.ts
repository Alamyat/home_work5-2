import { ethers } from "hardhat";
import { expect } from "chai";

describe("MyTokenMeta with MinimalForwarder", function () {
  it("should allow meta-transactions via forwarder", async function () {
    const [owner, user, relayer] = await ethers.getSigners();

    // Deploy forwarder
    const Forwarder = await ethers.getContractFactory("MinimalForwarder");
    const forwarder = await Forwarder.deploy();

    // Deploy token with forwarder
    const Token = await ethers.getContractFactory("MyTokenMeta");
    const token = await Token.deploy(await forwarder.getAddress());

    // Check initial balance
    expect(await token.balanceOf(owner.address)).to.equal(1000n * 10n ** 18n);

    // Prepare meta-tx: transfer from owner to user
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

    // Sign request
    const signature = await owner.signTypedData(
      {
        name: "MinimalForwarder",
        version: "0.0.1",
        chainId: (await ethers.provider.getNetwork()).chainId,
        verifyingContract: await forwarder.getAddress(),
      },
      {
        ForwardRequest: [
          { name: "from", type: "address" },
          { name: "to", type: "address" },
          { name: "value", type: "uint256" },
          { name: "gas", type: "uint256" },
          { name: "nonce", type: "uint256" },
          { name: "data", type: "bytes" },
        ],
      },
      request
    );

    // Execute via relayer
    await forwarder.connect(relayer).execute(request, signature);

    // Check balances
    expect(await token.balanceOf(user.address)).to.equal(100n * 10n ** 18n);
  });
});

