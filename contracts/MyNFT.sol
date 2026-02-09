// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/common/ERC2981.sol";
import "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

contract MyNFT is ERC721, Ownable, ERC2981 {
    using Strings for uint256;

    // State Variables
    bytes32 public merkleRoot;
    string public baseURI;
    string public revealedURI;
    bool public isRevealed;
    uint256 public price = 0.05 ether;
    uint256 public maxSupply = 10000;
    uint256 public maxPerWallet = 5;
    uint256 public totalSupply;

    enum SaleState { PAUSED, ALLOWLIST, PUBLIC }
    SaleState public saleState;

    mapping(address => uint256) public mintedPerWallet;

    // errors
    error InvalidSaleState();
    error InsufficientFunds();
    error MaxSupplyExceeded();
    error MaxPerWalletExceeded();
    error InvalidMerkleProof();
    error WithdrawFailed();

    constructor(
        string memory _name,
        string memory _symbol,
        string memory _initBaseURI,
        string memory _initRevealedURI
    ) ERC721(_name, _symbol) Ownable(msg.sender) {
        baseURI = _initBaseURI;
        revealedURI = _initRevealedURI;
        saleState = SaleState.PAUSED;
        // set default royalty to 5%
        _setDefaultRoyalty(msg.sender, 500);
    }

    // Modifiers
    modifier checkLimits(uint256 quantity) {
        if (totalSupply + quantity > maxSupply) revert MaxSupplyExceeded();
        if (mintedPerWallet[msg.sender] + quantity > maxPerWallet) revert MaxPerWalletExceeded();
        _;
    }

    modifier checkPrice(uint256 quantity) {
        if (msg.value < price * quantity) revert InsufficientFunds();
        _;
    }

    // Minting Functions
    function allowlistMint(bytes32[] calldata proof, uint256 quantity) external payable checkLimits(quantity) checkPrice(quantity) {
        if (saleState != SaleState.ALLOWLIST) revert InvalidSaleState();
        
        bytes32 leaf = keccak256(abi.encodePacked(msg.sender));
        if (!MerkleProof.verify(proof, merkleRoot, leaf)) revert InvalidMerkleProof();

        _mintTokens(msg.sender, quantity);
    }

    function publicMint(uint256 quantity) external payable checkLimits(quantity) checkPrice(quantity) {
        if (saleState != SaleState.PUBLIC) revert InvalidSaleState();
        
        _mintTokens(msg.sender, quantity);
    }

    function _mintTokens(address to, uint256 quantity) internal {
        mintedPerWallet[to] += quantity;
        uint256 _totalSupply = totalSupply;
        for (uint256 i = 0; i < quantity; i++) {
            _totalSupply++;
            _safeMint(to, _totalSupply);
        }
        totalSupply = _totalSupply;
    }

    // Admin Functions
    function setMerkleRoot(bytes32 _merkleRoot) external onlyOwner {
        merkleRoot = _merkleRoot;
    }

    function setBaseURI(string calldata _baseURI) external onlyOwner {
        baseURI = _baseURI;
    }

    function setRevealedURI(string calldata _revealedURI) external onlyOwner {
        revealedURI = _revealedURI;
    }

    function setPrice(uint256 _price) external onlyOwner {
        price = _price;
    }

    function setSaleState(SaleState _saleState) external onlyOwner {
        saleState = _saleState;
    }

    function setMaxPerWallet(uint256 _maxPerWallet) external onlyOwner {
        maxPerWallet = _maxPerWallet;
    }

    function reveal() external onlyOwner {
        isRevealed = true;
    }

    function withdraw() external onlyOwner {
        (bool success, ) = payable(owner()).call{value: address(this).balance}("");
        if (!success) revert WithdrawFailed();
    }

    // View Functions
    function tokenURI(uint256 tokenId) public view virtual override returns (string memory) {
        _requireOwned(tokenId);

        if (!isRevealed) {
            return baseURI;
        }

        return string(abi.encodePacked(revealedURI, tokenId.toString(), ".json"));
    }

    function supportsInterface(bytes4 interfaceId) public view virtual override(ERC721, ERC2981) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
