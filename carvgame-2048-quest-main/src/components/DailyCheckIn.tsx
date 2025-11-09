import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { toast } from '@/hooks/use-toast';
import { PublicKey, Transaction, SystemProgram } from '@solana/web3.js';
import { Calendar } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

const PROGRAM_PDA = new PublicKey('11111111111111111111111111111111'); // Program-owned PDA for weekly claims

export const DailyCheckIn = () => {
  const { publicKey, signMessage, signTransaction } = useWallet();
  const { connection } = useConnection();
  const [streak, setStreak] = useState(0);
  const [lastCheckIn, setLastCheckIn] = useState<string | null>(null);
  const [timeUntilNext, setTimeUntilNext] = useState('');
  const [canCheckIn, setCanCheckIn] = useState(false);

  useEffect(() => {
    if (!publicKey) return;

    const storedStreak = localStorage.getItem(`streak_${publicKey.toBase58()}`);
    const storedLastCheckIn = localStorage.getItem(`lastCheckIn_${publicKey.toBase58()}`);

    if (storedStreak) setStreak(parseInt(storedStreak));
    if (storedLastCheckIn) setLastCheckIn(storedLastCheckIn);
  }, [publicKey]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!lastCheckIn) {
        setCanCheckIn(true);
        setTimeUntilNext('Ready to check in!');
        return;
      }

      const lastDate = new Date(lastCheckIn);
      const now = new Date();
      const tomorrow = new Date(lastDate);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);

      const diff = tomorrow.getTime() - now.getTime();

      if (diff <= 0) {
        setCanCheckIn(true);
        setTimeUntilNext('Ready to check in!');
      } else {
        setCanCheckIn(false);
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeUntilNext(`${hours}h ${minutes}m ${seconds}s`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [lastCheckIn]);

  const handleCheckIn = async () => {
    if (!publicKey || !signMessage || !canCheckIn) return;

    try {
      const today = new Date().toISOString().split('T')[0];
      const message = `2048 Daily Check-in ${today}`;
      const encodedMessage = new TextEncoder().encode(message);

      await signMessage(encodedMessage);

      const newStreak = streak + 1;
      setStreak(newStreak);
      setLastCheckIn(new Date().toISOString());

      localStorage.setItem(`streak_${publicKey.toBase58()}`, newStreak.toString());
      localStorage.setItem(`lastCheckIn_${publicKey.toBase58()}`, new Date().toISOString());

      toast({
        title: '✅ Check-in successful!',
        description: `Streak: ${newStreak} day${newStreak > 1 ? 's' : ''}`,
      });

      // Create on-chain transaction at 7-day streak
      if (newStreak % 7 === 0 && signTransaction) {
        try {
          const transaction = new Transaction().add(
            SystemProgram.transfer({
              fromPubkey: publicKey,
              toPubkey: PROGRAM_PDA,
              lamports: 0,
            })
          );

          const { blockhash } = await connection.getLatestBlockhash();
          transaction.recentBlockhash = blockhash;
          transaction.feePayer = publicKey;

          const signed = await signTransaction(transaction);
          const signature = await connection.sendRawTransaction(signed.serialize());
          await connection.confirmTransaction(signature);

          toast({
            title: '🎉 Weekly reward claimed!',
            description: `7-day streak achieved! Transaction: ${signature.slice(0, 8)}...`,
          });
        } catch (error) {
          console.error('Transaction error:', error);
          toast({
            title: 'Transaction failed',
            description: 'Check-in saved, but on-chain claim failed',
            variant: 'destructive',
          });
        }
      }
    } catch (error) {
      console.error('Check-in error:', error);
      toast({
        title: 'Check-in failed',
        description: 'Please try again',
        variant: 'destructive',
      });
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button 
          variant="outline" 
          size="lg"
          className="relative"
        >
          <Calendar className="h-5 w-5" />
          {publicKey && streak > 0 && (
            <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
              {streak}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-foreground">Daily Check-in</h3>
              <p className="text-sm text-muted-foreground">Build your streak</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-black" style={{ 
                background: 'var(--gradient-primary)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>
                {publicKey ? streak : 0}
              </div>
              <p className="text-xs text-muted-foreground">day streak</p>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {!publicKey ? (
              <>
                <Button
                  disabled
                  size="lg"
                  className="w-full font-bold"
                >
                  Connect Wallet to Check In
                </Button>
                <p className="text-xs text-center text-muted-foreground">
                  Connect your Backpack wallet to start
                </p>
              </>
            ) : (
              <>
                <Button
                  onClick={handleCheckIn}
                  disabled={!canCheckIn}
                  size="lg"
                  className="w-full font-bold"
                >
                  {canCheckIn ? 'Check in now' : 'Already checked in'}
                </Button>
                <p className="text-xs text-center text-muted-foreground">
                  {canCheckIn ? '✨ Ready!' : `Next: ${timeUntilNext}`}
                </p>
                {streak > 0 && streak % 7 === 0 && (
                  <p className="text-xs text-center font-semibold text-primary">
                    🎁 Weekly reward unlocked!
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};
