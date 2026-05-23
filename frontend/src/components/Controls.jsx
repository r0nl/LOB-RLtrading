import { useState } from 'react';
import { Crosshair, Activity } from 'lucide-react';

// Accept the sendCommand prop here
export default function Controls({ sendCommand }) {
  const [predatorActive, setPredatorActive] = useState(false);
  const [noiseVolume, setNoiseVolume] = useState(50);

  const togglePredator = () => {
    const newState = !predatorActive;
    setPredatorActive(newState);
    
    // Send the exact state to the backend
    if (sendCommand) {
      sendCommand('TOGGLE_PREDATOR', { active: newState });
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseInt(e.target.value, 10);
    setNoiseVolume(newVolume);
    
    // Send the new volume level to the backend
    if (sendCommand) {
      sendCommand('UPDATE_NOISE_VOLUME', { volume: newVolume });
    }
  };

  return (
    <div className="flex flex-col gap-6 h-full justify-center">
      
      {/* Predator Toggle Switch */}
      <div className="flex items-center justify-between bg-slate-900/50 p-4 rounded-lg border border-slate-700/50">
        <div className="flex items-center gap-3">
          <Crosshair className={`w-5 h-5 ${predatorActive ? 'text-sellRed' : 'text-slate-500'}`} />
          <div>
            <h3 className="font-semibold text-slate-200">Deploy Predator</h3>
            <p className="text-xs text-slate-400">Inject agent to hunt front-running opportunities</p>
          </div>
        </div>
        
        {/* Custom Tailwind Toggle Button */}
        <button 
          onClick={togglePredator}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
            predatorActive ? 'bg-sellRed' : 'bg-slate-600'
          }`}
        >
          <span 
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              predatorActive ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Noise Trader Volume Slider */}
      <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700/50">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <Activity className="w-5 h-5 text-buyGreen" />
            <h3 className="font-semibold text-slate-200">Noise Trader Volume</h3>
          </div>
          <span className="text-sm font-mono text-slate-400">{noiseVolume}%</span>
        </div>
        
        <input 
          type="range" 
          min="0" 
          max="100" 
          value={noiseVolume} 
          onChange={handleVolumeChange}
          className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-buyGreen"
        />
      </div>

    </div>
  );
}