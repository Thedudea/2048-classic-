import { useWallet } from '@solana/wallet-adapter-react';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';
import { Button } from '@/components/ui/button';
import { useMemo } from 'react';
export const WalletButton = () => {
  const {
    publicKey,
    disconnect,
    wallet
  } = useWallet();
  const {
    setVisible
  } = useWalletModal();
  const truncatedAddress = useMemo(() => {
    if (!publicKey) return '';
    const address = publicKey.toBase58();
    return `${address.slice(0, 4)}...${address.slice(-4)}`;
  }, [publicKey]);
  const handleClick = async () => {
    if (publicKey) {
      await disconnect();
    } else {
      setVisible(true);
    }
  };
  if (!publicKey) {
    return <Button onClick={handleClick} size="lg" className="font-bold text-lg px-8 text-primary shadow-lg bg-blue-600 hover:bg-blue-500">
        Connect Backpack
      </Button>;
  }
  return <Button onClick={handleClick} variant="outline" size="lg" className="font-mono font-semibold bg-white/10 border-white/30 text-white hover:bg-white/20 backdrop-blur">
      {truncatedAddress}
    </Button>;
};