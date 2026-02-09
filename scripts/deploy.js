const hre = require("hardhat");

async function main() {
    const [deployer] = await hre.ethers.getSigners();

    console.log("Deploying contracts with the account:", deployer.address);

    const MyNFT = await hre.ethers.getContractFactory("MyNFT");
    const myNFT = await MyNFT.deploy(
        "MyNFT",
        "MNFT",
        "ipfs://QmUnrevealed/",
        "ipfs://QmRevealed/"
    );

    await myNFT.waitForDeployment();

    console.log("MyNFT deployed to:", await myNFT.getAddress());
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
