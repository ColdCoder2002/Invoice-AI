const STYLES = {
  draft: "bg-stone-200 text-stone-700",
  sent: "bg-sky-100 text-sky-800",
  viewed: "bg-violet-100 text-violet-800",
  paid: "bg-emerald-100 text-emerald-800",
  overdue: "bg-red-100 text-red-800",
  cancelled: "bg-stone-100 text-stone-500 line-through",
};

const StatusBadge = ({ status }) => (
  <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${STYLES[status]}`}>
    {status}
  </span>
);

export default StatusBadge;
