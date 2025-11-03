import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { sepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'Blitz Predict Circuit',
  projectId: 'c3e4a1b2c3d4e5f6a7b8c9d0e1f2a3b4', // Temporary - Get your own from https://cloud.walletconnect.com
  chains: [sepolia],
  ssr: false,
});
