const { MerkleTree } = require("merkletreejs");
const keccak256 = require("keccak256");
const fs = require("fs");
const path = require("path");

async function main() {
    const allowlistPath = path.join(__dirname, "../allowlist.json");
    if (!fs.existsSync(allowlistPath)) {
        console.error("allowlist.json not found");
        // Create a dummy allowlist if not found
        const dummy = [
            "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
            "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC"
        ];
        fs.writeFileSync(allowlistPath, JSON.stringify(dummy, null, 2));
        console.log("Created dummy allowlist.json");
        return main();
    }

    const allowlist = JSON.parse(fs.readFileSync(allowlistPath));

    // Hash addresses to get leaves
    const leaves = allowlist.map((addr) => keccak256(addr));
    const tree = new MerkleTree(leaves, keccak256, { sortPairs: true });
    const root = tree.getHexRoot();

    console.log("Merkle Root:", root);

    // Print proof for first address for testing
    const leaf = keccak256(allowlist[0]);
    const proof = tree.getHexProof(leaf);
    console.log("Proof for", allowlist[0], ":", proof);
}

main();
