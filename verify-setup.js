const fs = require('fs');
const path = require('path');

console.log('\n🔍 Concert Crowdfunding DApp - Setup Verification\n');
console.log('='.repeat(60));

let allGood = true;

// Check Node.js version
console.log('\n📦 Checking Node.js...');
const nodeVersion = process.version;
console.log(`   Node.js version: ${nodeVersion}`);
if (parseInt(nodeVersion.slice(1).split('.')[0]) < 16) {
    console.log('   ❌ Node.js version should be 16 or higher');
    allGood = false;
} else {
    console.log('   ✅ Node.js version OK');
}

// Check if node_modules exists
console.log('\n📚 Checking dependencies...');
if (fs.existsSync('./node_modules')) {
    console.log('   ✅ node_modules folder exists');
} else {
    console.log('   ❌ node_modules not found. Run: npm install');
    allGood = false;
}

// Check if .env file exists
console.log('\n🔐 Checking environment configuration...');
if (fs.existsSync('./.env')) {
    console.log('   ✅ .env file exists');
    
    // Read .env and check for required variables
    const envContent = fs.readFileSync('./.env', 'utf8');
    
    if (envContent.includes('SEPOLIA_RPC_URL=') && !envContent.includes('YOUR_ALCHEMY_KEY')) {
        console.log('   ✅ SEPOLIA_RPC_URL is configured');
    } else {
        console.log('   ⚠️  SEPOLIA_RPC_URL needs to be updated');
        allGood = false;
    }
    
    if (envContent.includes('PRIVATE_KEY=') && !envContent.includes('your_private_key_here')) {
        console.log('   ✅ PRIVATE_KEY is configured');
    } else {
        console.log('   ⚠️  PRIVATE_KEY needs to be updated');
        allGood = false;
    }
} else {
    console.log('   ❌ .env file not found. Copy .env.example to .env');
    allGood = false;
}

// Check contracts
console.log('\n📜 Checking smart contracts...');
const contracts = [
    './contracts/MusicFestivalToken.sol',
    './contracts/ConcertCrowdfunding.sol'
];

contracts.forEach(contract => {
    if (fs.existsSync(contract)) {
        console.log(`   ✅ ${path.basename(contract)} exists`);
    } else {
        console.log(`   ❌ ${path.basename(contract)} not found`);
        allGood = false;
    }
});

// Check if contracts are compiled
console.log('\n🔨 Checking compilation...');
if (fs.existsSync('./artifacts/contracts')) {
    console.log('   ✅ Contracts appear to be compiled');
    console.log('   💡 If you made changes, run: npx hardhat compile');
} else {
    console.log('   ⚠️  Contracts not compiled yet');
    console.log('   📝 Run: npx hardhat compile');
}

// Check frontend files
console.log('\n🌐 Checking frontend files...');
const frontendFiles = [
    './frontend/index.html',
    './frontend/css/style.css',
    './frontend/js/config.js',
    './frontend/js/app.js'
];

frontendFiles.forEach(file => {
    if (fs.existsSync(file)) {
        console.log(`   ✅ ${path.basename(file)} exists`);
    } else {
        console.log(`   ❌ ${path.basename(file)} not found`);
        allGood = false;
    }
});

// Check if deployment addresses are configured
console.log('\n🚀 Checking deployment...');
if (fs.existsSync('./deployment-addresses.json')) {
    console.log('   ✅ Deployment addresses file exists');
    
    const deploymentInfo = JSON.parse(fs.readFileSync('./deployment-addresses.json', 'utf8'));
    console.log(`   📍 Network: ${deploymentInfo.network}`);
    console.log(`   📍 Token: ${deploymentInfo.contracts.MusicFestivalToken}`);
    console.log(`   📍 Crowdfunding: ${deploymentInfo.contracts.ConcertCrowdfunding}`);
} else {
    console.log('   ⚠️  Not deployed yet');
    console.log('   📝 Run: npx hardhat run scripts/deploy.js --network sepolia');
}

// Check config.js
console.log('\n⚙️  Checking frontend configuration...');
const configPath = './frontend/js/config.js';
if (fs.existsSync(configPath)) {
    const configContent = fs.readFileSync(configPath, 'utf8');
    
    if (configContent.includes("'0x0000000000000000000000000000000000000000'")) {
        console.log('   ⚠️  Contract addresses not updated in config.js');
        console.log('   📝 Update CROWDFUNDING_ADDRESS and TOKEN_ADDRESS after deployment');
    } else {
        console.log('   ✅ Contract addresses appear to be configured');
    }
}

// Final summary
console.log('\n' + '='.repeat(60));
if (allGood) {
    console.log('✅ ALL CHECKS PASSED!');
    console.log('\n📋 Next Steps:');
    console.log('   1. Make sure you have test ETH in your wallet');
    console.log('   2. Run: npx hardhat run scripts/deploy.js --network sepolia');
    console.log('   3. Update frontend/js/config.js with deployed addresses');
    console.log('   4. Start frontend: cd frontend && python3 -m http.server 8000');
    console.log('   5. Open browser: http://localhost:8000');
} else {
    console.log('⚠️  SOME CHECKS FAILED');
    console.log('\n📋 Please fix the issues above and run this script again.');
    console.log('\n💡 Common fixes:');
    console.log('   • Run: npm install');
    console.log('   • Copy .env.example to .env and configure it');
    console.log('   • Run: npx hardhat compile');
}

console.log('\n' + '='.repeat(60));
console.log('📚 For detailed instructions, see:');
console.log('   • README.md - Complete documentation');
console.log('   • SETUP_GUIDE.md - Step-by-step setup guide');
console.log('   • PROJECT_DOCUMENTATION.md - Academic documentation');
console.log('\n');
