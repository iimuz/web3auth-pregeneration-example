#!/usr/bin/env node

/**
 * Web3Auth Pre-generation API Lookup Script
 *
 * Usage: node lookup.js <email_or_user_id>
 *
 * This script calls the Web3Auth Lookup API to retrieve a pre-generated
 * wallet address for a given user identifier.
 */

// Get configuration from environment variables
const CLIENT_ID = process.env.WEB3AUTH_CLIENT_ID;
const VERIFIER_NAME = process.env.WEB3AUTH_VERIFIER_NAME;
const NETWORK = process.env.WEB3AUTH_NETWORK || 'sapphire_devnet';

// Get user identifier from command line arguments
const verifierId = process.argv[2];

if (!verifierId) {
  console.error('Error: Please provide a user identifier (email or user ID)');
  console.log('Usage: node lookup.js <email_or_user_id>');
  process.exit(1);
}

if (!CLIENT_ID || !VERIFIER_NAME) {
  console.error('Error: Missing required environment variables');
  console.log(
    'Please set WEB3AUTH_CLIENT_ID and WEB3AUTH_VERIFIER_NAME in .env file',
  );
  process.exit(1);
}

async function lookupWalletAddress() {
  try {
    // Construct the Lookup API URL
    const url = new URL('https://lookup.web3auth.io/lookup');
    url.searchParams.append('verifier', VERIFIER_NAME);
    url.searchParams.append('verifierId', verifierId);
    url.searchParams.append('web3AuthNetwork', NETWORK);
    url.searchParams.append('clientId', CLIENT_ID);

    console.log('Fetching wallet address...');
    console.log(`Verifier: ${VERIFIER_NAME}`);
    console.log(`Verifier ID: ${verifierId}`);
    console.log(`Network: ${NETWORK}`);
    console.log();

    // Make the API request
    const response = await fetch(url.toString());

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    // Display the results
    console.log('✅ Wallet address retrieved successfully!');
    console.log();
    console.log('Results:');
    console.log(JSON.stringify(data, null, 2));
    console.log();

    // Extract and display the EOA wallet address if available
    if (data.evmAddress) {
      console.log(`📍 EOA Wallet Address: ${data.evmAddress}`);
    }
  } catch (error) {
    console.error('❌ Error fetching wallet address:', error.message);
    process.exit(1);
  }
}

// Execute the lookup
lookupWalletAddress();
