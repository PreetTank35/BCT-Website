import { ethers } from 'ethers';
import contractConfig from '../config/contract-config.json';

/**
 * Get an ethers.js contract instance connected to the blockchain
 * @param {ethers.Signer} signer - The signer from MetaMask
 * @returns {ethers.Contract} Connected contract instance
 */
export function getContract(signer) {
  if (!contractConfig.address) {
    throw new Error('Contract not deployed. Run "npm run setup" and "npm run dev" first.');
  }
  return new ethers.Contract(contractConfig.address, contractConfig.abi, signer);
}

/**
 * Get a read-only contract instance (no signer needed)
 * @param {ethers.Provider} provider - The provider
 * @returns {ethers.Contract} Read-only contract instance
 */
export function getReadOnlyContract(provider) {
  if (!contractConfig.address) {
    throw new Error('Contract not deployed. Run "npm run setup" and "npm run dev" first.');
  }
  return new ethers.Contract(contractConfig.address, contractConfig.abi, provider);
}

/**
 * Get the explorer URL for a transaction hash
 */
export function getExplorerTxUrl(txHash) {
  if (contractConfig.network.explorerUrl) {
    return `${contractConfig.network.explorerUrl}/tx/${txHash}`;
  }
  return null;
}

/**
 * Get the explorer URL for an address
 */
export function getExplorerAddressUrl(address) {
  if (contractConfig.network.explorerUrl) {
    return `${contractConfig.network.explorerUrl}/address/${address}`;
  }
  return null;
}

/**
 * Format address for display (0x1234...5678)
 */
export function formatAddress(address) {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/**
 * Format gas to human-readable
 */
export function formatGas(gas) {
  if (!gas) return '0';
  const num = typeof gas === 'bigint' ? Number(gas) : Number(gas);
  return num.toLocaleString();
}

/**
 * Get the network configuration
 */
export function getNetworkConfig() {
  return contractConfig.network;
}

/**
 * Get deployment information
 */
export function getDeploymentInfo() {
  return contractConfig.deployment;
}

export { contractConfig };
