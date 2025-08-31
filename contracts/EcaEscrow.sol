// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

interface IERC20 {
    function transferFrom(
        address from,
        address to,
        uint256 amount
    ) external returns (bool);
    function transfer(address to, uint256 amount) external returns (bool);
}

contract EcaEscrow {
    IERC20 public bdagToken;

    struct Job {
        address user;
        address eca;
        uint256 amount;
        bool completed;
        bool exists;
    }

    uint256 public jobCount = 0;
    mapping(uint256 => Job) public jobs;

    constructor(address _bdagToken) {
        bdagToken = IERC20(_bdagToken);
    }

    // User hires an Eca and deposits BDAG into escrow
    function hireEca(address _eca, uint256 _amount) external returns (uint256) {
        require(_eca != address(0), "Invalid Eca address");
        require(_amount > 0, "Amount must be > 0");

        // transfer BDAG from user to contract
        require(
            bdagToken.transferFrom(msg.sender, address(this), _amount),
            "Transfer failed"
        );

        jobCount++;
        jobs[jobCount] = Job({
            user: msg.sender,
            eca: _eca,
            amount: _amount,
            completed: false,
            exists: true
        });

        return jobCount;
    }

    // Eca marks job as completed
    function completeJob(uint256 jobId) external {
        Job storage job = jobs[jobId];
        require(job.exists, "Job does not exist");
        require(msg.sender == job.eca, "Only assigned Eca can complete");
        require(!job.completed, "Job already completed");

        job.completed = true;
        // send BDAG to Eca
        require(bdagToken.transfer(job.eca, job.amount), "Transfer failed");
    }

    // User cancels/refunds job if not completed
    function refundJob(uint256 jobId) external {
        Job storage job = jobs[jobId];
        require(job.exists, "Job does not exist");
        require(msg.sender == job.user, "Only user can refund");
        require(!job.completed, "Job already completed");

        job.completed = true; // mark as done to prevent double refund
        require(bdagToken.transfer(job.user, job.amount), "Refund failed");
    }
}
