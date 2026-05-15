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
  '0x22d491Bde2303f2f43325b2108D26f1eAbA1e32b', // User 10
];

const MOCK_CREDENTIALS = {
  'admin': { password: 'admin123', index: 0 },
  'voter1': { password: 'voter123', index: 1 },
  'voter2': { password: 'voter123', index: 2 },
  'voter3': { password: 'voter123', index: 3 },
  'voter4': { password: 'voter123', index: 4 },
  'voter5': { password: 'voter123', index: 5 },
  'voter6': { password: 'voter123', index: 6 },
  'voter7': { password: 'voter123', index: 7 },
  'voter8': { password: 'voter123', index: 8 },
  'voter9': { password: 'voter123', index: 9 },
  'voter10': { password: 'voter123', index: 10 },
};

export function Web3Provider({ children }) {
  const [account, setAccount] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // Restore session from local storage
  useEffect(() => {
    const savedAccount = localStorage.getItem('mock_connected_account');
    if (savedAccount) {
      setAccount(savedAccount);
      setIsAdmin(savedAccount === MOCK_ACCOUNTS[0]);
    }
  }, []);

  const login = useCallback(async (userId, password) => {
    setIsConnecting(true);
    setError(null);
    try {
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network request
      
      const user = MOCK_CREDENTIALS[userId];
      if (!user || user.password !== password) {
        throw new Error('Invalid ID or Password');
      }

      const newAccount = MOCK_ACCOUNTS[user.index];
      setAccount(newAccount);
      setIsAdmin(user.index === 0);
      localStorage.setItem('mock_connected_account', newAccount);
      return true;
    } catch (err) {
      setError(err.message || 'Login failed.');
      return false;
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const connectWallet = useCallback(async () => {
    // Deprecated for direct use, use login instead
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
    // Deprecated, use disconnect/login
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
    login,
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
