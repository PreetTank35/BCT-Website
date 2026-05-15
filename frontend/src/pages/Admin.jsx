import { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { useVoting } from '../context/VotingContext';
import BlockchainPanel from '../components/BlockchainPanel';

const CANDIDATE_COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#ec4899', '#14b8a6'];

function Admin() {
  const { isConnected, isAdmin, account } = useWeb3();
  const {
    candidates,
    electionInfo,
    totalVotes,
    addCandidate,
    editCandidate,
    removeCandidate,
    toggleVoting,
    updateElectionInfo,
    loading,
  } = useVoting();

  // Add candidate form
  const [newName, setNewName] = useState('');
  const [newParty, setNewParty] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [addError, setAddError] = useState('');
  const [addSuccess, setAddSuccess] = useState('');

  // Edit candidate form
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editParty, setEditParty] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editError, setEditError] = useState('');

  // Election info form
  const [showElectionEdit, setShowElectionEdit] = useState(false);
  const [electionNameInput, setElectionNameInput] = useState('');
  const [electionDescInput, setElectionDescInput] = useState('');
  const [isUpdatingElection, setIsUpdatingElection] = useState(false);

  // Action states
  const [isTogglingVote, setIsTogglingVote] = useState(false);
  const [removeError, setRemoveError] = useState('');

  const handleAddCandidate = async (e) => {
    e.preventDefault();
    if (!newName.trim() || !newParty.trim()) return;

    setIsAdding(true);
    setAddError('');
    setAddSuccess('');

    try {
      await addCandidate(newName.trim(), newParty.trim());
      setAddSuccess(`✅ ${newName} added successfully!`);
      setNewName('');
      setNewParty('');
      setTimeout(() => setAddSuccess(''), 4000);
    } catch (err) {
      setAddError(err.message);
    } finally {
      setIsAdding(false);
    }
  };

  const startEdit = (candidate) => {
    setEditingId(candidate.id);
    setEditName(candidate.name);
    setEditParty(candidate.party);
    setEditError('');
  };

  const handleEditCandidate = async (e) => {
    e.preventDefault();
    if (!editName.trim() || !editParty.trim()) return;

    setIsEditing(true);
    setEditError('');

    try {
      await editCandidate(editingId, editName.trim(), editParty.trim());
      setEditingId(null);
    } catch (err) {
      setEditError(err.message);
    } finally {
      setIsEditing(false);
    }
  };

  const handleRemoveCandidate = async (candidateId, candidateName) => {
    if (!window.confirm(`Are you sure you want to remove "${candidateName}"?`)) return;

    setRemoveError('');
    try {
      await removeCandidate(candidateId);
    } catch (err) {
      setRemoveError(err.message);
      setTimeout(() => setRemoveError(''), 5000);
    }
  };

  const handleToggleVoting = async () => {
    setIsTogglingVote(true);
    try {
      await toggleVoting();
    } catch (err) {
      console.error(err);
    } finally {
      setIsTogglingVote(false);
    }
  };

  const handleUpdateElection = async (e) => {
    e.preventDefault();
    if (!electionNameInput.trim() || !electionDescInput.trim()) return;

    setIsUpdatingElection(true);
    try {
      await updateElectionInfo(electionNameInput.trim(), electionDescInput.trim());
      setShowElectionEdit(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdatingElection(false);
    }
  };

  // Reset Election states
  const { resetElection } = useVoting();
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetNameInput, setResetNameInput] = useState('');
  const [isResetting, setIsResetting] = useState(false);

  const handleResetElection = async () => {
    if (!resetNameInput.trim()) return;
    
    setIsResetting(true);
    try {
      await resetElection(resetNameInput.trim(), "A newly reset decentralized election.");
      setShowResetConfirm(false);
      setResetNameInput('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsResetting(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="page-enter">
        <div className="container">
          <div className="empty-state glass-card" style={{ padding: '60px' }}>
            <div className="empty-state-icon">🔐</div>
            <h3>Admin Access Required</h3>
            <p>Connect your wallet to access the admin panel.</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="page-enter">
        <div className="container">
          <div className="empty-state glass-card" style={{ padding: '60px' }}>
            <div className="empty-state-icon">🚫</div>
            <h3>Access Denied</h3>
            <p>Only the contract admin can manage the election. Switch to Account #0 (the deployer account).</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter">
      <div className="container">
        <div className="page-header">
          <h1>⚙️ <span className="gradient-text">Admin Panel</span></h1>
          <p>Manage candidates, election settings, and control the voting lifecycle on the blockchain.</p>
        </div>

        <BlockchainPanel />

        {/* Election Controls */}
        <div className="admin-section animate-fade-in-up stagger-1">
          <div className="section-title">
            <h2>🎛️ Election Controls</h2>
            <span className={`section-badge badge ${electionInfo?.isActive ? 'badge-verified' : 'badge-pending'}`}>
              {electionInfo?.isActive ? '🟢 Voting Active' : '🔴 Voting Paused'}
            </span>
          </div>

          <div className="admin-controls-grid">
            <div className="glass-card admin-control-card" id="election-info-card">
              <div className="admin-control-header">
                <span className="admin-control-icon">📋</span>
                <div>
                  <h3>{electionInfo?.name || 'Loading...'}</h3>
                  <p className="admin-control-desc">{electionInfo?.description}</p>
                </div>
              </div>
              <div className="admin-control-stats">
                <div className="admin-stat">
                  <span className="admin-stat-value gradient-text">{candidates.length}</span>
                  <span className="admin-stat-label">Candidates</span>
                </div>
                <div className="admin-stat">
                  <span className="admin-stat-value gradient-text">{totalVotes}</span>
                  <span className="admin-stat-label">Total Votes</span>
                </div>
                <div className="admin-stat">
                  <span className={`admin-stat-value ${electionInfo?.isActive ? 'text-emerald' : 'text-amber'}`}>
                    {electionInfo?.isActive ? 'Active' : 'Paused'}
                  </span>
                  <span className="admin-stat-label">Status</span>
                </div>
              </div>
              <div className="admin-control-actions">
                <button
                  className={`btn ${electionInfo?.isActive ? 'btn-danger' : 'btn-success'} btn-sm`}
                  onClick={handleToggleVoting}
                  disabled={isTogglingVote}
                  id="toggle-voting-btn"
                >
                  {isTogglingVote
                    ? '⏳ Processing...'
                    : electionInfo?.isActive
                      ? '⏸️ Pause Voting'
                      : '▶️ Resume Voting'}
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setShowElectionEdit(!showElectionEdit);
                    setShowResetConfirm(false);
                    if (!showElectionEdit) {
                      setElectionNameInput(electionInfo?.name || '');
                      setElectionDescInput(electionInfo?.description || '');
                    }
                  }}
                  id="edit-election-btn"
                >
                  ✏️ Edit Info
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  style={{ background: 'transparent', border: '1px solid var(--accent-rose)' }}
                  onClick={() => {
                    setShowResetConfirm(!showResetConfirm);
                    setShowElectionEdit(false);
                    if (!showResetConfirm) {
                      setResetNameInput(`New Election ${new Date().getFullYear()}`);
                    }
                  }}
                  title="Reset entire election"
                >
                  💥 Reset Event
                </button>
              </div>
            </div>
          </div>

          {showElectionEdit && (
            <form className="admin-form glass-card animate-fade-in-up" onSubmit={handleUpdateElection} id="election-edit-form">
              <h3>✏️ Update Election Information</h3>
              <div className="form-group">
                <label className="form-label">Election Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={electionNameInput}
                  onChange={(e) => setElectionNameInput(e.target.value)}
                  placeholder="Enter election name..."
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-input form-textarea"
                  value={electionDescInput}
                  onChange={(e) => setElectionDescInput(e.target.value)}
                  placeholder="Enter election description..."
                  required
                  rows={3}
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary btn-sm" disabled={isUpdatingElection}>
                  {isUpdatingElection ? '⏳ Updating...' : '💾 Save Changes'}
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowElectionEdit(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}

          {showResetConfirm && (
            <div className="admin-form glass-card animate-fade-in-up" style={{ borderColor: 'var(--accent-rose)' }}>
              <h3 style={{ color: 'var(--accent-rose)' }}>⚠️ Danger Zone: Reset Election</h3>
              <p style={{ marginBottom: '16px', fontSize: '0.95rem' }}>
                This action will permanently delete all candidates, wipe all votes, and clear the vote history. It will start a completely brand new election. This cannot be undone!
              </p>
              
              <div className="form-group">
                <label className="form-label">New Election Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={resetNameInput}
                  onChange={(e) => setResetNameInput(e.target.value)}
                  placeholder="e.g., General Election 2025"
                />
              </div>

              <div className="form-actions">
                <button 
                  className="btn btn-danger btn-sm" 
                  onClick={handleResetElection}
                  disabled={isResetting || !resetNameInput.trim()}
                >
                  {isResetting ? '⏳ Resetting...' : '💥 Yes, Reset Everything'}
                </button>
                <button 
                  className="btn btn-secondary btn-sm" 
                  onClick={() => setShowResetConfirm(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Add Candidate */}
        <div className="admin-section animate-fade-in-up stagger-2">
          <div className="section-title">
            <h2>➕ Add New Candidate</h2>
          </div>

          <form className="admin-form glass-card" onSubmit={handleAddCandidate} id="add-candidate-form">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Candidate Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., John Smith"
                  required
                  disabled={isAdding}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Party / Affiliation</label>
                <input
                  type="text"
                  className="form-input"
                  value={newParty}
                  onChange={(e) => setNewParty(e.target.value)}
                  placeholder="e.g., Unity Party"
                  required
                  disabled={isAdding}
                />
              </div>
              <div className="form-group form-group-btn">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isAdding || !newName.trim() || !newParty.trim()}
                  id="add-candidate-btn"
                >
                  {isAdding ? (
                    <>
                      <span className="btn-spinner"></span>
                      Adding...
                    </>
                  ) : (
                    '➕ Add to Blockchain'
                  )}
                </button>
              </div>
            </div>
            {addError && <div className="form-error">❌ {addError}</div>}
            {addSuccess && <div className="form-success">{addSuccess}</div>}
          </form>
        </div>

        {/* Manage Candidates */}
        <div className="admin-section animate-fade-in-up stagger-3">
          <div className="section-title">
            <h2>👥 Manage Candidates</h2>
            <span className="section-badge badge badge-blockchain">⛓️ {candidates.length} on Blockchain</span>
          </div>

          {removeError && (
            <div className="form-error glass-card" style={{ padding: '16px', marginBottom: '16px' }}>
              ❌ {removeError}
            </div>
          )}

          <div className="admin-candidates-list">
            {candidates.map((candidate, index) => (
              <div
                key={candidate.id}
                className={`admin-candidate-card glass-card animate-fade-in-up ${editingId === candidate.id ? 'editing' : ''}`}
                id={`admin-candidate-${candidate.id}`}
              >
                {editingId === candidate.id ? (
                  <form className="edit-candidate-form" onSubmit={handleEditCandidate}>
                    <div className="edit-form-row">
                      <input
                        type="text"
                        className="form-input"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Candidate name"
                        required
                      />
                      <input
                        type="text"
                        className="form-input"
                        value={editParty}
                        onChange={(e) => setEditParty(e.target.value)}
                        placeholder="Party name"
                        required
                      />
                    </div>
                    {editError && <div className="form-error" style={{ marginTop: '8px' }}>❌ {editError}</div>}
                    <div className="edit-form-actions">
                      <button type="submit" className="btn btn-success btn-sm" disabled={isEditing}>
                        {isEditing ? '⏳ Saving...' : '💾 Save'}
                      </button>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingId(null)}>
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="admin-candidate-info">
                      <div
                        className="admin-candidate-avatar"
                        style={{
                          background: `linear-gradient(135deg, ${CANDIDATE_COLORS[index % CANDIDATE_COLORS.length]}, ${CANDIDATE_COLORS[(index + 1) % CANDIDATE_COLORS.length]})`,
                        }}
                      >
                        {candidate.name.charAt(0)}
                      </div>
                      <div className="admin-candidate-details">
                        <div className="admin-candidate-name">{candidate.name}</div>
                        <div className="admin-candidate-party">{candidate.party}</div>
                        <div className="admin-candidate-meta">
                          <span className="badge badge-blockchain" style={{ fontSize: '0.7rem' }}>
                            ID: {candidate.id}
                          </span>
                          <span className="badge badge-verified" style={{ fontSize: '0.7rem' }}>
                            {candidate.voteCount} vote{candidate.voteCount !== 1 ? 's' : ''}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="admin-candidate-actions">
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => startEdit(candidate)}
                        title="Edit candidate"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleRemoveCandidate(candidate.id, candidate.name)}
                        disabled={candidate.voteCount > 0}
                        title={candidate.voteCount > 0 ? 'Cannot remove candidates with votes' : 'Remove candidate'}
                      >
                        🗑️ Remove
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}

            {candidates.length === 0 && (
              <div className="empty-state glass-card" style={{ padding: '40px' }}>
                <div className="empty-state-icon">👥</div>
                <h3>No Candidates</h3>
                <p>Add your first candidate using the form above.</p>
              </div>
            )}
          </div>
        </div>


        {/* Admin Info */}
        <div className="admin-section animate-fade-in-up stagger-5">
          <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
            <span className="badge badge-verified" style={{ fontSize: '0.85rem', padding: '8px 16px' }}>
              🔐 Admin Address: {account}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Admin;
