import { MoreHorizontal, ArrowDownLeft, ArrowUpRight, Gift, Users } from 'lucide-react';
import { Card } from '../ui/Card';
import { Transaction } from '../../types';
import { formatCurrency } from '../../utils/formatters';

const mockTransactions: Transaction[] = [
  { id: '1', type: 'deposit', description: 'Bank Deposit', date: 'Oct 24, 2023', amount: 50000, status: 'Successful' },
  { id: '2', type: 'referral', description: 'Referral Bonus', date: 'Oct 22, 2023', amount: 6000, status: 'Successful' },
  { id: '3', type: 'withdrawal', description: 'Withdrawal to MoMo', date: 'Oct 20, 2023', amount: 15000, status: 'Pending' },
  { id: '4', type: 'reward', description: 'Daily Savings Reward', date: 'Oct 19, 2023', amount: 350, status: 'Successful' },
];

export function RecentTransactions() {
  const getIcon = (type: string) => {
    switch (type) {
      case 'deposit': return <ArrowDownLeft size={16} className="text-status-success" />;
      case 'withdrawal': return <ArrowUpRight size={16} className="text-status-error" />;
      case 'reward': return <Gift size={16} className="text-brand-dark" />;
      case 'referral': return <Users size={16} className="text-blue-500" />;
      default: return <ArrowDownLeft size={16} />;
    }
  };

  const getIconBg = (type: string) => {
    switch (type) {
      case 'deposit': return 'bg-status-success/10';
      case 'withdrawal': return 'bg-status-error/10';
      case 'reward': return 'bg-brand-lime/30';
      case 'referral': return 'bg-blue-500/10';
      default: return 'bg-app-bg';
    }
  };

  return (
    <Card className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-semibold text-lg text-app-textMain">Transactions</h3>
        <button className="text-app-textMuted hover:text-app-textMain transition-colors">
          <MoreHorizontal size={20} />
        </button>
      </div>

      <div className="flex-1 flex flex-col gap-5">
        {mockTransactions.map((tx) => (
          <div key={tx.id} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getIconBg(tx.type)}`}>
                {getIcon(tx.type)}
              </div>
              <div>
                <p className="text-sm font-semibold text-app-textMain">{tx.description}</p>
                <p className="text-xs text-app-textMuted">{tx.date}</p>
              </div>
            </div>
            <div className="text-right">
              <p className={`text-sm font-bold ${
                tx.type === 'withdrawal' ? 'text-app-textMain' : 'text-status-success'
              }`}>
                {tx.type === 'withdrawal' ? '-' : '+'}{formatCurrency(tx.amount)}
              </p>
              <p className={`text-xs font-medium ${
                tx.status === 'Successful' ? 'text-status-success' : 
                tx.status === 'Pending' ? 'text-yellow-500' : 'text-status-error'
              }`}>
                {tx.status}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}