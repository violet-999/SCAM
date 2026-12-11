import { MoreHorizontal, Gift } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export function RewardsCard({ rewards, referral }: { rewards: number, referral: number }) {
  return (
    <div className="bg-brand-lime rounded-3xl p-6 shadow-card flex flex-col justify-between relative overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-white opacity-20 rounded-full blur-2xl pointer-events-none"></div>

      <div>
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-2 text-brand-dark/80 text-xs font-bold tracking-wider uppercase">
            <Gift size={16} />
            <span>Oasis Priority</span>
          </div>
          <button className="text-brand-dark hover:bg-brand-dark/10 p-1 rounded-full transition-colors">
            <MoreHorizontal size={20} />
          </button>
        </div>
        
        <p className="text-brand-dark/80 text-sm font-medium mb-1">Your Rewards</p>
        <h2 className="text-4xl font-bold text-brand-dark font-display">
          {formatCurrency(rewards)}
        </h2>
        <p className="text-brand-dark/60 text-xs mt-2 font-medium">Last 30 days</p>
      </div>

      <div className="flex gap-4 mt-8 pt-6 border-t border-brand-dark/10">
        <div className="flex-1">
          <p className="text-xs text-brand-dark/60 font-medium mb-1">Approved Rewards</p>
          <p className="font-semibold text-brand-dark">{formatCurrency(rewards)}</p>
        </div>
        <div className="flex-1">
          <p className="text-xs text-brand-dark/60 font-medium mb-1">Referral Rewards</p>
          <p className="font-semibold text-brand-dark">{formatCurrency(referral)}</p>
        </div>
      </div>
    </div>
  );
}