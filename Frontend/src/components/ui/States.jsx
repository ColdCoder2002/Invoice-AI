import Button from "./Button.jsx";

export const Skeleton = ({ className = "h-4 w-full" }) => (
  <div className={`animate-pulse rounded bg-line ${className}`} />
);

export const SkeletonRows = ({ rows = 5 }) => (
  <div role="status" className="space-y-3 p-4">
    <span className="sr-only">Loading</span>
    {Array.from({ length: rows }, (_, i) => (
      <Skeleton key={i} className="h-9 w-full" />
    ))}
  </div>
);

export const EmptyState = ({ title, message, action }) => (
  <div className="px-6 py-12 text-center">
    <h2 className="font-semibold">{title}</h2>
    <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{message}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const ErrorState = ({ message, onRetry }) => (
  <div role="alert" className="px-6 py-12 text-center">
    <p className="text-sm text-danger">{message}</p>
    <Button variant="secondary" className="mt-4" onClick={onRetry}>
      Try again
    </Button>
  </div>
);
