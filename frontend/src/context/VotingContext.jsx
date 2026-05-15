import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useWeb3 } from './Web3Context';

const VotingContext = createContext(null);

// Voice notification helper
function speakNotification(message) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => 
      v.name.includes('Google') || v.name.includes('Microsoft') || v.lang.startsWith('en')
    );
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    
    window.speechSynthesis.speak(utterance);
  }
}

// Generate fake transaction hash
const generateFakeTxHash = () => {
  return '0x' + Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('');
};

// Local storage DB helper
const getDb = () => {
  const db = localStorage.getItem('mock_blockchain_db');
  if (db) return JSON.parse(db);
  return {
    candidates: [],
    votes: {}, // address -> true
    txHistory: [],
    electionInfo: {
      name: "Decentralized Election",
      description: "A secure, transparent voting process.",
      isActive: true,
      startTime: Date.now(),
      numCandidates: 0,
      numVotes: 0
    }
  };
};

const saveDb = (db) => {
  localStorage.setItem('mock_blockchain_db', JSON.stringify(db));
};

export function VotingProvider({ children }) {
  const { account, isAdmin, isConnected } = useWeb3();

  const [candidates, setCandidates] = useState([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [hasVoted, setHasVoted] = useState(false);
  const [electionInfo, setElectionInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [txHistory, setTxHistory] = useState([]);
  const [transactionState, setTransactionState] = useState({
    status: 'idle',
    hash: null,
    blockNumber: null,
    gasUsed: null,
    error: null,
    candidateName: null,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const db = getDb();
      setCandidates(db.candidates);
      setElectionInfo(db.electionInfo);
      setTotalVotes(db.electionInfo.numVotes);
      setTxHistory(db.txHistory);

      if (account) {
        setHasVoted(!!db.votes[account.toLowerCase()]);
      } else {
        setHasVoted(false);
      }
    } catch (err) {
      console.error('Error loading mock data:', err);
    } finally {
      setLoading(false);
    }
  }, [account]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  // Simulate a delay for transactions
  const simulateTxDelay = () => new Promise(resolve => setTimeout(resolve, 1500));

  const castVote = useCallback(async (candidateId) => {
    try {
      if (!account || !isConnected) throw new Error('Please connect your wallet first.');
      
      const db = getDb();
      if (!db.electionInfo.isActive) throw new Error('Election is not active.');
      if (db.votes[account.toLowerCase()]) throw new Error('You have already cast your vote.');
      
      const candidateIndex = db.candidates.findIndex(c => c.id === candidateId);
      if (candidateIndex === -1) throw new Error('Candidate not found.');

      const candidate = db.candidates[candidateIndex];

      setTransactionState({
        status: 'pending',
        hash: null,
        blockNumber: null,
        gasUsed: null,
        error: null,
        candidateName: candidate.name,
      });

      await simulateTxDelay();
      
      const fakeHash = generateFakeTxHash();
      speakNotification('Vote confirmed successfully.');

      setTransactionState(prev => ({
        ...prev,
        status: 'confirming',
        hash: fakeHash,
      }));

      await simulateTxDelay();

      // Update DB
      db.candidates[candidateIndex].voteCount += 1;
      db.votes[account.toLowerCase()] = true;
      db.electionInfo.numVotes += 1;
      
      const txData = {
        status: 'confirmed',
        hash: fakeHash,
        blockNumber: Math.floor(Math.random() * 1000000) + 15000000,
        gasUsed: '21,000',
        gasFee: '0.00012',
        error: null,
        candidateName: candidate.name,
        explorerUrl: '#',
        timestamp: Date.now(),
      };

      db.txHistory = [txData, ...db.txHistory];
      saveDb(db);

      setTransactionState(txData);
      await loadData();

      return { hash: fakeHash };
    } catch (err) {
      const errorMsg = err.message || 'Transaction failed.';
      setTransactionState(prev => ({ ...prev, status: 'error', error: errorMsg }));
      throw new Error(errorMsg);
    }
  }, [account, isConnected, loadData]);

  // Admin functions
  const addCandidate = useCallback(async (name, party, imageHash = '') => {
    if (!isAdmin) throw new Error('Only admin can add candidates.');

    try {
      await simulateTxDelay();
      const db = getDb();
      const newId = db.candidates.length > 0 ? Math.max(...db.candidates.map(c => c.id)) + 1 : 1;
      
      db.candidates.push({
        id: newId,
        name,
        party,
        imageHash: imageHash || `candidate_${Date.now()}`,
        voteCount: 0,
        addedAt: Date.now(),
        isActive: true
      });
      db.electionInfo.numCandidates += 1;
      
      saveDb(db);
      speakNotification(`Candidate ${name} from ${party} has been added to the election.`);
      await loadData();
      return { hash: generateFakeTxHash() };
    } catch (err) {
      throw new Error(err.message || 'Failed to add candidate.');
    }
  }, [isAdmin, loadData]);

  const editCandidate = useCallback(async (candidateId, name, party, imageHash = '') => {
    if (!isAdmin) throw new Error('Only admin can edit candidates.');

    try {
      await simulateTxDelay();
      const db = getDb();
      const index = db.candidates.findIndex(c => c.id === candidateId);
      if (index === -1) throw new Error('Candidate not found.');
      
      db.candidates[index] = { ...db.candidates[index], name, party, imageHash: imageHash || db.candidates[index].imageHash };
      saveDb(db);
      
      speakNotification(`Candidate ${name} has been updated successfully.`);
      await loadData();
      return { hash: generateFakeTxHash() };
    } catch (err) {
      throw new Error(err.message || 'Failed to edit candidate.');
    }
  }, [isAdmin, loadData]);

  const removeCandidate = useCallback(async (candidateId) => {
    if (!isAdmin) throw new Error('Only admin can remove candidates.');

    try {
      await simulateTxDelay();
      const db = getDb();
      const index = db.candidates.findIndex(c => c.id === candidateId);
      if (index === -1) throw new Error('Candidate not found.');
      if (db.candidates[index].voteCount > 0) throw new Error('Cannot remove candidate with votes.');
      
      db.candidates.splice(index, 1);
      db.electionInfo.numCandidates -= 1;
      saveDb(db);
      
      speakNotification(`Candidate has been removed from the election.`);
      await loadData();
      return { hash: generateFakeTxHash() };
    } catch (err) {
      throw new Error(err.message || 'Failed to remove candidate.');
    }
  }, [isAdmin, loadData]);

  const toggleVoting = useCallback(async () => {
    if (!isAdmin) throw new Error('Only admin can toggle voting.');

    try {
      await simulateTxDelay();
      const db = getDb();
      db.electionInfo.isActive = !db.electionInfo.isActive;
      saveDb(db);
      
      await loadData();
      return { hash: generateFakeTxHash() };
    } catch (err) {
      throw new Error(err.message || 'Failed to toggle voting.');
    }
  }, [isAdmin, loadData]);

  const updateElectionInfo = useCallback(async (name, description) => {
    if (!isAdmin) throw new Error('Only admin can update election info.');

    try {
      await simulateTxDelay();
      const db = getDb();
      db.electionInfo.name = name;
      db.electionInfo.description = description;
      saveDb(db);
      
      speakNotification(`Election info updated to ${name}.`);
      await loadData();
      return { hash: generateFakeTxHash() };
    } catch (err) {
      throw new Error(err.message || 'Failed to update election info.');
    }
  }, [isAdmin, loadData]);

  const resetElection = useCallback(async (name, description) => {
    if (!isAdmin) throw new Error('Only admin can reset the election.');

    try {
      await simulateTxDelay();
      const db = {
        candidates: [],
        votes: {},
        txHistory: [],
        electionInfo: {
          name,
          description,
          isActive: true,
          startTime: Date.now(),
          numCandidates: 0,
          numVotes: 0
        }
      };
      saveDb(db);
      
      speakNotification(`The election has been fully reset. New election ${name} is now active.`);
      await loadData();
      return { hash: generateFakeTxHash() };
    } catch (err) {
      throw new Error(err.message || 'Failed to reset election.');
    }
  }, [isAdmin, loadData]);

  const resetTransaction = useCallback(() => {
    setTransactionState({
      status: 'idle',
      hash: null,
      blockNumber: null,
      gasUsed: null,
      error: null,
      candidateName: null,
    });
  }, []);

  const value = {
    candidates,
    totalVotes,
    hasVoted,
    electionInfo,
    loading,
    txHistory,
    transactionState,
    castVote,
    resetTransaction,
    loadData,
    addCandidate,
    editCandidate,
    removeCandidate,
    toggleVoting,
    updateElectionInfo,
    resetElection,
  };

  return <VotingContext.Provider value={value}>{children}</VotingContext.Provider>;
}

export function useVoting() {
  const context = useContext(VotingContext);
  if (!context) throw new Error('useVoting must be used within VotingProvider');
  return context;
}
