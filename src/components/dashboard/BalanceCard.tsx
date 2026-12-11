import React, { useState } from 'react';
import { Eye, EyeOff, ArrowUpRight } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { formatCurrency } from '../../utils/formatters';

interface BalanceCardProps {
  balance: number;
}

export const BalanceCard: React.FC<BalanceCardProps> = ({ balance }) => {
  const [showBalance, setShowBalance] = useState(true);

  return (
    <Card className="flex flex-col justify-between relative overflow-hidden">
      <div>
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <span className="bg-app-bg text-app-textMain text-xs font-semibold px-3 py-1 rounded-full">
              RWF
            </span>
            <span className="text-app-textMuted text-sm font-medium">**** 4920</span>
          </div>
          <button onClick={() => setShowBalance(!showBalance)} className="text-app-textMuted hover:text-app-textMain transition-colors">
            {showBalance ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <p className="text-sm text-app-textMuted font-medium mb-1">Active Balance</p>
        <h1 className="text-4xl md:text-5xl font-bold text-app-textMain tracking-tight font-display">
          {showBalance ? formatCurrency(balance) : '•••••• RWF'}
        </h1>
      </div>

      <div className="flex items-center justify-between mt-8">
        <div className="flex gap-3">
          <Button variant="primary">Deposit</Button>
          <Button variant="secondary">Withdraw</Button>
        </div>
        <button className="w-12 h-12 rounded-full bg-brand-lime text-brand-dark flex items-center justify-center hover:scale-105 transition-transform shadow-sm">
          <ArrowUpRight size={20} />
        </button>
      </div>
    </Card>
  );
};