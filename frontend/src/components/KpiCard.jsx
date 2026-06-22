import { ArrowUpRight } from "lucide-react";

export const KpiCard = ({ label, value, delta, hint, testid }) => {
  return (
    <div
      data-testid={testid}
      className="report-card bg-white border border-gray-200 rounded-md p-5 flex flex-col gap-2"
    >
      <div className="flex items-start justify-between">
        <div className="eyebrow">{label}</div>
        {delta && (
          <span className="flex items-center text-[11px] font-mono-num text-emerald-600">
            <ArrowUpRight className="h-3 w-3" />
            {delta}
          </span>
        )}
      </div>
      <div className="font-display font-bold text-3xl tracking-tight text-gray-900 font-mono-num">
        {value}
      </div>
      {hint && <div className="text-xs text-gray-500">{hint}</div>}
    </div>
  );
};

export const Panel = ({ title, subtitle, action, children, className = "", testid }) => (
  <section
    data-testid={testid}
    className={`bg-white border border-gray-200 rounded-md ${className}`}
  >
    {(title || action) && (
      <header className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
        <div>
          {subtitle && <div className="eyebrow mb-0.5">{subtitle}</div>}
          {title && <h2 className="font-display font-semibold text-[15px] text-gray-900">{title}</h2>}
        </div>
        {action}
      </header>
    )}
    <div className="p-5">{children}</div>
  </section>
);
