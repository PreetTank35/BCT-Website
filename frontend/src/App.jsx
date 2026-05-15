import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Voting from './pages/Voting';
import Results from './pages/Results';
import BlockchainActivity from './pages/BlockchainActivity';
import Admin from './pages/Admin';
import TransactionModal from './components/TransactionModal';
import ParticleBackground from './components/ParticleBackground';
import Confetti from './components/Confetti';
import Login from './pages/Login';
import { useVoting } from './context/VotingContext';
import { useWeb3 } from './context/Web3Context';
import './App.css';

function App() {
  const { isConnected } = useWeb3();
  const { transactionState } = useVoting();
  const [showConfetti, setShowConfetti] = useState(false);

  // Trigger confetti when vote is confirmed
  const isConfirmed = transactionState.status === 'confirmed';
  if (isConfirmed && !showConfetti) {
    setShowConfetti(true);
  }

  return (
    <div className="app">
      {/* Particle Network Background */}
      <ParticleBackground />

      {/* Animated background orbs */}
      <div className="bg-orbs" aria-hidden="true">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>

      {isConnected && <Navbar />}

      <main className="main-content">
        {!isConnected ? (
          <Login />
        ) : (
          <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/vote" element={<Voting />} />
          <Route path="/results" element={<Results />} />
          <Route path="/activity" element={<BlockchainActivity />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        )}
      </main>

      <footer className="app-footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-brand">
              <span className="footer-logo">⛓️</span>
              <span>Blockchain Voting System</span>
            </div>
            <div className="footer-badges">
              <span className="badge badge-blockchain">⛓️ Powered by Blockchain</span>
              <span className="badge badge-verified">✓ Smart Contract Verified</span>
              <span className="badge badge-verified">🔊 Voice Notifications</span>
            </div>
            <p className="footer-text">
              All votes are permanently stored on the blockchain. Transparent, immutable, and decentralized.
              Transactions are auto-signed — no MetaMask popups needed.
            </p>
          </div>
        </div>
      </footer>

      {/* Transaction status modal */}
      {transactionState.status !== 'idle' && (
        <TransactionModal />
      )}

      {/* Confetti celebration */}
      <Confetti
        active={showConfetti}
        duration={5000}
        onComplete={() => setShowConfetti(false)}
      />
    </div>
  );
}

export default App;
