import { MerkleTree } from 'merkletreejs';
import keccak256 from 'keccak256';

export const generateProof = (address, allowlist) => {
    if (!allowlist || !address) return [];
    const leaves = allowlist.map((addr) => keccak256(addr));
    const tree = new MerkleTree(leaves, keccak256, { sortPairs: true });
    const leaf = keccak256(address);
    return tree.getHexProof(leaf);
};

export const getMerkleRoot = (allowlist) => {
    if (!allowlist) return "";
    const leaves = allowlist.map((addr) => keccak256(addr));
    const tree = new MerkleTree(leaves, keccak256, { sortPairs: true });
    return tree.getHexRoot();
};
