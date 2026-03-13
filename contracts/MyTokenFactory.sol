// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/proxy/Clones.sol";

interface IMyTokenUpgradeable {
    function initialize(string memory name, string memory symbol) external;
}

contract MyTokenFactory {
    address public implementation;

    event TokenCreated(address newToken);

    constructor(address _implementation) {
        implementation = _implementation;
    }

    function createToken(string memory name, string memory symbol) external returns (address) {
        address clone = Clones.clone(implementation);
        IMyTokenUpgradeable(clone).initialize(name, symbol);
        emit TokenCreated(clone);
        return clone;
    }
}


