import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

export const HowToPlay = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const hasVisited = localStorage.getItem('hasVisitedBefore');
    if (!hasVisited) {
      setOpen(true);
      localStorage.setItem('hasVisitedBefore', 'true');
    }
  }, []);

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        className="text-sm"
      >
        How to Play
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl">How to Play</DialogTitle>
            <DialogDescription className="text-left space-y-4 pt-4 text-base">
              <p>
                The game is the classic 2048. Use the arrow keys or swipe to move the tiles.
                Tiles with the same number combine to create a higher score.
              </p>
              <p>
                To receive test SOON tokens, visit the following website:{' '}
                <a
                  href="https://bridge.testnet.carv.io/home"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline font-semibold"
                >
                  CARV SVM
                </a>
              </p>
              <p>
                After bridging the tokens, you can participate in the real leaderboard!
              </p>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  );
};
