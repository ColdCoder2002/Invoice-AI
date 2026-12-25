const STYLES = {
  draft: ["bg-slate-400", "text-muted"],
  sent: ["bg-sky-500", "text-sky-800 dark:text-sky-300"],
  viewed: ["bg-cyan-500", "text-cyan-800 dark:text-cyan-300"],
  paid: ["bg-emerald-500", "text-emerald-800 dark:text-emerald-300"],
  overdue: ["bg-red-500", "text-red-700 dark:text-red-300"],
  cancelled: ["bg-slate-300 dark:bg-slate-600", "text-muted line-through"],
};

const StatusBadge = ({ status }) => {
  const [dot, text] = STYLES[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-medium capitalize ${text}`}>
      <span aria-hidden="true" className={`size-2 rounded-full ${dot}`} />
      {status}
    </span>
  );
};

export default StatusBadge;
