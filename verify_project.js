const http = require('http');
const { exec } = require('child_process');

function checkPort(port) {
    return new Promise((resolve, reject) => {
        const req = http.get(`http://localhost:${port}`, (res) => {
            resolve(true);
        }).on('error', (err) => {
            resolve(false);
        });
        req.end();
    });
}

async function verify() {
    console.log("Verifying project requirements...");

    // 1. Check Hardhat Node
    const nodeUp = await checkPort(8545);
    console.log(`Hardhat Node (Port 8545): ${nodeUp ? 'UP' : 'DOWN'}`);

    // 2. Check Frontend
    const frontendUp = await checkPort(3000);
    console.log(`Frontend (Port 3000): ${frontendUp ? 'UP' : 'DOWN'}`);

    if (nodeUp && frontendUp) {
        console.log("\nALL SYSTEMS GO! Project is running correctly.");
    } else {
        console.log("\nSome services are down. Please check docker-compose logs.");
    }
}

verify();
