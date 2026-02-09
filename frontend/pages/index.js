import Head from 'next/head';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import Mint from '../components/Mint';
import { useAccount } from 'wagmi';
import { useEffect, useState } from 'react';

function ConnectedAddress() {
  const { address } = useAccount();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || !address) return null;
  return <span data-testid="connected-address" className="hidden">{address}</span>;
}

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center font-sans">
      <Head>
        <title>MerkleMint NFT Launchpad</title>
        <meta name="description" content="Mint your unique NFT" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className="flex flex-col items-center w-full flex-1 px-4 text-center max-w-4xl mx-auto">
        <h1 className="text-5xl font-bold mb-8 mt-10">
          Welcome to <span className="text-blue-500">MerkleMint</span>
        </h1>

        <div className="mb-8" data-testid="connect-wallet-button">
          <ConnectButton />
        </div>

        <ConnectedAddress />

        <div className="w-full max-w-md">
          <Mint />
        </div>
      </main>
    </div>
  );
}
