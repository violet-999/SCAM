import { Card } from '../ui/Card';
import { formatCurrency } from '../../utils/formatters';

const breakdownData = [
  { label: 'Savings', amount: 145000, color: 'bg-brand-dark' },
  { label: 'Approved Rewards', amount: 35000, color: 'bg-brand-lime' },
  { label: 'Referral Rewards', amount: 12000, color: 'bg-brand-light' },
  { label: 'Other Credits', amount: 5000, color: 'bg-gray-200' },
];

export function EarningsOverview() {
  const total = breakdownData.reduce((acc, item) => acc + item.amount, 0);

  return (
    <Card className="flex flex-col h-full">
      <h3 className="font-semibold text-lg text-app-textMain mb-6">Earnings Overview</h3>
      
      <div className="mb-8">
        <p className="text-xs text-app-textMuted font-medium mb-1">Total Value</p>
        <h4 className="text-3xl font-bold text-app-textMain font-display">
          {formatCurrency(total)}
        </h4>
      </div>

      <div className="flex-1 flex flex-col gap-5">
        {breakdownData.map((item) => {
          const percent = Math.round((item.amount / total) * 100);
          return (
            <div key={item.label}>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-app-textMain">{item.label}</span>
                <span className="text-sm font-semibold text-app-textMain">{formatCurrency(item.amount)}</span>
              </div>
              <div className="w-full bg-app-bg rounded-full h-2">
                <div 
                  className={`${item.color} h-2 rounded-full transition-all duration-1000 ease-out`} 
                  style={{ width: `${percent}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}