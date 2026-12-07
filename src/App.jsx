import React from 'react';
import { useIncubatorData } from './hooks/useIncubatorData';
import MetricCard from './components/MetricCard';
import HistoryTable from './components/HistoryTable';
import { Thermometer, Droplets, Zap, Cpu, RefreshCw } from 'lucide-react';

export default function App() {
  const { latest, history, loading, error, refetch } = useIncubatorData(10000);

  const getTempStatus = (temp) => {
    if (!temp) return { text: 'N/A', color: 'text-slate-400' };
    if (temp >= 39.0) return { text: 'OVERHEAT!', color: 'text-red-400 font-bold' };
    if (temp < 36.0) return { text: 'Terlalu Dingin', color: 'text-amber-400' };
    return { text: 'Ideal (37.5 - 38.0°C)', color: 'text-emerald-400' };
  };

  const getHumStatus = (hum) => {
    if (!hum) return { text: 'N/A', color: 'text-slate-400' };
    if (hum < 50.0) return { text: 'Kurang (Tambah Air)', color: 'text-amber-400' };
    if (hum > 65.0) return { text: 'Tinggi (Tambah Ventilasi)', color: 'text-amber-400' };
    return { text: 'Ideal (50 - 65%)', color: 'text-emerald-400' };
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <header className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              <Cpu className="w-6 h-6 text-sky-400" /> Smart Egg Incubator Monitor
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              ESP32 Telemetry via Google Sheets API Database
            </p>
          </div>
          <button
            onClick={refetch}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:bg-slate-800 text-xs font-medium transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </header>

        {error && (
          <div className="p-4 bg-red-950/50 border border-red-800 text-red-300 rounded-xl text-sm">
            {error}
          </div>
        )}

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Suhu Suasana"
            value={latest?.temp?.toFixed(1)}
            unit="°C"
            status={getTempStatus(latest?.temp)}
            icon={Thermometer}
            colorClass="text-amber-400"
          />
          <MetricCard
            title="Kelembaban (RH)"
            value={latest?.hum?.toFixed(1)}
            unit="%"
            status={getHumStatus(latest?.hum)}
            icon={Droplets}
            colorClass="text-cyan-400"
          />
          <MetricCard
            title="Daya Pemanas PWM"
            value={latest?.heat}
            unit="%"
            status={{ text: `Duty Cycle: ${latest?.heat ?? 0}%`, color: 'text-slate-400' }}
            icon={Zap}
            colorClass="text-emerald-400"
          />
          <MetricCard
            title="Mode Kontrol"
            value={latest?.mode || 'AUTO'}
            unit=""
            status={{ text: `Update: ${latest?.waktu || '--:--'}`, color: 'text-slate-400' }}
            icon={Cpu}
            colorClass="text-sky-400"
          />
        </div>

        {/* Historical Table */}
        <HistoryTable history={history} />
      </div>
    </div>
  );
}