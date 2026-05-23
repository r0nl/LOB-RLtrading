import { useMarketData } from './hooks/useMarketData';
import TickerTape from './components/TickerTape';
import PnlGraph from './components/PnlGraph';
import DepthChart from './components/DepthChart';
import Controls from './components/Controls';

function App() {
  // We extract all three variables from our custom hook
  const { marketData, isConnected, sendCommand } = useMarketData('ws://localhost:8000/ws');

  return (
    <div className="min-h-screen bg-slate-900 p-6 text-slate-200">
      
      {/* Header Section */}
      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">HFT Simulator Dashboard</h1>
          <p className="text-slate-400 mt-1">Phase 4: Real-Time Market Monitor</p>
        </div>
        
        {/* Connection Status Indicator (Uses 'isConnected') */}
        <div className="flex items-center gap-3 bg-slate-800 px-4 py-2 rounded-full border border-slate-700 w-fit">
          <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 'bg-red-500 shadow-[0_0_10px_#ef4444]'}`}></div>
          <span className="text-sm font-medium text-slate-300">
            {isConnected ? 'Connected to Python Engine' : 'Disconnected (Awaiting Backend)'}
          </span>
        </div>
      </header>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Depth Chart Area (Uses 'marketData.orderBook') */}
          <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 h-80 flex flex-col">
            <h2 className="text-lg font-semibold text-white mb-4">Limit Order Book Depth</h2>
            <div className="flex-1 min-h-0">
              <DepthChart data={marketData.orderBook} />
            </div>
          </div>
          
          {/* PnL Graph Area (Uses 'marketData.pnl') */}
          <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 h-80 flex flex-col">
            <h2 className="text-lg font-semibold text-white mb-4">Agent Performance (PnL)</h2>
            <div className="flex-1 min-h-0">
              <PnlGraph data={marketData.pnl} />
            </div>
          </div>

        </div>

        {/* Right Column */}
        <div className="space-y-6">
          
          {/* Interactive Controls Area (Uses 'sendCommand') */}
          <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 flex flex-col">
            <h2 className="text-lg font-semibold text-white mb-4">Simulation Controls</h2>
            <div className="flex-1">
              <Controls sendCommand={sendCommand} />
            </div>
          </div>

          {/* Ticker Tape Area (Uses 'marketData.trades') */}
          <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 h-96 flex flex-col">
            <h2 className="text-lg font-semibold text-white mb-4">Live Ticker Tape</h2>
            <div className="flex-1 overflow-hidden">
              <TickerTape trades={marketData.trades} />
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

export default App;