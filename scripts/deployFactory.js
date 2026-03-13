const { ethers } = require("hardhat");

async function main() {
  // сюда вставь адрес реализации токена (тот, который выводился при деплое MyTokenUpgradeable)
  const implementationAddress = "0x...";  

  const MyTokenFactory = await ethers.getContractFactory("MyTokenFactory");
  const factory = await MyTokenFactory.deploy(implementationAddress);
  await factory.waitForDeployment();

  console.log("Factory deployed to:", await factory.getAddress());

  // создаём новый токен через фабрику
  const tx = await factory.createToken("CloneToken", "CLN");
  const receipt = await tx.wait();

  // находим событие TokenCreated
  const event = receipt.logs.find(log => log.eventName === "TokenCreated");
  console.log("New token clone deployed to:", event.args[0]);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

