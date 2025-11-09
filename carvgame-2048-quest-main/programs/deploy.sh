#!/bin/bash

# Deploy script for 2048 Leaderboard Anchor Program to CARV Testnet

echo "🚀 Deploying 2048 Leaderboard to CARV Testnet..."

# Build the program
echo "📦 Building program..."
anchor build

# Deploy to CARV testnet
echo "🌐 Deploying to CARV RPC: https://rpc.testnet.carv.io/rpc"
anchor deploy --provider.cluster custom --provider.wallet ~/.config/solana/id.json --url https://rpc.testnet.carv.io/rpc

# Get the program ID
PROGRAM_ID=$(solana-keygen pubkey target/deploy/leaderboard-keypair.json)

echo "✅ Deployment complete!"
echo "📝 Program ID: $PROGRAM_ID"
echo ""
echo "Next steps:"
echo "1. Update PROGRAM_ID in src/components/Leaderboard.tsx"
echo "2. Update PROGRAM_ID in src/components/GameBoard.tsx"
echo "3. Update declare_id! in programs/2048_leaderboard.rs"
echo "4. Redeploy with: anchor deploy --provider.cluster custom --url https://rpc.testnet.carv.io/rpc"
