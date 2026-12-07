import { useState, useEffect } from 'react';
import { Power, RotateCcw, Save, Settings, Flame } from 'lucide-react';

export default function ControlPanel({ config, sending, onSend }) {
  const [mode, setMode] = useState('AUTO');
  const [manualPct, setManualPct] = useState(50);
  const [target, setTarget] = useState(37.7);
  const [maxSafe, setMaxSafe] = useState(41.0);
  const [dirty, setDirty] = useState(false);

  // sinkronkan form dengan config dari cloud
  useEffect(() => {
    if (config) {
      setMode(config.mode);
      setManualPct(config.manual_pct ?? 50);
      setTarget(config.target);
      setMaxSafe(config.max_safe);
      setDirty(false);
    }
  }, [config]);

  const handleSubmit = async () => {
    try {
      await onSend({
        mode,
        manual_pct: manualPct,
        target,
        max_safe: maxSafe,
      });
      setDirty(false);
    } catch (e) { /* error sudah ditangani hook */ }
  };

  const isManual = mode === 'MANUAL';

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-4 flex items-center gap-2">
        <Settings className="w-4 h-4 text-sky-400" /> Panel Kontrol
      </h3>

      {/* Toggle Mode */}
      <div className="mb-4">
        <label className="text-[11px] text-slate-400 uppercase tracking-wider mb-2 block">
          Mode Operasi
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => { setMode('AUTO'); setDirty(true); }}
            className={`py-2 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition ${
              !isManual ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            <RotateCcw className="w-4 h-4" /> AUTO (PI)
          </button>
          <button
            onClick={() => { setMode('MANUAL'); setDirty(true); }}
            className={`py-2 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition ${
              isManual ? 'bg-amber-500 text-black' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            <Power className="w-4 h-4" /> MANUAL
          </button>
        </div>
      </div>

      {/* Daya manual */}
      <div className="mb-4">
        <div className="flex justify-between text-xs mb-2">
          <label className="text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Flame className="w-3.5 h-3.5" /> Daya Manual
          </label>
          <span className={`font-bold ${isManual ? 'text-amber-400' : 'text-slate-500'}`}>{manualPct}%</span>
        </div>
        <input
          type="range" min="0" max="100" value={manualPct}
          onChange={(e) => { setManualPct(Number(e.target.value)); setDirty(true); }}
          className="w-full accent-amber-500"
        />
      </div>

      {/* Target & Max */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div>
          <label className="text-[11px] text-slate-400 uppercase tracking-wider mb-1 block">Target (°C)</label>
          <input type="number" step="0.1" value={target}
            onChange={(e) => { setTarget(Number(e.target.value)); setDirty(true); }}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white" />
        </div>
        <div>
          <label className="text-[11px] text-slate-400 uppercase tracking-wider mb-1 block">Fail-Safe (°C)</label>
          <input type="number" step="0.1" value={maxSafe}
            onChange={(e) => { setMaxSafe(Number(e.target.value)); setDirty(true); }}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white" />
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={sending || !dirty}
        className="w-full bg-sky-600 hover:bg-sky-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 text-sm transition"
      >
        <Save className="w-4 h-4" />
        {sending ? 'Mengirim...' : 'Simpan & Kirim ke ESP32'}
      </button>

      <p className="text-[10px] text-slate-500 mt-2 text-center">
        ESP32 menerapkan perintah ≤60 detik (siklus sync cloud)
      </p>
    </div>
  );
}