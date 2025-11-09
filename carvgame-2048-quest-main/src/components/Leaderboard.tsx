import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { supabase } from '@/integrations/supabase/client';
import { useWallet } from '@solana/wallet-adapter-react';
interface LeaderboardData {
  rank: number;
  wallet: string;
  score: number;
  displayName: string;
}
export const Leaderboard = () => {
  const {
    publicKey
  } = useWallet();
  const [leaderboard, setLeaderboard] = useState<LeaderboardData[]>([]);
  const [userRank, setUserRank] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const fetchLeaderboard = async () => {
    try {
      // Fetch top 10
      const {
        data: topData,
        error: topError
      } = await supabase.from('leaderboard_scores').select('wallet_address, score, player_name').order('score', {
        ascending: false
      }).limit(10);
      if (topError) {
        console.error('Failed to fetch leaderboard:', topError);
        setLoading(false);
        return;
      }
      const topEntries: LeaderboardData[] = (topData || []).map((entry, index) => ({
        rank: index + 1,
        wallet: entry.wallet_address,
        score: entry.score,
        displayName: entry.player_name || `${entry.wallet_address.slice(0, 4)}...${entry.wallet_address.slice(-4)}`
      }));
      setLeaderboard(topEntries);

      // If user has a wallet, check their rank
      if (publicKey) {
        const userWallet = publicKey.toBase58();
        const isInTop10 = topEntries.some(entry => entry.wallet === userWallet);
        if (!isInTop10) {
          // Fetch all scores to calculate user's rank
          const {
            data: allScores,
            error: allError
          } = await supabase.from('leaderboard_scores').select('wallet_address, score, player_name').order('score', {
            ascending: false
          });
          if (!allError && allScores) {
            const userIndex = allScores.findIndex(entry => entry.wallet_address === userWallet);
            if (userIndex !== -1) {
              const userEntry = allScores[userIndex];
              setUserRank({
                rank: userIndex + 1,
                wallet: userEntry.wallet_address,
                score: userEntry.score,
                displayName: userEntry.player_name || `${userEntry.wallet_address.slice(0, 4)}...${userEntry.wallet_address.slice(-4)}`
              });
            } else {
              setUserRank(null);
            }
          }
        } else {
          setUserRank(null);
        }
      } else {
        setUserRank(null);
      }
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchLeaderboard();

    // Subscribe to realtime updates
    const channel = supabase.channel('leaderboard-changes').on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'leaderboard_scores'
    }, () => {
      fetchLeaderboard();
    }).subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [publicKey]);
  return <Card className="p-6 bg-card/50 backdrop-blur border-border/50 my-[100px]">
      <div className="flex flex-col gap-4">
        <div>
          <h3 className="text-lg font-bold text-foreground">Top 10 Leaderboard</h3>
          <p className="text-sm text-muted-foreground">Real-time updates</p>
        </div>

        <div className="max-h-[600px] overflow-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50">
                <TableHead className="text-foreground font-bold">Rank</TableHead>
                <TableHead className="text-foreground font-bold">Name</TableHead>
                <TableHead className="text-right text-foreground font-bold">Score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? <TableRow>
                  <TableCell colSpan={3} className="text-center text-muted-foreground">
                    Loading...
                  </TableCell>
                </TableRow> : leaderboard.length === 0 ? <TableRow>
                  <TableCell colSpan={3} className="text-center text-muted-foreground">
                    No scores yet. Be the first!
                  </TableCell>
                </TableRow> : leaderboard.map(entry => {
              const isCurrentUser = publicKey && entry.wallet === publicKey.toBase58();
              return <TableRow key={entry.wallet} className={`border-border/50 hover:bg-accent/10 transition-colors ${isCurrentUser ? 'bg-primary/10' : ''}`}>
                      <TableCell className="font-semibold">
                        {entry.rank <= 3 ? <span className="font-black text-lg" style={{
                    background: 'var(--gradient-primary)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text'
                  }}>
                            #{entry.rank}
                          </span> : <span className="text-muted-foreground">#{entry.rank}</span>}
                      </TableCell>
                      <TableCell className="font-mono text-sm px-[5px]">
                        {entry.displayName}
                        {isCurrentUser && <span className="ml-2 text-primary text-xs">(You)</span>}
                      </TableCell>
                      <TableCell className="text-right font-bold text-primary">
                        {entry.score.toLocaleString()}
                      </TableCell>
                    </TableRow>;
            })}
            </TableBody>
          </Table>
        </div>

        {userRank && <div className="mt-4 pt-4 border-t border-border/50">
            <p className="text-sm text-muted-foreground mb-2">Your Rank:</p>
            <Table>
              <TableBody>
                <TableRow className="border-border/50 bg-primary/10">
                  <TableCell className="font-semibold">
                    <span className="text-muted-foreground">#{userRank.rank}</span>
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    {userRank.displayName}
                    <span className="ml-2 text-primary text-xs">(You)</span>
                  </TableCell>
                  <TableCell className="text-right font-bold text-primary">
                    {userRank.score.toLocaleString()}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>}
      </div>
    </Card>;
};