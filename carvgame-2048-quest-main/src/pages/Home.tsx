import { WalletProvider } from '@/components/WalletProvider';
import { WalletButton } from '@/components/WalletButton';
import { DailyCheckIn } from '@/components/DailyCheckIn';
import { HowToPlay } from '@/components/HowToPlay';
import { Leaderboard } from '@/components/Leaderboard';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Play, BookOpen, Trophy, HelpCircle } from 'lucide-react';
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const Home = () => {
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  return (
    <WalletProvider>
      <div 
        className="min-h-screen flex flex-col py-8 px-4 relative overflow-hidden"
        style={{ background: 'var(--gradient-board)' }}
      >
        {/* Decorative stars */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[10%] left-[15%] text-white text-2xl animate-pulse">★</div>
          <div className="absolute top-[25%] right-[20%] text-white text-xl opacity-80">★</div>
          <div className="absolute top-[15%] right-[40%] text-white text-sm opacity-60">✦</div>
          <div className="absolute top-[8%] left-[45%] text-white text-xs opacity-50">✦</div>
          <div className="absolute bottom-[20%] left-[25%] text-white text-lg opacity-70 animate-pulse" style={{ animationDelay: '0.5s' }}>★</div>
          <div className="absolute bottom-[35%] right-[15%] text-white text-sm opacity-60">✦</div>
        </div>

        <header className="flex items-center justify-between max-w-[1200px] w-full mx-auto mb-8 relative z-10">
          <div className="flex items-center gap-4">
            <h1 
              className="text-7xl font-playful text-white drop-shadow-lg"
            >
              2048
            </h1>
            <div className="text-xs text-white/90 bg-white/20 backdrop-blur px-3 py-1 rounded-full font-semibold">
              Solana Testnet
            </div>
          </div>
          <div className="flex items-center gap-2">
            <DailyCheckIn />
            <WalletButton />
          </div>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center gap-8 max-w-[600px] w-full mx-auto relative z-10">
          <div className="text-center space-y-4">
            <h2 className="text-4xl font-bold text-white drop-shadow-lg">Welcome to 2048</h2>
            <p className="text-white/90 text-lg drop-shadow">
              Join tiles to reach 2048 and climb the leaderboard!
            </p>
          </div>

          <div className="flex flex-col gap-4 w-full max-w-sm">
            <Button
              asChild
              size="lg"
              className="w-full text-xl py-8 font-bold bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg hover:shadow-xl transition-all"
            >
              <Link to="/game">
                <Play className="mr-2 h-6 w-6" />
                Play
              </Link>
            </Button>

            <Button
              variant="outline"
              size="lg"
              className="w-full text-lg py-6 bg-secondary/20 border-secondary/50 text-foreground hover:bg-secondary/30 backdrop-blur"
              onClick={() => setShowHowToPlay(true)}
            >
              <BookOpen className="mr-2 h-5 w-5" />
              How to Play
            </Button>

            <Button
              variant="outline"
              size="lg"
              className="w-full text-lg py-6 bg-secondary/20 border-secondary/50 text-foreground hover:bg-secondary/30 backdrop-blur"
              onClick={() => setShowLeaderboard(true)}
            >
              <Trophy className="mr-2 h-5 w-5" />
              Leaderboard
            </Button>
          </div>
        </main>

        <footer className="text-center text-xs text-white/70 mt-8 relative z-10">
          <p>Powered by Backpack Wallet • CARV RPC Testnet</p>
        </footer>

        <Dialog open={showHowToPlay} onOpenChange={setShowHowToPlay}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>How to Play</DialogTitle>
            </DialogHeader>
            <HowToPlay />
          </DialogContent>
        </Dialog>

        <Dialog open={showLeaderboard} onOpenChange={setShowLeaderboard}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Leaderboard</DialogTitle>
            </DialogHeader>
            <Leaderboard />
          </DialogContent>
        </Dialog>
      </div>
    </WalletProvider>
  );
};

export default Home;
