import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';

export default function DepthChart({ data }) {
  // If the backend hasn't sent the order book yet, show our standard loading text
  if (!data || (!data.bids?.length && !data.asks?.length)) {
    return (
      <div className="flex h-full items-center justify-center text-slate-500 italic">
        Waiting for order book depth...
      </div>
    );
  }

  // Combine the bids and asks into a single array sorted by price for the chart
  // We assume the backend sends arrays like: [price, volume]
  const formattedData = [
    ...(data.bids || []).map(b => ({ price: b[0], bidVol: b[1], askVol: 0 })),
    ...(data.asks || []).map(a => ({ price: a[0], bidVol: 0, askVol: a[1] }))
  ].sort((a, b) => a.price - b.price);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={formattedData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
        
        {/* X-Axis shows the Price levels */}
        <XAxis 
          dataKey="price" 
          stroke="#94a3b8" 
          fontSize={12} 
          tickFormatter={(val) => `$${val.toFixed(2)}`} 
        />
        
        {/* Y-Axis shows the Volume at that price */}
        <YAxis stroke="#94a3b8" fontSize={12} />
        
        <Tooltip
          contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
          itemStyle={{ color: '#f8fafc' }}
          labelFormatter={(label) => `Price: $${Number(label).toFixed(2)}`}
        />
        
        {/* The Green Mountain: Buyers (Bids) */}
        <Area 
          type="step" 
          dataKey="bidVol" 
          name="Bid Volume" 
          stroke="#10b981" 
          fill="#10b981" 
          fillOpacity={0.3} 
          isAnimationActive={false} 
        />
        
        {/* The Red Mountain: Sellers (Asks) */}
        <Area 
          type="step" 
          dataKey="askVol" 
          name="Ask Volume" 
          stroke="#ef4444" 
          fill="#ef4444" 
          fillOpacity={0.3} 
          isAnimationActive={false} 
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}