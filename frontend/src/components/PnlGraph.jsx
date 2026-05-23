import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';

export default function PnlGraph({ data = [] }) {
  // If the backend hasn't sent any PnL data yet, show our standard loading state
  if (!data || data.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-slate-500 italic">
        Waiting for agent performance metrics...
      </div>
    );
  }

  return (
    // ResponsiveContainer ensures the chart perfectly fills the Tailwind box we drew in App.jsx
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        {/* Subtle horizontal grid lines for the dark theme */}
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
        
        {/* X and Y Axes with slate-colored text */}
        <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} tickLine={false} />
        <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
        
        {/* Hover tooltip styling matched to our dark panels */}
        <Tooltip
          contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
          itemStyle={{ color: '#f8fafc' }}
        />
        
        <Legend wrapperStyle={{ paddingTop: '10px' }} />
        
        {/* The 4 Agent Lines from Phase 2 & 3 of your friend's backend */}
        <Line type="monotone" dataKey="mm" name="Market Maker" stroke="#3b82f6" strokeWidth={2} dot={false} isAnimationActive={false} />
        <Line type="monotone" dataKey="p1" name="Primary Agent" stroke="#10b981" strokeWidth={2} dot={false} isAnimationActive={false} />
        <Line type="monotone" dataKey="p2" name="Secondary Agent" stroke="#8b5cf6" strokeWidth={2} dot={false} isAnimationActive={false} />
        <Line type="monotone" dataKey="pred" name="Predator" stroke="#ef4444" strokeWidth={2} dot={false} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}