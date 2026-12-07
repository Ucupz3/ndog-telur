export default function HistoryTable({ history }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 overflow-hidden">
      <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-4">
        Riwayat Data Terakhir
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-800/60 text-slate-400 uppercase text-[11px] tracking-wider">
            <tr>
              <th className="py-2.5 px-4">Waktu</th>
              <th className="py-2.5 px-4">Suhu (°C)</th>
              <th className="py-2.5 px-4">Kelembaban (%)</th>
              <th className="py-2.5 px-4">Daya Pemanas (%)</th>
              <th className="py-2.5 px-4">Mode</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {history.slice().reverse().map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                <td className="py-2.5 px-4 font-mono text-slate-400">{row.waktu}</td>
                <td className="py-2.5 px-4 font-medium text-amber-400">{row.temp?.toFixed(1)} °C</td>
                <td className="py-2.5 px-4 font-medium text-cyan-400">{row.hum?.toFixed(1)} %</td>
                <td className="py-2.5 px-4 font-medium text-emerald-400">{row.heat} %</td>
                <td className="py-2.5 px-4">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    row.mode === 'MANUAL' ? 'bg-purple-950 text-purple-400 border border-purple-800' : 'bg-blue-950 text-blue-400 border border-blue-800'
                  }`}>
                    {row.mode}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}