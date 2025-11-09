import { useEffect, useState, useCallback } from 'react';
import { Tile as TileType, initializeGame, move, addRandomTile, canMove, hasWon } from '@/lib/gameLogic';
import { Tile } from './Tile';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import confetti from 'canvas-confetti';
import { supabase } from '@/integrations/supabase/client';
import { Program, AnchorProvider, web3, BN, setProvider } from '@coral-xyz/anchor';
import idl from '@/idl/leaderboard.json';
import { Buffer } from 'buffer';

const PROGRAM_ID = new web3.PublicKey('DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263');

export const GameBoard = () => {
  const [grid, setGrid] = useState<(TileType | null)[][]>(initializeGame());
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('2048-highscore');
    return saved ? parseInt(saved) : 0;
  });
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [submittingScore, setSubmittingScore] = useState(false);
  const { toast } = useToast();
  const wallet = useWallet();
  const { connection } = useConnection();
  const { publicKey } = wallet;

  const handleMove = useCallback((direction: 'up' | 'down' | 'left' | 'right') => {
    if (gameOver) return;

    const { grid: newGrid, moved, score: moveScore } = move(grid, direction);
    
    if (moved) {
      const gridWithNewTile = addRandomTile(newGrid);
      setGrid(gridWithNewTile);
      
      const newScore = score + moveScore;
      setScore(newScore);
      
      if (newScore > highScore) {
        setHighScore(newScore);
        localStorage.setItem('2048-highscore', newScore.toString());
      }

      if (hasWon(gridWithNewTile) && !won) {
        setWon(true);
        // Confetti animation for 2048
        confetti({
          particleCount: 200,
          spread: 100,
          origin: { y: 0.6 },
          colors: ['#00f2ff', '#0099ff', '#00ccff'],
        });
        toast({
          title: "🎉 You Win!",
          description: "You reached 2048!",
        });
      }

      if (!canMove(gridWithNewTile)) {
        setGameOver(true);
        // Auto-submit score if higher than on-chain
        submitScoreToChain(newScore);
        toast({
          title: "Game Over",
          description: `Final Score: ${newScore}`,
          variant: "destructive",
        });
      }
    }
  }, [grid, score, gameOver, highScore, won, toast]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
      e.preventDefault();
      handleMove('up');
    } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      e.preventDefault();
      handleMove('down');
    } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      handleMove('left');
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      handleMove('right');
    }
  }, [handleMove]);

  const handleTouchStart = useCallback((e: TouchEvent) => {
    const touch = e.touches[0];
    (window as any).touchStartX = touch.clientX;
    (window as any).touchStartY = touch.clientY;
  }, []);

  const handleTouchEnd = useCallback((e: TouchEvent) => {
    if (!(window as any).touchStartX || !(window as any).touchStartY) return;

    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - (window as any).touchStartX;
    const deltaY = touch.clientY - (window as any).touchStartY;
    const threshold = 50;

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      if (Math.abs(deltaX) > threshold) {
        handleMove(deltaX > 0 ? 'right' : 'left');
      }
    } else {
      if (Math.abs(deltaY) > threshold) {
        handleMove(deltaY > 0 ? 'down' : 'up');
      }
    }

    (window as any).touchStartX = null;
    (window as any).touchStartY = null;
  }, [handleMove]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchend', handleTouchEnd);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handleKeyDown, handleTouchStart, handleTouchEnd]);

  const saveToSupabase = async (finalScore: number) => {
    if (!publicKey) return;
    
    try {
      const walletAddress = publicKey.toBase58();
      
      // Check existing score first
      const { data: existingScore } = await supabase
        .from('leaderboard_scores')
        .select('score')
        .eq('wallet_address', walletAddress)
        .maybeSingle();
      
      // Only save if new score is higher or no score exists
      if (!existingScore || finalScore > existingScore.score) {
        await supabase
          .from('leaderboard_scores')
          .upsert({
            wallet_address: walletAddress,
            score: finalScore,
            player_name: `${walletAddress.slice(0, 4)}...${walletAddress.slice(-4)}`,
          }, {
            onConflict: 'wallet_address'
          });
        console.log('💾 Best score saved to Supabase:', finalScore);
      } else {
        console.log(`💾 Score ${finalScore} not higher than best score ${existingScore.score}`);
      }
    } catch (error) {
      console.error('Error saving to Supabase:', error);
    }
  };

  const submitScoreToChain = async (finalScore: number) => {
    // Always save to Supabase first
    await saveToSupabase(finalScore);

    if (!publicKey || !wallet) {
      console.log('ℹ️ Wallet not connected - score saved to Supabase only');
      return;
    }

    try {
      setSubmittingScore(true);
      const walletAddress = publicKey.toBase58();
      
      console.log(`🚀 Attempting to submit score ${finalScore} to CARV SVM blockchain...`);
      
      toast({
        title: "🚀 Submitting to Blockchain",
        description: `Attempting to save score ${finalScore} on CARV SVM...`,
      });

      // Execute transaction on CARV SVM network
      const provider = new AnchorProvider(
        connection,
        wallet as any,
        { commitment: 'confirmed' }
      );

      // Set the provider globally for Anchor to use the wallet
      setProvider(provider);
      
      // Correct syntax for Anchor 0.32+ - pass provider as second argument with connection
      const program = new Program(idl as any, provider);

      // Derive PDA for leaderboard entry
      const [leaderboardPDA] = web3.PublicKey.findProgramAddressSync(
        [Buffer.from('leaderboard'), publicKey.toBuffer()],
        new web3.PublicKey(idl.address)
      );

      console.log('📝 PDA Address:', leaderboardPDA.toBase58());
      console.log('👤 Player:', publicKey.toBase58());

      // Submit score transaction
      const tx = await program.methods
        .submitScore(new BN(finalScore))
        .accounts({
          leaderboardEntry: leaderboardPDA,
          player: publicKey,
          systemProgram: web3.SystemProgram.programId,
        })
        .rpc();

      console.log('✅ Blockchain transaction signature:', tx);
      console.log('🔗 Explorer:', `https://explorer.carv.io/tx/${tx}?cluster=testnet`);

      toast({
        title: "✅ Blockchain Success!",
        description: `Score ${finalScore} permanently recorded on CARV SVM!`,
      });
      
    } catch (error) {
      console.error('⚠️ Blockchain submission failed (score still saved to Supabase):', error);
      
      // More specific error messages
      let errorMsg = "Score saved to leaderboard";
      let errorTitle = "ℹ️ Blockchain Optional";
      
      if (error instanceof Error) {
        if (error.message.includes('Program') && error.message.includes('does not exist')) {
          errorMsg = "Anchor program not deployed yet. Score saved to Supabase leaderboard.";
          errorTitle = "ℹ️ Blockchain Pending";
        } else if (error.message.includes('ScoreNotHigher')) {
          errorMsg = "Score saved, but not higher than your on-chain record";
          errorTitle = "ℹ️ Score Not Higher";
        } else if (error.message.includes('insufficient funds')) {
          errorMsg = "Insufficient SOL for transaction. Score saved to Supabase.";
          errorTitle = "⚠️ Low Balance";
        } else {
          errorMsg = `${error.message.slice(0, 60)}... (Score still saved)`;
        }
      }
      
      toast({
        title: errorTitle,
        description: errorMsg,
      });
    } finally {
      setSubmittingScore(false);
    }
  };

  const resetGame = () => {
    setGrid(initializeGame());
    setScore(0);
    setGameOver(false);
    setWon(false);
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-center justify-between w-full max-w-[500px] px-4">
        <div className="flex gap-4">
          <div className="bg-board-bg rounded-lg px-6 py-3 min-w-[100px]">
            <div className="text-xs text-muted-foreground uppercase font-bold">Score</div>
            <div className="text-2xl font-bold text-foreground">{score}</div>
          </div>
          <div className="bg-board-bg rounded-lg px-6 py-3 min-w-[100px]">
            <div className="text-xs text-muted-foreground uppercase font-bold">Best</div>
            <div className="text-2xl font-bold text-foreground">{highScore}</div>
          </div>
        </div>
        <Button onClick={resetGame} variant="secondary" className="font-bold">
          New Game
        </Button>
      </div>

      <div 
        className="relative bg-board-bg rounded-2xl p-4 shadow-2xl"
        style={{ 
          width: 'min(500px, 90vw)', 
          height: 'min(500px, 90vw)',
          background: 'var(--gradient-board)'
        }}
      >
        <div className="grid grid-cols-4 gap-4 w-full h-full">
          {Array(16).fill(0).map((_, i) => (
            <div
              key={i}
              className="bg-tile-empty rounded-lg"
              style={{ aspectRatio: '1' }}
            />
          ))}
        </div>

        <div className="absolute inset-0 p-4">
          <div className="relative w-full h-full">
            {grid.flat().filter(Boolean).map((tile) => (
              <Tile key={tile!.id} tile={tile!} />
            ))}
          </div>
        </div>

        {gameOver && (
          <div className="absolute inset-0 bg-background/90 backdrop-blur-sm rounded-2xl flex items-center justify-center">
            <div className="text-center space-y-4">
              <div className="text-4xl font-bold text-foreground mb-2">Game Over!</div>
              <div className="text-xl text-muted-foreground mb-4">Score: {score}</div>
              
              {submittingScore && (
                <div className="text-sm text-primary animate-pulse mb-4">
                  ⏳ Submitting to CARV SVM...
                </div>
              )}
              
              <div className="flex flex-col gap-2">
                <Button onClick={resetGame} size="lg" className="font-bold">
                  Try Again
                </Button>
                
                {publicKey && !submittingScore && (
                  <Button 
                    onClick={() => submitScoreToChain(score)} 
                    variant="outline" 
                    size="lg"
                    className="font-bold"
                  >
                    🔄 Retry Blockchain Submit
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="text-center text-sm text-muted-foreground max-w-[500px]">
        <p className="mb-2">Use arrow keys or WASD to move tiles</p>
        <p>Swipe on mobile • Join tiles to get <span className="text-primary font-bold">2048</span>!</p>
      </div>
    </div>
  );
};
