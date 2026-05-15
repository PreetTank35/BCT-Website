import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { ethers } from 'ethers';
import { getNetworkConfig } from '../utils/contract';

const Web3Context = createContext(null);

// Hardhat's default Account #0 private key (for auto-signing locally)
const HARDHAT_PRIVATE_KEY = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
const LOCAL_RPC_URL = 'http://127.0.0.1:8545';

export function Web3Provider({ children }) {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);
  const [useAutoSign, setUseAutoSign] = useState(true); // Auto-sign enabled by default
  const [isAdmin, setIsAdmin] = useState(false);

  const networkConfig = getNetworkConfig();

  const isCorrectNetwork = chainId === networkConfig.chainId;
  const isMetaMaskInstalled = typeof window !== 'undefined' && typeof window.ethereum !== 'undefined';

  // Initialize provider on mount — auto-connect with Hardhat wallet
  useEffect(() => {
    if (useAutoSign) {
      connectWithAutoSign();
    } else if (isMetaMaskInstalled) {
      const browserProvider = new ethers.BrowserProvider(window.ethereum);
      setProvider(browserProvider);

      window.ethereum.request({ method: 'eth_accounts' }).then((accounts) => {
        if (accounts.length > 0) {
          connectWallet();
        }
      }).catch(() => {});

      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length === 0) {
          setAccount(null);
          setSigner(null);
        } else {
          setAccount(accounts[0]);
          browserProvider.getSigner().then(setSigner).catch(() => {});
        }
      });

      window.ethereum.on('chainChanged', (newChainId) => {
        setChainId(parseInt(newChainId, 16));
        window.location.reload();
      });
    }

    return () => {
      if (isMetaMaskInstalled && !useAutoSign) {
        window.ethereum.removeAllListeners?.('accountsChanged');
        window.ethereum.removeAllListeners?.('chainChanged');
      }
    };
  }, [useAutoSign]);

  // Auto-sign connection — bypasses MetaMask entirely
  const connectWithAutoSign = useCallback(async () => {
    setIsConnecting(true);
    setError(null);

    try {
      const jsonRpcProvider = new ethers.JsonRpcProvider(LOCAL_RPC_URL);
      const wallet = new ethers.Wallet(HARDHAT_PRIVATE_KEY, jsonRpcProvider);
      const network = await jsonRpcProvider.getNetwork();

      setProvider(jsonRpcProvider);
      setSigner(wallet);
      setAccount(wallet.address);
      setChainId(Number(network.chainId));
      setIsAdmin(true); // Hardhat Account #0 is always admin
    } catch (err) {
      setError('Failed to connect to local blockchain. Make sure Hardhat node is running.');
      console.error('Auto-sign connection error:', err);
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const connectWallet = useCallback(async () => {
    if (useAutoSign) {
      return connectWithAutoSign();
    }

    if (!isMetaMaskInstalled) {
      setError('MetaMask is not installed. Please install MetaMask to continue.');
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      const browserProvider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await browserProvider.send('eth_requestAccounts', []);
      const walletSigner = await browserProvider.getSigner();
      const network = await browserProvider.getNetwork();

      setProvider(browserProvider);
      setSigner(walletSigner);
      setAccount(accounts[0]);
      setChainId(Number(network.chainId));
    } catch (err) {
      if (err.code === 4001) {
        setError('Connection rejected. Please approve the connection in MetaMask.');
      } else {
        setError(err.message || 'Failed to connect wallet.');
      }
    } finally {
      setIsConnecting(false);
    }
  }, [isMetaMaskInstalled, useAutoSign, connectWithAutoSign]);

  const switchNetwork = useCallback(async () => {
    if (!isMetaMaskInstalled || useAutoSign) return;

    const hexChainId = '0x' + networkConfig.chainId.toString(16);

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: hexChainId }],
      });
    } catch (err) {
      // If chain doesn't exist, add it
      if (err.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: hexChainId,
              chainName: networkConfig.name,
              rpcUrls: [networkConfig.rpcUrl],
              nativeCurrency: {
                name: networkConfig.currencySymbol,
                symbol: networkConfig.currencySymbol,
                decimals: 18,
              },
              blockExplorerUrls: networkConfig.explorerUrl ? [networkConfig.explorerUrl] : undefined,
            }],
          });
        } catch (addErr) {
          setError('Failed to add network to MetaMask.');
        }
      } else {
        setError('Failed to switch network.');
      }
    }
  }, [isMetaMaskInstalled, networkConfig, useAutoSign]);

  const disconnectWallet = useCallback(() => {
    setAccount(null);
    setSigner(null);
    setIsAdmin(false);
  }, []);

  // Toggle between auto-sign and MetaMask
  const toggleAutoSign = useCallback(() => {
    setUseAutoSign((prev) => !prev);
    // Disconnect current wallet
    setAccount(null);
    setSigner(null);
    setProvider(null);
    setIsAdmin(false);
  }, []);

  // Get a new signer for a different Hardhat account (for voting with multiple accounts)
  const getAccountSigner = useCallback(async (accountIndex) => {
    if (!useAutoSign) return signer;

    try {
      const jsonRpcProvider = new ethers.JsonRpcProvider(LOCAL_RPC_URL);
      // Hardhat provides 20 test accounts. Get account by index.
      const accounts = await jsonRpcProvider.listAccounts();
      if (accountIndex >= 0 && accountIndex < accounts.length) {
        // Use the provider's signer for the specified account
        return await jsonRpcProvider.getSigner(accountIndex);
      }
      return signer;
    } catch {
      return signer;
    }
  }, [useAutoSign, signer]);

  // Switch to a different Hardhat test account
  const switchAccount = useCallback(async (accountIndex) => {
    if (!useAutoSign) return;

    try {
      const jsonRpcProvider = new ethers.JsonRpcProvider(LOCAL_RPC_URL);
      const accounts = await jsonRpcProvider.listAccounts();
      if (accountIndex >= 0 && accountIndex < accounts.length) {
        const newSigner = await jsonRpcProvider.getSigner(accountIndex);
        const address = await newSigner.getAddress();
        setProvider(jsonRpcProvider);
        setChainId(31337);
        setSigner(newSigner);
        setAccount(address);
        // Admin is always Account #0
        setIsAdmin(accountIndex === 0);
      }
    } catch (err) {
      console.error('Failed to switch account:', err);
    }
  }, [useAutoSign]);



  const value = {
    account,
    provider,
    signer,
    chainId,
    isConnecting,
    error,
    isConnected: !!account,
    isCorrectNetwork,
    isMetaMaskInstalled,
    isAdmin,
    useAutoSign,
    networkConfig,
    connectWallet,
    switchNetwork,
    disconnectWallet,
    toggleAutoSign,
    getAccountSigner,
    switchAccount,
    setError,
  };

  return <Web3Context.Provider value={value}>{children}</Web3Context.Provider>;
}

export function useWeb3() {
  const context = useContext(Web3Context);
  if (!context) throw new Error('useWeb3 must be used within Web3Provider');
  return context;
}
