import { Web3Auth } from '@web3auth/single-factor-auth';
import { EthereumPrivateKeyProvider } from '@web3auth/ethereum-provider';
import { CHAIN_NAMESPACES } from '@web3auth/base';

const clientId = import.meta.env.WEB3AUTH_CLIENT_ID;
if (!clientId) {
  throw new Error(
    'WEB3AUTH_CLIENT_ID is not defined. Please set it in your .env file.',
  );
}

export const chainConfig = {
  chainNamespace: CHAIN_NAMESPACES.EIP155,
  chainId: '0xaa36a7', // Sepolia testnet
  rpcTarget: 'https://ethereum-sepolia-rpc.publicnode.com',
  displayName: 'Ethereum Sepolia Testnet',
  blockExplorerUrl: 'https://sepolia.etherscan.io',
  ticker: 'ETH',
  tickerName: 'Ethereum',
  logo: 'https://cryptologos.cc/logos/ethereum-eth-logo.png',
};

const privateKeyProvider = new EthereumPrivateKeyProvider({
  config: { chainConfig },
});

export const web3auth = new Web3Auth({
  clientId,
  web3AuthNetwork: 'sapphire_devnet',
  privateKeyProvider,
});

export { clientId };
