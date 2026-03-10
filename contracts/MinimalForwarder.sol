// SPDX-License-Identifier: MIT
pragma solidity ^0.8.23;

contract MinimalForwarder {
    struct ForwardRequest {
        address from;
        address to;
        uint256 value;
        uint256 gas;
        uint256 nonce;
        bytes data;
    }

    mapping(address => uint256) private _nonces;

    function getNonce(address from) public view returns (uint256) {
        return _nonces[from];
    }

    function execute(ForwardRequest calldata req, bytes calldata /*signature*/)
        public
        payable
        returns (bool, bytes memory)
    {
        _nonces[req.from] = req.nonce + 1;
        (bool success, bytes memory returndata) = req.to.call{gas: req.gas, value: req.value}(req.data);
        return (success, returndata);
    }
}
