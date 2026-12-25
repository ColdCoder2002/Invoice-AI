export const PageHeader = ({ title, children }) => (
  <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
    <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
    {children && <div className="flex flex-wrap gap-2">{children}</div>}
  </header>
);

export const Card = ({ className = "", ...props }) => (
  <section className={`rounded-xl border border-line bg-surface ${className}`} {...props} />
);
