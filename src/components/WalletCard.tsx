import { Shield, Key } from 'lucide-react';

interface WalletCardProps {
  did: string | null;
}

export function WalletCard({ did }: WalletCardProps) {
  if (!did) return null;

  const shortDid = `did:key:${did.slice(-8)}`;

  return (
    <div className="flex items-center gap-3 rounded border border-[#333] bg-[#222] px-3 py-1.5 transition-colors hover:bg-[#2a2a2a]">
      <div className="flex h-5 w-5 items-center justify-center rounded-sm bg-[#4ADE80] text-[#111]">
        <Key className="h-3 w-3" />
      </div>
      <div className="flex flex-col">
        <span className="font-mono text-[9px] font-bold leading-none text-white">{shortDid}</span>
      </div>
    </div>
  );
}
