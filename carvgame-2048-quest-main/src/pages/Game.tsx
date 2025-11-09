import { WalletProvider } from '@/components/WalletProvider';
import { WalletButton } from '@/components/WalletButton';
import { GameBoard } from '@/components/GameBoard';
import { DailyCheckIn } from '@/components/DailyCheckIn';
import { Leaderboard } from '@/components/Leaderboard';
import { HowToPlay } from '@/components/HowToPlay';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
const Game = () => {
  return <WalletProvider>
      <div className="min-h-screen flex flex-col py-8 px-4 relative overflow-hidden" style={{
      background: 'var(--gradient-board)'
    }}>
        {/* Decorative stars */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[10%] left-[15%] text-white text-2xl animate-pulse">★</div>
          <div className="absolute top-[25%] right-[20%] text-white text-xl opacity-80">★</div>
          <div className="absolute top-[15%] right-[40%] text-white text-sm opacity-60">✦</div>
          <div className="absolute top-[8%] left-[45%] text-white text-xs opacity-50">✦</div>
          <div className="absolute bottom-[20%] left-[25%] text-white text-lg opacity-70 animate-pulse" style={{
          animationDelay: '0.5s'
        }}>★</div>
          <div className="absolute bottom-[35%] right-[15%] text-white text-sm opacity-60">✦</div>
        </div>

        <header className="flex items-center justify-between max-w-[1200px] w-full mx-auto mb-8 relative z-10 px-[190px]">
          <div className="flex items-center gap-4">
            <Button asChild variant="ghost" size="icon" className="text-white hover:bg-white/10">
              <Link to="/">
                <Home className="h-5 w-5" />
              </Link>
            </Button>
            <h1 className="text-7xl font-playful text-white drop-shadow-lg">
              2048
            </h1>
            <div className="text-xs text-white/90 bg-white/20 backdrop-blur px-3 py-1 rounded-full font-semibold">CARV SVM Testnet</div>
            <HowToPlay />
          </div>
          <div className="flex items-center gap-2">
            <DailyCheckIn />
            <WalletButton />
          </div>
        </header>

        <main className="flex-1 flex items-start justify-center gap-8 max-w-[1400px] w-full mx-auto relative z-10">
          <GameBoard />
          <div className="hidden lg:block w-80">
            <Leaderboard />
          </div>
        </main>

        <div className="lg:hidden max-w-[500px] w-full mx-auto mb-8 relative z-10">
          <Leaderboard />
        </div>

        <footer className="text-center text-xs text-white/70 mt-8 relative z-10">
          <p>Powered by CARV SVM Testnet • RPC: https://rpc.testnet.carv.io/rpc</p>
        </footer>
      </div>
    </WalletProvider>;
};
export default Game;