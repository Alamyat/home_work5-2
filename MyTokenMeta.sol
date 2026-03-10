// SPDX-License-Identifier: MIT
pragma solidity ^0.8.23;

import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import "@openzeppelin/contracts/metatx/ERC2771Context.sol";

contract MyTokenMeta is ERC20Permit, ERC2771Context {
    constructor(
        string memory name,
        string memory symbol,
        address trustedForwarder
    )
        ERC20(name, symbol)
        ERC20Permit(name)
        ERC2771Context(trustedForwarder)
    {}

    function _msgSender()
        internal
        view
        override(ERC2771Context)
        returns (address)
    {
        return ERC2771Context._msgSender();
    }

    function _msgData()
        internal
        view
        override(ERC2771Context)
        returns (bytes calldata)
    {
        return ERC2771Context._msgData();
    }
}
