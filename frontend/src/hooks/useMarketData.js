import { useState, useEffect, useRef } from 'react';

export function useMarketData(url) {
  const [marketData, setMarketData] = useState({
    orderBook: { bids: [], asks: [] },
    trades: [],
    pnl: []
  });
  const [isConnected, setIsConnected] = useState(false);
  
  // We use a ref to store the active WebSocket instance so we can access it outside the useEffect
  const wsRef = useRef(null);

  useEffect(() => {
    const ws = new WebSocket(url);
    wsRef.current = ws; // Save the active connection to our ref

    ws.onopen = () => {
      console.log('Connected to Python HFT Engine');
      setIsConnected(true);
    };

    ws.onmessage = (event) => {
      try {
        const newData = JSON.parse(event.data);
        setMarketData(newData);
      } catch (error) {
        console.error('Failed to parse incoming market data:', error);
      }
    };

    ws.onerror = (error) => console.error('WebSocket Error:', error);

    ws.onclose = () => {
      console.log('Disconnected from HFT Engine');
      setIsConnected(false);
    };

    return () => {
      ws.close();
    };
  }, [url]);

  // NEW: A function to send commands back to Python
  const sendCommand = (action, payload) => {
    // Check if the connection is actually open before sending
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      const message = JSON.stringify({ action, payload });
      wsRef.current.send(message);
      console.log('Sent to server:', message);
    } else {
      console.warn('Cannot send command: WebSocket is disconnected.');
    }
  };

  // Return the new sendCommand function along with the data
  return { marketData, isConnected, sendCommand };
}