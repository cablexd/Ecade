import hardhat from "hardhat";
const { ethers } = hardhat;
import fs from 'fs'

async function main() {
    const [deployer] = await ethers.getSigners();

    console.log("Deploying contracts with the account:", deployer.address);
    console.log("Account balance:", (await deployer.provider.getBalance(deployer.address)).toString());

    // Deploy EcaEscrow
    const EcaEscrow = await ethers.getContractFactory("EcaEscrow");

    const ecaEscrow = await EcaEscrow.deploy();

    await ecaEscrow.waitForDeployment();

    const escrowAddress = await ecaEscrow.getAddress();
    console.log("EcaEscrow deployed to:", escrowAddress);

    // Save deployment info
    fs.writeFileSync(
        "eca-escrow-deployment.json",
        JSON.stringify({
            deployer: deployer.address,
            ecaEscrow: escrowAddress,
            network: "BlockDAG Testnet",
            deploymentTime: new Date().toISOString()
        }, null, 2)
    );

    console.log("Deployment info saved to eca-escrow-deployment.json");
}

main()
    .then(() => process.exit(0))
    .catch((err) => {
        console.error(err);
        process.exit(1);
    });
