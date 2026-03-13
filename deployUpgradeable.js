const { ethers, upgrades } = require("hardhat");

async function main() {
  const MyTokenUpgradeable = await ethers.getContractFactory("MyTokenUpgradeable");
  const proxy = await upgrades.deployProxy(MyTokenUpgradeable, ["MyToken", "MTK"], {
    initializer: "initialize",
    kind: "uups",
  });
  await proxy.waitForDeployment();

  console.log("MyTokenUpgradeable deployed to:", await proxy.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

