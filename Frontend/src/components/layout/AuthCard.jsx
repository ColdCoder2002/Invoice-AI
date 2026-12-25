const AuthCard = ({ title, subtitle, children, footer }) => (
  <main className="grid min-h-screen place-items-center p-4">
    <div className="w-full max-w-sm">
      <p className="mb-6 flex items-center gap-2 text-lg font-semibold">
        <img src="/favicon.svg" alt="" className="size-8" />
        InvoiceFlow
      </p>
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-1 mb-6 text-sm text-muted">{subtitle}</p>
      {children}
      {footer && <p className="mt-6 text-sm text-muted">{footer}</p>}
    </div>
  </main>
);

export default AuthCard;
