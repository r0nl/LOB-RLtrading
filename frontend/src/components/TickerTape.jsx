import { TrendingUp, TrendingDown } from 'lucide-react';

export default function TickerTape({ trades = [] }) {
  // If the backend hasn't sent any trades yet, show a loading state
  if (!trades || trades.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-slate-500 italic">
        Waiting for order executions...
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto pr-2 space-y-2">
      {/* Map through the trades array and render a row for each trade */}
      {trades.map((trade, index) => {
        // Determine if it's a buy or sell to set the color
        const isBuy = trade.side === 'buy';
        
        return (
          <div 
            key={index} 
            className="flex items-center justify-between bg-slate-900/50 p-3 rounded border border-slate-700/50 text-sm"
          >
            <div className="flex items-center gap-3">
              {isBuy ? (
                <TrendingUp className="w-4 h-4 text-buyGreen" />
              ) : (
                <TrendingDown className="w-4 h-4 text-sellRed" />
              )}
              <span className="text-slate-400 font-mono text-xs">{trade.timestamp}</span>
            </div>
            
            <div className="font-mono font-medium">
              <span className={isBuy ? 'text-buyGreen' : 'text-sellRed'}>
                ${Number(trade.price).toFixed(2)}
              </span>
            </div>
            
            <div className="font-mono text-slate-400 text-xs">
              Vol: {trade.quantity}
            </div>
          </div>
        );
      })}
    </div>
  );
}