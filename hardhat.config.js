require("@nomicfoundation/hardhat-toolbox");
require("@openzeppelin/hardhat-upgrades");

module.exports = {
  solidity: {
    compilers: [
      {
        version: "0.8.24",   // обязательно совпадает с версией OpenZeppelin
        settings: {
          optimizer: {
            enabled: true,
            runs: 200
          }
        }
      }
    ],
    overrides: {}
  },
  paths: {
    cache: "./cache",
    artifacts: "./artifacts"
  }
};
