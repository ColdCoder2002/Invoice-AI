import { Link } from "react-router-dom";
import { invoiceApi } from "../api/invoice.api.js";
import RevenueChart from "../components/invoice/RevenueChart.jsx";
import { ButtonLink } from "../components/ui/Button.jsx";
import { Card, PageHeader } from "../components/ui/Page.jsx";
import { EmptyState, ErrorState, SkeletonRows } from "../components/ui/States.jsx";
import StatusBadge from "../components/ui/StatusBadge.jsx";
import { useFetch } from "../hooks/useFetch.js";
import { useRole } from "../hooks/useRole.js";
import { formatDate, formatMoney } from "../utils/format.js";

const Stat = ({ label, amount, count, to }) => (
  <Link to={to} className="block bg-white p-4 hover:bg-brand-soft/50">
    <p className="text-sm text-muted">{label}</p>
    <p className="mt-1 text-xl font-semibold tabular-nums">{formatMoney(amount)}</p>
    <p className="text-xs text-muted">
      {count} {count === 1 ? "invoice" : "invoices"}
    </p>
  </Link>
);

const loadDashboard = async (signal) => {
  const [stats, recent] = await Promise.all([invoiceApi.stats(signal), invoiceApi.list({ limit: 5 }, signal)]);
  return { stats, recent: recent.invoices };
};

const Dashboard = () => {
  const { canWrite } = useRole();
  const { data, error, reload } = useFetch("dashboard", loadDashboard);
  const newInvoice = canWrite && <ButtonLink to="/invoices/new">New invoice</ButtonLink>;

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return <SkeletonRows rows={6} />;

  const { stats, recent } = data;
  if (stats.totalInvoices === 0) {
    return (
      <>
        <PageHeader title="Dashboard" />
        <Card>
          <EmptyState
            title="No invoices yet"
            message="Add a client, then create an invoice. Your totals and revenue will show here."
            action={canWrite && <ButtonLink to="/clients">Add a client</ButtonLink>}
          />
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Dashboard">{newInvoice}</PageHeader>

      <Card className="grid gap-px overflow-hidden bg-line sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Outstanding" {...stats.outstanding} to="/invoices" />
        <Stat label="Overdue" {...stats.overdue} to="/invoices?status=overdue" />
        <Stat label="Paid" {...stats.paid} to="/invoices?status=paid" />
        <Stat label="Draft" {...stats.draft} to="/invoices?status=draft" />
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="p-4 lg:col-span-3">
          <h2 className="mb-3 font-semibold">Payments received, last 6 months</h2>
          <RevenueChart data={stats.revenue} />
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="border-b border-line p-4 font-semibold">Recent invoices</h2>
          <ul className="divide-y divide-line">
            {recent.map((invoice) => (
              <li key={invoice._id}>
                <Link to={`/invoices/${invoice._id}`} className="flex justify-between gap-3 px-4 py-3 text-sm hover:bg-canvas">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{invoice.client.name}</span>
                    <span className="text-xs text-muted">Due {formatDate(invoice.dueDate)}</span>
                  </span>
                  <span className="text-right">
                    <span className="block tabular-nums">{formatMoney(invoice.totalAmount)}</span>
                    <StatusBadge status={invoice.status} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
};

export default Dashboard;
