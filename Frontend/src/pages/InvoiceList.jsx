import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import Avatar from "../components/ui/Avatar.jsx";
import { ButtonLink } from "../components/ui/Button.jsx";
import { Card, PageHeader } from "../components/ui/Page.jsx";
import Pagination from "../components/ui/Pagination.jsx";
import SearchBox from "../components/ui/SearchBox.jsx";
import { EmptyState, ErrorState, SkeletonRows } from "../components/ui/States.jsx";
import StatusBadge from "../components/ui/StatusBadge.jsx";
import { useInvoices } from "../hooks/useInvoices.js";
import { useListParams } from "../hooks/useListParams.js";
import { useRole } from "../hooks/useRole.js";
import { INVOICE_STATUSES } from "../utils/constants.js";
import { formatDate, formatMoney } from "../utils/format.js";

const StatusTabs = ({ value, onChange }) => (
  <div role="group" aria-label="Filter by status" className="flex gap-1 overflow-x-auto border-b border-line px-3">
    {["", ...INVOICE_STATUSES].map((status) => (
      <button
        key={status}
        type="button"
        aria-pressed={value === status}
        onClick={() => onChange(status)}
        className={`min-h-12 px-3 text-sm font-semibold capitalize ${
          value === status ? "shadow-[inset_0_-3px_0_var(--accent)]" : "text-muted hover:text-ink"
        }`}
     >
        {status || "All"}
      </button>
    ))}
  </div>
);

const InvoiceRow = ({ invoice }) => (
  <li>
    <Link
      to={`/invoices/${invoice._id}`}
      className="grid grid-cols-[1fr_auto] items-center gap-x-4 px-4 py-3.5 hover:bg-ink/3 sm:grid-cols-[1fr_9rem_7rem_9rem]"
   >
      <span className="flex min-w-0 items-center gap-3">
        <Avatar name={invoice.client.name} />
        <span className="min-w-0">
          <span className="block truncate font-semibold">{invoice.client.name}</span>
          <span className="block text-sm text-muted">{invoice.invoiceNo}</span>
        </span>
      </span>
      <span className="hidden text-sm text-muted sm:block">Due {formatDate(invoice.dueDate)}</span>
      <span className="hidden sm:block">
        <StatusBadge status={invoice.status} />
      </span>
      <span className="text-right">
        <span className="block font-semibold">{formatMoney(invoice.totalAmount)}</span>
        <span className="sm:hidden">
          <StatusBadge status={invoice.status} />
        </span>
      </span>
    </Link>
  </li>
);

const InvoiceList = () => {
  const { page, search, status, update } = useListParams();
  const { data, error, loading, reload } = useInvoices({ page, search, status });
  const { canWrite } = useRole();
  const newInvoice = canWrite && (
    <ButtonLink to="/invoices/new" icon={Plus}>
      New invoice
    </ButtonLink>
  );

  return (
    <>
      <PageHeader title="Invoices">{newInvoice}</PageHeader>
      <Card>
        <StatusTabs value={status} onChange={(next) => update({ status: next })} />
        <div className="flex border-b border-line p-3">
          <SearchBox label="Search number or client" value={search} onSearch={(next) => update({ search: next })} />
        </div>

        {error && <ErrorState message={error} onRetry={reload} />}
        {!error && !data && <SkeletonRows />}
        {data?.invoices.length === 0 &&
          (search || status ? (
            <EmptyState title="No matching invoices" message="Try a different search or status." />
          ) : (
            <EmptyState title="No invoices yet" message="Create an invoice to start tracking payments." action={newInvoice} />
          ))}
        {data?.invoices.length > 0 && (
          <ul aria-busy={loading} className={`divide-y divide-line ${loading ? "opacity-60" : ""}`}>
            {data.invoices.map((invoice) => (
              <InvoiceRow key={invoice._id} invoice={invoice} />
            ))}
          </ul>
        )}
        {data && <Pagination page={page} totalPages={data.totalPages} onChange={(next) => update({ page: next })} />}
      </Card>
    </>
  );
};

export default InvoiceList;
