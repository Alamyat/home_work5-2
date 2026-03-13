const { ethers } = require("hardhat");

async function main() {
  const implementationAddress = "АДРЕС_ТОКЕНА"; // сюда вставь адрес прокси из предыдущего деплоя

  const MyTokenFactory = await ethers.getContractFactory("MyTokenFactory");
  const factory = await MyTokenFactory.deploy(implementationAddress);
  await factory.waitForDeployment();

  console.log("Factory deployed to:", await factory.getAddress());

  // создаём новый токен через фабрику
  const tx = await factory.createToken("CloneToken", "CLN");
  const receipt = await tx.wait();
  const event = receipt.logs.find(log => log.eventName === "TokenCreated");
  console.log("New token clone deployed to:", event.args[0]);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

