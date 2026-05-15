import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { getContract, getReadOnlyContract, formatGas, getExplorerTxUrl } from '../utils/contract';
import { useWeb3 } from './Web3Context';
import { ethers } from 'ethers';

const VotingContext = createContext(null);

// Voice notification helper
function speakNotification(message) {
  if ('speechSynthesis' in window) {
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    
    // Try to use a natural sounding voice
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

export function VotingProvider({ children }) {
  const { signer, provider, account, isConnected, isCorrectNetwork, isAdmin } = useWeb3();

  const [candidates, setCandidates] = useState([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [hasVoted, setHasVoted] = useState(false);
  const [electionInfo, setElectionInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [txHistory, setTxHistory] = useState([]);
  const [transactionState, setTransactionState] = useState({
    status: 'idle', // idle | pending | confirming | confirmed | error
    hash: null,
    blockNumber: null,
    gasUsed: null,
    error: null,
    candidateName: null,
  });


  // Load candidates and election data
  const loadData = useCallback(async () => {
    if (!provider) return;

    try {
      setLoading(true);
      let contract;
      try {
        contract = getReadOnlyContract(provider);
      } catch {
        setLoading(false);
        return;
      }

      const [allCandidates, votes, info] = await Promise.all([
        contract.getAllCandidates(),
        contract.getTotalVotes(),
        contract.getElectionInfo(),
      ]);

      const parsedCandidates = allCandidates.map((c) => ({
        id: Number(c.id),
        name: c.name,
        party: c.party,
        imageHash: c.imageHash,
        voteCount: Number(c.voteCount),
        addedAt: Number(c.addedAt),
        isActive: c.isActive,
      }));

      setCandidates(parsedCandidates);
      setTotalVotes(Number(votes));
      setElectionInfo({
        name: info[0],
        description: info[1],
        isActive: info[2],
        startTime: Number(info[3]),
        numCandidates: Number(info[4]),
        numVotes: Number(info[5]),
      });



      // Check if current user has voted
      if (account) {
        try {
          const voted = await contract.hasUserVoted(account);
          setHasVoted(voted);
        } catch {
          setHasVoted(false);
        }
      }
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  }, [provider, account]);

  // Load data when provider/account changes
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Ensure voices are loaded for speech synthesis
  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);



  // Cast vote
  const castVote = useCallback(async (candidateId) => {
    if (!signer || !isConnected) {
      throw new Error('Please connect your wallet first.');
    }

    const candidate = candidates.find((c) => c.id === candidateId);

    setTransactionState({
      status: 'pending',
      hash: null,
      blockNumber: null,
      gasUsed: null,
      error: null,
      candidateName: candidate?.name || `Candidate #${candidateId}`,
    });

    try {
      const contract = getContract(signer);

      // Send transaction (auto-signed, no MetaMask popup)
      setTransactionState((prev) => ({ ...prev, status: 'pending' }));
      const tx = await contract.vote(candidateId, { gasPrice: 0 });

      // 🔊 Instant Voice notification on successful vote to reduce delay
      speakNotification('Vote confirmed successfully.');

      setTransactionState((prev) => ({
        ...prev,
        status: 'confirming',
        hash: tx.hash,
      }));

      // Wait for confirmation
      const receipt = await tx.wait();

      const txData = {
        status: 'confirmed',
        hash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: formatGas(receipt.gasUsed),
        gasFee: ethers.formatEther(receipt.gasUsed * receipt.gasPrice || 0n),
        error: null,
        candidateName: candidate?.name || `Candidate #${candidateId}`,
        explorerUrl: getExplorerTxUrl(receipt.hash),
        timestamp: Date.now(),
      };

      setTransactionState(txData);
      setTxHistory((prev) => [txData, ...prev]);

      // Reload data in background
      await loadData();

      return receipt;
    } catch (err) {
      let errorMsg = 'Transaction failed.';
      if (err.code === 'ACTION_REJECTED' || err.code === 4001) {
        errorMsg = 'Transaction rejected by user.';
      } else if (err.reason) {
        errorMsg = err.reason;
      } else if (err.message?.includes('already voted')) {
        errorMsg = 'You have already cast your vote.';
      } else if (err.message) {
        errorMsg = err.message.slice(0, 200);
      }

      setTransactionState((prev) => ({
        ...prev,
        status: 'error',
        error: errorMsg,
      }));

      throw new Error(errorMsg);
    }
  }, [signer, isConnected, candidates, loadData]);

  // ============================================================
  //                  ADMIN FUNCTIONS
  // ============================================================

  // Add a new candidate
  const addCandidate = useCallback(async (name, party, imageHash = '') => {
    if (!signer || !isAdmin) {
      throw new Error('Only admin can add candidates.');
    }

    try {
      const contract = getContract(signer);
      const tx = await contract.addCandidate(name, party, imageHash || `candidate_${Date.now()}`, { gasPrice: 0 });
      await tx.wait();
      speakNotification(`Candidate ${name} from ${party} has been added to the election.`);
      await loadData();
      return tx;
    } catch (err) {
      console.error('Add candidate error:', err);
      throw new Error(err.reason || err.message || 'Failed to add candidate.');
    }
  }, [signer, isAdmin, loadData]);

  // Edit an existing candidate
  const editCandidate = useCallback(async (candidateId, name, party, imageHash = '') => {
    if (!signer || !isAdmin) {
      throw new Error('Only admin can edit candidates.');
    }

    try {
      const contract = getContract(signer);
      const tx = await contract.editCandidate(candidateId, name, party, imageHash || `candidate_${candidateId}`, { gasPrice: 0 });
      await tx.wait();
      speakNotification(`Candidate ${name} has been updated successfully.`);
      await loadData();
      return tx;
    } catch (err) {
      console.error('Edit candidate error:', err);
      throw new Error(err.reason || err.message || 'Failed to edit candidate.');
    }
  }, [signer, isAdmin, loadData]);

  // Remove a candidate
  const removeCandidate = useCallback(async (candidateId) => {
    if (!signer || !isAdmin) {
      throw new Error('Only admin can remove candidates.');
    }

    try {
      const contract = getContract(signer);
      const tx = await contract.removeCandidate(candidateId, { gasPrice: 0 });
      await tx.wait();
      speakNotification(`Candidate has been removed from the election.`);
      await loadData();
      return tx;
    } catch (err) {
      console.error('Remove candidate error:', err);
      throw new Error(err.reason || err.message || 'Failed to remove candidate. Candidates with votes cannot be removed.');
    }
  }, [signer, isAdmin, loadData]);

  // Toggle voting active/inactive
  const toggleVoting = useCallback(async () => {
    if (!signer || !isAdmin) {
      throw new Error('Only admin can toggle voting.');
    }

    try {
      const contract = getContract(signer);
      const tx = await contract.toggleVoting({ gasPrice: 0 });
      await tx.wait();
      await loadData();
      return tx;
    } catch (err) {
      console.error('Toggle voting error:', err);
      throw new Error(err.reason || err.message || 'Failed to toggle voting.');
    }
  }, [signer, isAdmin, loadData]);

  // Update election info
  const updateElectionInfo = useCallback(async (name, description) => {
    if (!signer || !isAdmin) {
      throw new Error('Only admin can update election info.');
    }

    try {
      const contract = getContract(signer);
      const tx = await contract.updateElectionInfo(name, description, { gasPrice: 0 });
      await tx.wait();
      speakNotification(`Election info updated to ${name}.`);
      await loadData();
      return tx;
    } catch (err) {
      console.error('Update election info error:', err);
      throw new Error(err.reason || err.message || 'Failed to update election info.');
    }
  }, [signer, isAdmin, loadData]);

  // Reset election
  const resetElection = useCallback(async (name, description) => {
    if (!signer || !isAdmin) {
      throw new Error('Only admin can reset the election.');
    }

    try {
      const contract = getContract(signer);
      const tx = await contract.resetElection(name, description, { gasPrice: 0 });
      await tx.wait();
      speakNotification(`The election has been fully reset. New election ${name} is now active.`);
      await loadData();
      return tx;
    } catch (err) {
      console.error('Reset election error:', err);
      throw new Error(err.reason || err.message || 'Failed to reset election.');
    }
  }, [signer, isAdmin, loadData]);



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
    // Admin functions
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
