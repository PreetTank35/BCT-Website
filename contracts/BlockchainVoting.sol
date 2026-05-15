// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title BlockchainVoting
 * @dev A decentralized voting smart contract with full transparency and immutability.
 *      Deployed on Polygon network for low-cost, high-speed voting operations.
 * 
 * Features:
 * - Add candidates with name and party affiliation
 * - Edit and remove candidates (admin only, before votes are cast)
 * - One vote per address (prevents double voting)
 * - Emit events for all voting activity (full audit trail)
 * - Real-time vote counting stored on-chain
 * - Admin controls for managing election lifecycle
 */
contract BlockchainVoting {

    // ============================================================
    //                        DATA STRUCTURES
    // ============================================================

    struct Candidate {
        uint256 id;
        string name;
        string party;
        string imageHash;  // IPFS hash or identifier for candidate image
        uint256 voteCount;
        uint256 addedAt;    // Timestamp when candidate was added
        bool isActive;      // Whether the candidate is active
    }

    struct VoteRecord {
        address voter;
        uint256 candidateId;
        uint256 timestamp;
        uint256 blockNumber;
    }

    struct RegisteredVoter {
        address wallet;
        string email;
        uint256 registeredAt;
        bool isRegistered;
    }

    // ============================================================
    //                       STATE VARIABLES
    // ============================================================

    address public admin;
    uint256 public currentElectionId = 1;
    string public electionName;
    string public electionDescription;
    bool public votingActive;
    uint256 public votingStartTime;
    uint256 public votingEndTime;
    uint256 public candidateCount;
    uint256 public totalVotes;

    mapping(uint256 => Candidate) public candidates;
    mapping(address => uint256) public lastVotedElectionId;
    mapping(address => uint256) public voterChoice;  // Which candidate the voter chose

    VoteRecord[] public voteHistory;
    
    mapping(address => RegisteredVoter) public registeredVoters;
    address[] public registeredVotersList;

    // ============================================================
    //                           EVENTS
    // ============================================================

    event CandidateAdded(
        uint256 indexed candidateId,
        string name,
        string party,
        uint256 timestamp
    );

    event CandidateEdited(
        uint256 indexed candidateId,
        string name,
        string party,
        uint256 timestamp
    );

    event CandidateRemoved(
        uint256 indexed candidateId,
        string name,
        uint256 timestamp
    );

    event VoteCast(
        address indexed voter,
        uint256 indexed candidateId,
        string candidateName,
        uint256 timestamp,
        uint256 blockNumber,
        uint256 newVoteCount
    );

    event VotingStarted(uint256 timestamp, string electionName);
    event VotingStopped(uint256 timestamp, uint256 totalVotes);
    event ElectionReset(uint256 timestamp);
    event VoterRegistered(address indexed wallet, string email, uint256 timestamp);

    // ============================================================
    //                         MODIFIERS
    // ============================================================

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }

    modifier votingIsActive() {
        require(votingActive, "Voting is not currently active");
        _;
    }

    // ============================================================
    //                        CONSTRUCTOR
    // ============================================================

    constructor() {
        admin = msg.sender;
        electionName = "Blockchain Decentralized Election 2024";
        electionDescription = "A transparent, immutable, and verifiable election powered by blockchain technology";
        votingActive = true;
        votingStartTime = block.timestamp;

        // Initialize with default candidates for demonstration
        _addCandidate("Alice Johnson", "Progressive Democratic Party", "candidate_1");
        _addCandidate("Bob Martinez", "Conservative Alliance", "candidate_2");
        _addCandidate("Carol Chen", "Independent Citizens", "candidate_3");
        _addCandidate("David Okafor", "Green Future Party", "candidate_4");

        emit VotingStarted(block.timestamp, electionName);
    }

    // ============================================================
    //                    INTERNAL FUNCTIONS
    // ============================================================

    function _addCandidate(
        string memory _name,
        string memory _party,
        string memory _imageHash
    ) internal {
        candidateCount++;
        candidates[candidateCount] = Candidate({
            id: candidateCount,
            name: _name,
            party: _party,
            imageHash: _imageHash,
            voteCount: 0,
            addedAt: block.timestamp,
            isActive: true
        });
        emit CandidateAdded(candidateCount, _name, _party, block.timestamp);
    }

    // ============================================================
    //                     PUBLIC FUNCTIONS
    // ============================================================

    /**
     * @dev Add a new candidate to the election
     * @param _name Candidate's full name
     * @param _party Political party affiliation
     * @param _imageHash IPFS hash or identifier for candidate image
     */
    function addCandidate(
        string memory _name,
        string memory _party,
        string memory _imageHash
    ) public onlyAdmin {
        _addCandidate(_name, _party, _imageHash);
    }

    /**
     * @dev Edit an existing candidate's details
     * @param _candidateId The ID of the candidate to edit
     * @param _name New name for the candidate
     * @param _party New party for the candidate
     * @param _imageHash New image hash for the candidate
     */
    function editCandidate(
        uint256 _candidateId,
        string memory _name,
        string memory _party,
        string memory _imageHash
    ) public onlyAdmin {
        require(_candidateId > 0 && _candidateId <= candidateCount, "Invalid candidate ID");
        require(candidates[_candidateId].isActive, "Candidate is not active");

        candidates[_candidateId].name = _name;
        candidates[_candidateId].party = _party;
        candidates[_candidateId].imageHash = _imageHash;

        emit CandidateEdited(_candidateId, _name, _party, block.timestamp);
    }

    /**
     * @dev Remove (deactivate) a candidate from the election
     * @param _candidateId The ID of the candidate to remove
     */
    function removeCandidate(uint256 _candidateId) public onlyAdmin {
        require(_candidateId > 0 && _candidateId <= candidateCount, "Invalid candidate ID");
        require(candidates[_candidateId].isActive, "Candidate is already inactive");
        require(candidates[_candidateId].voteCount == 0, "Cannot remove candidate with votes");

        candidates[_candidateId].isActive = false;

        emit CandidateRemoved(_candidateId, candidates[_candidateId].name, block.timestamp);
    }

    /**
     * @dev Cast a vote for a candidate
     * @param _candidateId The ID of the candidate to vote for
     */
    function vote(uint256 _candidateId) public votingIsActive {
        require(!hasUserVoted(msg.sender), "You have already cast your vote. Each address can only vote once.");
        require(_candidateId > 0 && _candidateId <= candidateCount, "Invalid candidate ID");
        require(candidates[_candidateId].isActive, "Candidate is not active");

        // Record the vote
        lastVotedElectionId[msg.sender] = currentElectionId;
        voterChoice[msg.sender] = _candidateId;
        candidates[_candidateId].voteCount++;
        totalVotes++;

        // Store vote record for audit trail
        voteHistory.push(VoteRecord({
            voter: msg.sender,
            candidateId: _candidateId,
            timestamp: block.timestamp,
            blockNumber: block.number
        }));

        emit VoteCast(
            msg.sender,
            _candidateId,
            candidates[_candidateId].name,
            block.timestamp,
            block.number,
            candidates[_candidateId].voteCount
        );
    }

    /**
     * @dev Register a user's email to their wallet address
     * @param _email The user's Gmail or email address
     */
    function registerVoter(string memory _email) public {
        require(!registeredVoters[msg.sender].isRegistered, "Wallet already registered");
        
        registeredVoters[msg.sender] = RegisteredVoter({
            wallet: msg.sender,
            email: _email,
            registeredAt: block.timestamp,
            isRegistered: true
        });
        
        registeredVotersList.push(msg.sender);
        
        emit VoterRegistered(msg.sender, _email, block.timestamp);
    }

    // ============================================================
    //                      VIEW FUNCTIONS
    // ============================================================

    /**
     * @dev Get full details of a specific candidate
     */
    function getCandidate(uint256 _id) public view returns (
        uint256 id,
        string memory name,
        string memory party,
        string memory imageHash,
        uint256 voteCount,
        uint256 addedAt,
        bool isActive
    ) {
        require(_id > 0 && _id <= candidateCount, "Invalid candidate ID");
        Candidate memory c = candidates[_id];
        return (c.id, c.name, c.party, c.imageHash, c.voteCount, c.addedAt, c.isActive);
    }

    /**
     * @dev Get all active candidates in a single call
     */
    function getAllCandidates() public view returns (Candidate[] memory) {
        // Count active candidates
        uint256 activeCount = 0;
        for (uint256 i = 1; i <= candidateCount; i++) {
            if (candidates[i].isActive) {
                activeCount++;
            }
        }

        Candidate[] memory activeCandidates = new Candidate[](activeCount);
        uint256 idx = 0;
        for (uint256 i = 1; i <= candidateCount; i++) {
            if (candidates[i].isActive) {
                activeCandidates[idx] = candidates[i];
                idx++;
            }
        }
        return activeCandidates;
    }

    /**
     * @dev Get all candidates including inactive ones (for admin)
     */
    function getAllCandidatesAdmin() public view returns (Candidate[] memory) {
        Candidate[] memory allCandidates = new Candidate[](candidateCount);
        for (uint256 i = 1; i <= candidateCount; i++) {
            allCandidates[i - 1] = candidates[i];
        }
        return allCandidates;
    }

    /**
     * @dev Get the total number of votes cast
     */
    function getTotalVotes() public view returns (uint256) {
        return totalVotes;
    }

    /**
     * @dev Check if a specific address has already voted
     */
    function hasUserVoted(address _voter) public view returns (bool) {
        return lastVotedElectionId[_voter] == currentElectionId;
    }

    /**
     * @dev Get the candidate ID that a voter chose
     */
    function getVoterChoice(address _voter) public view returns (uint256) {
        require(hasUserVoted(_voter), "This address has not voted yet");
        return voterChoice[_voter];
    }

    /**
     * @dev Get vote history length for pagination
     */
    function getVoteHistoryLength() public view returns (uint256) {
        return voteHistory.length;
    }

    /**
     * @dev Get a specific vote record from history
     */
    function getVoteRecord(uint256 _index) public view returns (
        address voter,
        uint256 candidateId,
        uint256 timestamp,
        uint256 blockNumber
    ) {
        require(_index < voteHistory.length, "Invalid vote record index");
        VoteRecord memory record = voteHistory[_index];
        return (record.voter, record.candidateId, record.timestamp, record.blockNumber);
    }

    /**
     * @dev Get election info
     */
    function getElectionInfo() public view returns (
        string memory name,
        string memory description,
        bool isActive,
        uint256 startTime,
        uint256 numCandidates,
        uint256 numVotes
    ) {
        return (
            electionName,
            electionDescription,
            votingActive,
            votingStartTime,
            candidateCount,
            totalVotes
        );
    }

    /**
     * @dev Get the admin address
     */
    function getAdmin() public view returns (address) {
        return admin;
    }

    /**
     * @dev Get all registered voters (for admin dashboard)
     */
    function getAllRegisteredVoters() public view returns (RegisteredVoter[] memory) {
        RegisteredVoter[] memory allVoters = new RegisteredVoter[](registeredVotersList.length);
        for (uint256 i = 0; i < registeredVotersList.length; i++) {
            allVoters[i] = registeredVoters[registeredVotersList[i]];
        }
        return allVoters;
    }

    // ============================================================
    //                     ADMIN FUNCTIONS
    // ============================================================

    /**
     * @dev Toggle voting on or off
     */
    function toggleVoting() public onlyAdmin {
        votingActive = !votingActive;
        if (votingActive) {
            votingStartTime = block.timestamp;
            emit VotingStarted(block.timestamp, electionName);
        } else {
            votingEndTime = block.timestamp;
            emit VotingStopped(block.timestamp, totalVotes);
        }
    }

    /**
     * @dev Update election name and description
     */
    function updateElectionInfo(
        string memory _name,
        string memory _description
    ) public onlyAdmin {
        electionName = _name;
        electionDescription = _description;
    }

    /**
     * @dev Transfer admin rights
     */
    function transferAdmin(address _newAdmin) public onlyAdmin {
        require(_newAdmin != address(0), "Invalid address");
        admin = _newAdmin;
    }

    /**
     * @dev Reset the entire election (clear candidates, votes, history)
     * @param _newName New election name
     * @param _newDescription New election description
     */
    function resetElection(string memory _newName, string memory _newDescription) public onlyAdmin {
        electionName = _newName;
        electionDescription = _newDescription;
        votingActive = true;
        votingStartTime = block.timestamp;
        votingEndTime = 0;
        
        currentElectionId++;
        candidateCount = 0;
        totalVotes = 0;
        delete voteHistory;

        emit ElectionReset(block.timestamp);
        emit VotingStarted(block.timestamp, electionName);
    }
}
