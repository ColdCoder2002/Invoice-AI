export const PageHeader = ({ title, children }) => (
  <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
    <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
    {children && <div className="flex flex-wrap gap-2">{children}</div>}
  </header>
);

export const Card = ({ className = "", ...props }) => (
  <section className={`rounded-lg border border-line bg-white ${className}`} {...props} />
);
