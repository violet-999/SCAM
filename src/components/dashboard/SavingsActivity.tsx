import { MoreHorizontal } from 'lucide-react';
import { Card } from '../ui/Card';
import { formatCurrency } from '../../utils/formatters';

export function SavingsActivity({ current, total }: { current: number, total: number }) {
  const percentage = Math.round((current / total) * 100);

  return (
    <Card className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-semibold text-lg text-app-textMain">Savings Activity</h3>
        <button className="text-app-textMuted hover:text-app-textMain transition-colors">
          <MoreHorizontal size={20} />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center py-4">
        {/* Circular Progress */}
        <div className="relative w-40 h-40 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle className="text-app-bg stroke-current" strokeWidth="8" cx="50" cy="50" r="42" fill="transparent" />
            <circle 
              className="text-brand-lime stroke-current transition-all duration-1000 ease-out" 
              strokeWidth="8" 
              strokeLinecap="round" 
              cx="50" cy="50" r="42" 
              fill="transparent" 
              strokeDasharray="264" 
              strokeDashoffset={264 - (264 * percentage) / 100} 
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-2xl font-bold font-display text-app-textMain">{percentage}%</span>
            <span className="text-xs text-app-textMuted font-medium">of target</span>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center mt-6 pt-4 border-t border-app-border">
        <div>
          <p className="text-xs text-app-textMuted font-medium mb-1">Current Savings</p>
          <p className="font-bold text-app-textMain">{formatCurrency(current)}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-app-textMuted font-medium mb-1">Goal</p>
          <p className="font-semibold text-app-textMuted">{formatCurrency(total)}</p>
        </div>
      </div>
    </Card>
  );
}