import { WalletProvider } from '@/components/WalletProvider';
import { WalletButton } from '@/components/WalletButton';
import { GameBoard } from '@/components/GameBoard';
import { DailyCheckIn } from '@/components/DailyCheckIn';
import { Leaderboard } from '@/components/Leaderboard';
import { HowToPlay } from '@/components/HowToPlay';

const Index = () => {
  return (
    <WalletProvider>
      <div 
        className="min-h-screen flex flex-col py-8 px-4"
        style={{ background: 'var(--gradient-board)' }}
      >
        <header className="flex items-center justify-between max-w-[1200px] w-full mx-auto mb-8">
          <div className="flex items-center gap-4">
            <h1 
              className="text-5xl font-black"
              style={{
                background: 'var(--gradient-primary)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              2048
            </h1>
            <div className="text-xs text-muted-foreground bg-card px-3 py-1 rounded-full font-semibold">
              Solana Testnet
            </div>
            <HowToPlay />
          </div>
          <div className="flex items-center gap-2">
            <DailyCheckIn />
            <WalletButton />
          </div>
        </header>

        <main className="flex-1 flex items-start justify-center gap-8 max-w-[1400px] w-full mx-auto">
          <GameBoard />
          <div className="hidden lg:block w-80">
            <Leaderboard />
          </div>
        </main>

        <div className="lg:hidden max-w-[500px] w-full mx-auto mb-8">
          <Leaderboard />
        </div>

        <footer className="text-center text-xs text-muted-foreground mt-8">
          <p>Powered by Backpack Wallet • CARV RPC Testnet</p>
        </footer>
      </div>
    </WalletProvider>
  );
};

export default Index;
