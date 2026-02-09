const { expect } = require("chai");
const { ethers } = require("hardhat");
const { MerkleTree } = require("merkletreejs");
const keccak256 = require("keccak256");

describe("MyNFT", function () {
    let MyNFT, myNFT, owner, addr1, addr2, addr3;
    let merkleTree, root;

    beforeEach(async function () {
        [owner, addr1, addr2, addr3] = await ethers.getSigners();

        const whitelist = [owner.address, addr1.address];
        const leaves = whitelist.map(addr => keccak256(addr));
        merkleTree = new MerkleTree(leaves, keccak256, { sortPairs: true });
        root = merkleTree.getHexRoot();

        MyNFT = await ethers.getContractFactory("MyNFT");
        myNFT = await MyNFT.deploy("MyNFT", "MNFT", "ipfs://base/", "ipfs://revealed/");
        await myNFT.waitForDeployment();
    });

    describe("Deployment", function () {
        it("Should set the right owner", async function () {
            expect(await myNFT.owner()).to.equal(owner.address);
        });

        it("Should set the right max supply", async function () {
            expect(await myNFT.maxSupply()).to.equal(10000);
        });

        it("Should start in PAUSED state", async function () {
            expect(await myNFT.saleState()).to.equal(0); // 0 = PAUSED
        });
    });

    describe("Allowlist Minting", function () {
        beforeEach(async function () {
            await myNFT.setMerkleRoot(root);
            await myNFT.setSaleState(1); // ALLOWLIST
        });

        it("Should allow whitelisted user to mint", async function () {
            const leaf = keccak256(addr1.address);
            const proof = merkleTree.getHexProof(leaf);

            await expect(myNFT.connect(addr1).allowlistMint(proof, 1, { value: ethers.parseEther("0.05") }))
                .to.emit(myNFT, "Transfer")
                .withArgs(ethers.ZeroAddress, addr1.address, 1);

            expect(await myNFT.balanceOf(addr1.address)).to.equal(1);
        });

        it("Should fail for non-whitelisted user", async function () {
            const leaf = keccak256(addr2.address); // addr2 not in whitelist
            const proof = merkleTree.getHexProof(leaf);

            await expect(myNFT.connect(addr2).allowlistMint(proof, 1, { value: ethers.parseEther("0.05") }))
                .to.be.revertedWithCustomError(myNFT, "InvalidMerkleProof");
        });

        it("Should fail if sale state is not ALLOWLIST", async function () {
            await myNFT.setSaleState(0); // PAUSED
            const leaf = keccak256(addr1.address);
            const proof = merkleTree.getHexProof(leaf);

            await expect(myNFT.connect(addr1).allowlistMint(proof, 1, { value: ethers.parseEther("0.05") }))
                .to.be.revertedWithCustomError(myNFT, "InvalidSaleState");
        });

        it("Should fail if invalid proof provided", async function () {
            const leaf = keccak256(owner.address); // owner in whitelist
            const proof = merkleTree.getHexProof(leaf);

            // addr1 tries to use owner's proof
            await expect(myNFT.connect(addr1).allowlistMint(proof, 1, { value: ethers.parseEther("0.05") }))
                .to.be.revertedWithCustomError(myNFT, "InvalidMerkleProof");
        });
    });

    describe("Public Minting", function () {
        beforeEach(async function () {
            await myNFT.setSaleState(2); // PUBLIC
        });

        it("Should allow public minting", async function () {
            await expect(myNFT.connect(addr2).publicMint(1, { value: ethers.parseEther("0.05") }))
                .to.emit(myNFT, "Transfer")
                .withArgs(ethers.ZeroAddress, addr2.address, 1);
        });

        it("Should fail if not enough ETH sent", async function () {
            await expect(myNFT.connect(addr2).publicMint(1, { value: ethers.parseEther("0.01") }))
                .to.be.revertedWithCustomError(myNFT, "InsufficientFunds");
        });

        it("Should fail if max per wallet exceeded", async function () {
            await myNFT.connect(addr2).publicMint(5, { value: ethers.parseEther("0.25") });
            await expect(myNFT.connect(addr2).publicMint(1, { value: ethers.parseEther("0.05") }))
                .to.be.revertedWithCustomError(myNFT, "MaxPerWalletExceeded");
        });
    });

    describe("Reveal", function () {
        it("Should return baseURI when not revealed", async function () {
            await myNFT.setSaleState(2);
            await myNFT.connect(addr1).publicMint(1, { value: ethers.parseEther("0.05") });
            expect(await myNFT.tokenURI(1)).to.equal("ipfs://base/");
        });

        it("Should return revealedURI when revealed", async function () {
            await myNFT.setSaleState(2);
            await myNFT.connect(addr1).publicMint(1, { value: ethers.parseEther("0.05") });
            await myNFT.reveal();
            expect(await myNFT.tokenURI(1)).to.equal("ipfs://revealed/1.json");
        });
    });

    describe("Withdraw", function () {
        it("Should withdraw funds to owner", async function () {
            await myNFT.setSaleState(2);
            await myNFT.connect(addr1).publicMint(2, { value: ethers.parseEther("0.1") });

            const initialOwnerBalance = await ethers.provider.getBalance(owner.address);
            const contractBalance = await ethers.provider.getBalance(await myNFT.getAddress());

            expect(contractBalance).to.equal(ethers.parseEther("0.1"));

            const tx = await myNFT.withdraw();
            const receipt = await tx.wait();
            const gasUsed = receipt.gasUsed * receipt.gasPrice;

            const finalOwnerBalance = await ethers.provider.getBalance(owner.address);

            expect(finalOwnerBalance).to.equal(initialOwnerBalance + contractBalance - gasUsed);
        });
    });
});
