interface HsnBadgesProps {
  codes: string[];
  className?: string;
}

export function HsnBadges({ codes, className = "" }: HsnBadgesProps) {
  if (!codes.length) {
    return <span className="text-slate-400">—</span>;
  }

  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      {codes.map((code) => (
        <span
          key={code}
          className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium ${
            code === "998717"
              ? "bg-violet-100 text-violet-800 ring-1 ring-violet-200"
              : "bg-slate-100 text-slate-700 ring-1 ring-slate-200"
          }`}
        >
          {code}
        </span>
      ))}
    </div>
  );
}
