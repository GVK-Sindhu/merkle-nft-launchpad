import { useState, useEffect } from 'react';
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';
import { generateProof } from '../utils/merkle';
import allowlist from '../allowlist.json';
import MyNFTABI from '../contracts/artifacts/contracts/MyNFT.sol/MyNFT.json';

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;

export default function Mint() {
    const { address, isConnected } = useAccount();
    const [quantity, setQuantity] = useState(1);
    const { writeContract, data: hash, isPending: isWritePending, error: writeError } = useWriteContract();
    const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash });

    const { data: saleState } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: MyNFTABI.abi,
        functionName: 'saleState',
        watch: true,
    });

    const { data: totalSupply } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: MyNFTABI.abi,
        functionName: 'totalSupply',
        watch: true,
    });

    const handleMint = async () => {
        if (!isConnected) return;

        // saleState: 0=PAUSED, 1=ALLOWLIST, 2=PUBLIC
        if (saleState === 1) { // ALLOWLIST
            const proof = generateProof(address, allowlist);
            writeContract({
                address: CONTRACT_ADDRESS,
                abi: MyNFTABI.abi,
                functionName: 'allowlistMint',
                args: [proof, quantity],
                value: parseEther((0.05 * quantity).toString()),
            });
        } else if (saleState === 2) { // PUBLIC
            writeContract({
                address: CONTRACT_ADDRESS,
                abi: MyNFTABI.abi,
                functionName: 'publicMint',
                args: [quantity],
                value: parseEther((0.05 * quantity).toString()),
            });
        }
    };

    return (
        <div className="p-4 border rounded bg-gray-800 text-white">
            <h2 className="text-xl font-bold mb-4">Mint NFT</h2>
            <p data-testid="sale-status" className="mb-2">
                Status: {saleState === 0 ? 'Paused' : saleState === 1 ? 'Allowlist' : 'Public'}
            </p>
            <p className="mb-4">
                Total Supply: <span data-testid="mint-count">{totalSupply?.toString() || '0'}</span> / <span data-testid="total-supply">10000</span>
            </p>

            {isConnected ? (
                <div className="mt-4">
                    <label className="block mb-2">Quantity:</label>
                    <input
                        type="number"
                        min="1"
                        max="5"
                        value={quantity}
                        onChange={(e) => setQuantity(parseInt(e.target.value))}
                        className="border p-2 rounded mb-4 w-full text-black"
                        data-testid="quantity-input"
                    />

                    <button
                        onClick={handleMint}
                        disabled={isWritePending || isConfirming || saleState === 0}
                        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:bg-gray-500 w-full"
                        data-testid="mint-button"
                    >
                        {isWritePending ? 'Confirming...' : isConfirming ? 'Minting...' : 'Mint'}
                    </button>

                    {isConfirmed && <div className="text-green-500 mt-2 font-bold">Minted successfully!</div>}
                    {writeError && <div className="text-red-500 mt-2 break-all">Error: {writeError.shortMessage || writeError.message}</div>}
                </div>
            ) : (
                <p className="text-yellow-400">Please connect your wallet</p>
            )}
        </div>
    );
}
