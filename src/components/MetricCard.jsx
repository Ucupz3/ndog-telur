export default function MetricCard({ title, value, unit, status, icon: Icon, colorClass }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</span>
        <div className={`p-2 rounded-lg bg-slate-800 ${colorClass}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold text-slate-100">{value ?? '--'}</span>
        <span className="text-sm font-medium text-slate-400">{unit}</span>
      </div>
      {status && (
        <p className="mt-2 text-xs font-medium text-slate-400">
          Status: <span className={status.color}>{status.text}</span>
        </p>
      )}
    </div>
  );
}