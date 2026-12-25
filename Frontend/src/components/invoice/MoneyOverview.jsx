import { Link } from "react-router-dom";
import { formatMoney } from "../../utils/format.js";

const countText = (count) => `${count} ${count === 1 ? "invoice" : "invoices"}`;

const Row = ({ label, color, amount, count, to }) => (
  <Link to={to} className="group flex items-center gap-3 py-3">
    <span aria-hidden="true" className={`h-9 w-1.5 rounded-full ${color}`} />
    <span className="flex-1">
      <span className="block text-sm font-semibold group-hover:underline">{label}</span>
      <span className="text-xs text-muted">{countText(count)}</span>
    </span>
    <span className="font-semibold">{formatMoney(amount)}</span>
  </Link>
);

const MoneyOverview = ({ stats }) => {
  const { outstanding, overdue, paid, draft } = stats;
  const overdueShare = outstanding.amount ? (overdue.amount / outstanding.amount) * 100 : 0;

  return (
    <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[1.4fr_1fr]">
      <div className="flex flex-col justify-between gap-6">
        <div>
          <p className="font-medium text-muted">Waiting to be paid</p>
          <p className="mt-1 text-4xl font-bold tracking-tight break-words sm:text-6xl">
            {formatMoney(outstanding.amount)}
          </p>
        </div>
        <div>
          <div aria-hidden="true" className="flex h-3 overflow-hidden rounded-full bg-ink/10">
            {outstanding.amount > 0 && (
              <>
                <span className="bg-red-500" style={{ width: `${overdueShare}%` }} />
                <span className="flex-1 bg-accent" />
              </>
            )}
          </div>
          <p className="mt-2 text-sm text-muted">
            {outstanding.count === 0
              ? "Nothing is waiting for payment."
              : `${countText(outstanding.count)} open, ${overdue.count} past the due date.`}
          </p>
        </div>
      </div>
      <div className="divide-y divide-line">
        <Row label="Overdue" color="bg-red-500" {...overdue} to="/invoices?status=overdue" />
        <Row label="Paid" color="bg-emerald-500" {...paid} to="/invoices?status=paid" />
        <Row label="Draft" color="bg-slate-400" {...draft} to="/invoices?status=draft" />
      </div>
    </div>
  );
};

export default MoneyOverview;
