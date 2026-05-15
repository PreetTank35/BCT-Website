import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const Web3Context = createContext(null);

const MOCK_ACCOUNTS = [
  '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', // Admin
  '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', // User 1
  '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', // User 2
  '0x90F79bf6EB2c4f870365E785982E1f101E93b906', // User 3
  '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65', // User 4
  '0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc', // User 5
  '0x976EA74026E726554dB657fA54763abd0C3a0aa9', // User 6
  '0x14dC79964da2C08b23698B3D3cc7Ca32193d9955', // User 7
  '0x23618e81E3f5cdF7f54C3d65f7FBc0aBf5B21E8f', // User 8
  '0xa0Ee7A142d267C1f36714E4a8F75612F20a79720', // User 9
];

export function Web3Provider({ children }) {
  const [account, setAccount] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // Auto-connect to mock account on mount
  useEffect(() => {
    const savedAccount = localStorage.getItem('mock_connected_account');
    if (savedAccount) {
      setAccount(savedAccount);
      setIsAdmin(savedAccount === MOCK_ACCOUNTS[0]);
    } else {
      // Connect instantly by default for "headache-less" experience
      connectWallet();
    }
  }, []);

  const connectWallet = useCallback(async () => {
    setIsConnecting(true);
    setError(null);
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      const newAccount = MOCK_ACCOUNTS[0]; // Connect as admin initially
      setAccount(newAccount);
      setIsAdmin(true);
      localStorage.setItem('mock_connected_account', newAccount);
    } catch (err) {
      setError('Failed to connect mock wallet.');
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const switchNetwork = useCallback(async () => {
    // Mock network switch - does nothing
  }, []);

  const disconnectWallet = useCallback(() => {
    setAccount(null);
    setIsAdmin(false);
    localStorage.removeItem('mock_connected_account');
  }, []);

  const toggleAutoSign = useCallback(() => {
    // Does nothing in mock mode
  }, []);

  const getAccountSigner = useCallback(async (accountIndex) => {
    return MOCK_ACCOUNTS[accountIndex] || MOCK_ACCOUNTS[0];
  }, []);

  const switchAccount = useCallback(async (accountIndex) => {
    if (accountIndex >= 0 && accountIndex < MOCK_ACCOUNTS.length) {
      const newAccount = MOCK_ACCOUNTS[accountIndex];
      setAccount(newAccount);
      setIsAdmin(accountIndex === 0);
      localStorage.setItem('mock_connected_account', newAccount);
    }
  }, []);

  const value = {
    account,
    provider: true, // Mock provider exists
    signer: account, // Mock signer
    chainId: 1337, // Mock local chain id
    isConnecting,
    error,
    isConnected: !!account,
    isCorrectNetwork: true,
    isMetaMaskInstalled: true, // Pretend we have it so UI doesn't complain
    isAdmin,
    useAutoSign: true,
    networkConfig: { name: 'Simulated Network', currencySymbol: 'MOCK' },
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
