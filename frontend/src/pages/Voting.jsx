import { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { useVoting } from '../context/VotingContext';
import BlockchainPanel from '../components/BlockchainPanel';

const CANDIDATE_COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6'];
const CANDIDATE_EMOJIS = ['👩‍💼', '👨‍💼', '👩‍🔬', '👨‍🎓', '👩‍⚖️', '👨‍💻'];

function Voting() {
  const { isConnected, connectWallet, isMetaMaskInstalled, useAutoSign } = useWeb3();
  const { candidates, totalVotes, hasVoted, castVote, loading } = useVoting();
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hoverCandidate, setHoverCandidate] = useState(null);

  const handleVote = async () => {
    if (!selectedCandidate) return;
    setIsSubmitting(true);
    try {
      await castVote(selectedCandidate);
    } catch (err) {
      console.error('Vote error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="page-enter">
        <div className="container">
          <div className="empty-state glass-card" style={{ padding: '60px' }}>
            <div className="empty-state-icon">🗳️</div>
            <h3>Connect to Start Voting</h3>
            <p>
              {useAutoSign
                ? 'Click below to auto-connect with your Hardhat wallet.'
                : 'Connect your MetaMask wallet to cast your vote on the blockchain.'}
            </p>
            <br />
            <button
              className="btn btn-primary btn-lg"
              onClick={connectWallet}
              id="voting-connect-btn"
            >
              {useAutoSign ? '🔑 Auto-Connect Wallet' : isMetaMaskInstalled ? '🦊 Connect MetaMask' : '🦊 Install MetaMask'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter">
      <div className="container">
        <div className="page-header">
          <h1>🗳️ <span className="gradient-text">Cast Your Vote</span></h1>
          <p>
            Select your preferred candidate below. Your vote will be permanently recorded on the blockchain.
            {useAutoSign && <span className="auto-sign-note"> ⚡ No popups — auto-signed transactions</span>}
          </p>
        </div>

        <BlockchainPanel />

        {hasVoted ? (
          <div className="vote-action">
            <div className="already-voted glass-card">
              <div className="voted-celebration">
                <span className="voted-icon">✅</span>
                <div className="voted-text">
                  <strong>You have already voted!</strong>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
                    Your vote is permanently stored on the blockchain and cannot be changed.
                  </p>
                </div>
              </div>
              <div className="voted-badges">
                <span className="badge badge-blockchain">⛓️ Stored on Blockchain</span>
                <span className="badge badge-verified">⚡ Auto-Signed</span>
                <span className="badge badge-verified">🔊 Voice Confirmed</span>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="candidates-grid">
              {candidates.map((candidate, index) => (
                <div
                  key={candidate.id}
                  className={`candidate-card glass-card animate-fade-in-up stagger-${Math.min(index + 1, 5)} ${selectedCandidate === candidate.id ? 'selected' : ''} ${hoverCandidate === candidate.id ? 'hovering' : ''}`}
                  onClick={() => !isSubmitting && setSelectedCandidate(candidate.id)}
                  onMouseEnter={() => setHoverCandidate(candidate.id)}
                  onMouseLeave={() => setHoverCandidate(null)}
                  id={`candidate-card-${candidate.id}`}
                >
                  <div className="candidate-check">✓</div>
                  <div className="candidate-glow" style={{
                    background: `radial-gradient(circle, ${CANDIDATE_COLORS[index % CANDIDATE_COLORS.length]}20, transparent)`,
                  }}></div>
                  <div
                    className="candidate-avatar"
                    style={{ background: `linear-gradient(135deg, ${CANDIDATE_COLORS[index % CANDIDATE_COLORS.length]}, ${CANDIDATE_COLORS[(index + 1) % CANDIDATE_COLORS.length]})` }}
                  >
                    {CANDIDATE_EMOJIS[index % CANDIDATE_EMOJIS.length]}
                  </div>
                  <div className="candidate-name">{candidate.name}</div>
                  <div className="candidate-party">{candidate.party}</div>
                  <div className="candidate-votes">
                    <strong>{candidate.voteCount}</strong> votes
                    {totalVotes > 0 && (
                      <span> • {((candidate.voteCount / totalVotes) * 100).toFixed(1)}%</span>
                    )}
                  </div>

                  {/* Mini vote bar */}
                  <div className="candidate-mini-bar">
                    <div
                      className="candidate-mini-fill"
                      style={{
                        width: `${totalVotes > 0 ? (candidate.voteCount / totalVotes) * 100 : 0}%`,
                        background: `linear-gradient(90deg, ${CANDIDATE_COLORS[index % CANDIDATE_COLORS.length]}, ${CANDIDATE_COLORS[(index + 1) % CANDIDATE_COLORS.length]})`,
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>

            <div className="vote-action">
              <button
                className="btn btn-primary btn-lg vote-submit-btn"
                onClick={handleVote}
                disabled={!selectedCandidate || isSubmitting}
                id="cast-vote-btn"
              >
                {isSubmitting ? (
                  <>
                    <span className="btn-spinner"></span>
                    ⛓️ Recording on Blockchain...
                  </>
                ) : selectedCandidate ? (
                  `🗳️ Vote for ${candidates.find((c) => c.id === selectedCandidate)?.name}`
                ) : (
                  '☝️ Select a Candidate'
                )}
              </button>
              {selectedCandidate && !isSubmitting && (
                <p className="vote-info-text">
                  ⚡ Transaction will be auto-signed • 🔊 Voice confirmation on success • ⛓️ Stored on blockchain forever
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Voting;
