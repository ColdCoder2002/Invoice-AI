import { Link } from "react-router-dom";
import { ButtonLink } from "../components/ui/Button.jsx";
import Field from "../components/ui/Field.jsx";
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

const InvoiceRow = ({ invoice }) => (
  <tr className="relative hover:bg-canvas">
    <td className="px-4 py-3">
      <Link to={`/invoices/${invoice._id}`} className="font-medium after:absolute after:inset-0">
        {invoice.invoiceNo}
      </Link>
      <span className="block text-xs text-muted sm:hidden">{invoice.client.name}</span>
    </td>
    <td className="hidden px-4 py-3 sm:table-cell">{invoice.client.name}</td>
    <td className="hidden px-4 py-3 text-muted md:table-cell">{formatDate(invoice.dueDate)}</td>
    <td className="px-4 py-3">
      <StatusBadge status={invoice.status} />
    </td>
    <td className="px-4 py-3 text-right tabular-nums">{formatMoney(invoice.totalAmount)}</td>
  </tr>
);

const InvoiceList = () => {
  const { page, search, status, update } = useListParams();
  const { data, error, loading, reload } = useInvoices({ page, search, status });
  const { canWrite } = useRole();
  const filtered = Boolean(search || status);
  const newInvoice = canWrite && <ButtonLink to="/invoices/new">New invoice</ButtonLink>;

  return (
    <>
      <PageHeader title="Invoices">{newInvoice}</PageHeader>
      <Card>
        <div className="flex gap-2 border-b border-line p-3">
          <SearchBox label="Search number or client" value={search} onSearch={(next) => update({ search: next })} />
          <Field
            as="select"
            label="Status"
            hideLabel
            value={status}
            onChange={(event) => update({ status: event.target.value })}
            className="w-32 shrink-0 sm:w-40"
          >
            <option value="">All statuses</option>
            {INVOICE_STATUSES.map((option) => (
              <option key={option} value={option}>
                {option[0].toUpperCase() + option.slice(1)}
              </option>
            ))}
          </Field>
        </div>

        {error && <ErrorState message={error} onRetry={reload} />}
        {!error && !data && <SkeletonRows />}
        {data?.invoices.length === 0 &&
          (filtered ? (
            <EmptyState title="No matching invoices" message="Try a different search or status." />
          ) : (
            <EmptyState title="No invoices yet" message="Create an invoice to start tracking payments." action={newInvoice} />
          ))}
        {data?.invoices.length > 0 && (
          <div aria-busy={loading} className={`overflow-x-auto ${loading ? "opacity-60" : ""}`}>
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs text-muted">
                <tr>
                  <th className="px-4 py-2 font-medium">Number</th>
                  <th className="hidden px-4 py-2 font-medium sm:table-cell">Client</th>
                  <th className="hidden px-4 py-2 font-medium md:table-cell">Due</th>
                  <th className="px-4 py-2 font-medium">Status</th>
                  <th className="px-4 py-2 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.invoices.map((invoice) => (
                  <InvoiceRow key={invoice._id} invoice={invoice} />
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && <Pagination page={page} totalPages={data.totalPages} onChange={(next) => update({ page: next })} />}
      </Card>
    </>
  );
};

export default InvoiceList;
