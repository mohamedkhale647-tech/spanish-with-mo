export default function ProgressRing({ percent = 0, size = 150, label = "completado" }) {
  const r = (size - 18) / 2, c = 2 * Math.PI * r;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E7F1EC" strokeWidth="12" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#2F8F7F" strokeWidth="12" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - percent / 100)} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-3xl text-brand-cream">{percent}%</span>
        <span className="text-[11px] text-brand-muted">{label}</span>
      </div>
    </div>
  );
}
