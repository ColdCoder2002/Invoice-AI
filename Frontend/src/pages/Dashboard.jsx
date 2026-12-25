import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { invoiceApi } from "../api/invoice.api.js";
import MoneyOverview from "../components/invoice/MoneyOverview.jsx";
import RevenueChart from "../components/invoice/RevenueChart.jsx";
import Avatar from "../components/ui/Avatar.jsx";
import { ButtonLink } from "../components/ui/Button.jsx";
import { Card, PageHeader } from "../components/ui/Page.jsx";
import { EmptyState, ErrorState, SkeletonRows } from "../components/ui/States.jsx";
import StatusBadge from "../components/ui/StatusBadge.jsx";
import { useFetch } from "../hooks/useFetch.js";
import { useRole } from "../hooks/useRole.js";
import { formatMoney } from "../utils/format.js";

const loadDashboard = async (signal) => {
  const [stats, recent] = await Promise.all([invoiceApi.stats(signal), invoiceApi.list({ limit: 5 }, signal)]);
  return { stats, recent: recent.invoices };
};

const Dashboard = () => {
  const { canWrite } = useRole();
  const { data, error, reload } = useFetch("dashboard", loadDashboard);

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
            message="Add a client, then create an invoice. Your totals and payments will show here."
            action={canWrite && <ButtonLink to="/clients">Add a client</ButtonLink>}
          />
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Dashboard">
        {canWrite && (
          <ButtonLink to="/invoices/new" icon={Plus}>
            New invoice
          </ButtonLink>
        )}
      </PageHeader>

      <Card className="p-5 sm:p-8">
        <MoneyOverview stats={stats} />
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="p-5 lg:col-span-3">
          <h2 className="mb-4 font-bold">Payments received, last 6 months</h2>
          {stats.revenue.some(({ amount }) => amount > 0) ? (
            <RevenueChart data={stats.revenue} />
          ) : (
            <p className="py-10 text-sm text-muted">Paid invoices will show up here month by month.</p>
          )}
        </Card>
        <Card className="p-2 lg:col-span-2">
          <div className="flex items-center justify-between px-3 pt-3 pb-2">
            <h2 className="font-bold">Recent invoices</h2>
            <Link to="/invoices" className="text-sm font-medium text-muted underline hover:text-ink">
              See all
            </Link>
          </div>
          <ul>
            {recent.map((invoice) => (
              <li key={invoice._id}>
                <Link to={`/invoices/${invoice._id}`} className="flex items-center gap-3 rounded-lg p-3 hover:bg-ink/4">
                  <Avatar name={invoice.client.name} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{invoice.client.name}</span>
                    <StatusBadge status={invoice.status} />
                  </span>
                  <span className="text-sm font-semibold">{formatMoney(invoice.totalAmount)}</span>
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
