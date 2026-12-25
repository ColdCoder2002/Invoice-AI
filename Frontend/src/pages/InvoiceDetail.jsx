import { useParams } from "react-router-dom";
import { invoiceApi } from "../api/invoice.api.js";
import InvoiceActions from "../components/invoice/InvoiceActions.jsx";
import InvoiceSummary from "../components/invoice/InvoiceSummary.jsx";
import { Card, PageHeader } from "../components/ui/Page.jsx";
import { ErrorState, SkeletonRows } from "../components/ui/States.jsx";
import StatusBadge from "../components/ui/StatusBadge.jsx";
import { useFetch } from "../hooks/useFetch.js";
import { useRole } from "../hooks/useRole.js";
import { formatDate, formatMoney } from "../utils/format.js";

const InvoiceDetail = () => {
  const { id } = useParams();
  const { canWrite } = useRole();
  const { data: invoice, error, reload, setData } = useFetch(id, (signal) => invoiceApi.get(id, signal));

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!invoice) return <SkeletonRows rows={6} />;

  return (
    <>
      <PageHeader title={invoice.invoiceNo}>
        <InvoiceActions invoice={invoice} onChange={setData} />
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <dl className="grid grid-cols-2 gap-4 border-b border-line p-4 text-sm sm:grid-cols-4">
            <div className="col-span-2 min-w-0">
              <dt className="text-muted">Client</dt>
              <dd className="font-medium">{invoice.client.name}</dd>
              <dd className="break-words text-muted">{invoice.client.email}</dd>
            </div>
            <div>
              <dt className="text-muted">Due</dt>
              <dd className="font-medium">{formatDate(invoice.dueDate)}</dd>
            </div>
            <div>
              <dt className="text-muted">Status</dt>
              <dd>
                <StatusBadge status={invoice.status} />
              </dd>
            </div>
          </dl>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs text-muted">
                <tr>
                  <th className="px-4 py-2 font-medium">Item</th>
                  <th className="px-4 py-2 text-right font-medium">Qty</th>
                  <th className="hidden px-4 py-2 text-right font-medium sm:table-cell">Price</th>
                  <th className="px-4 py-2 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {invoice.lineItems.map((item) => (
                  <tr key={item._id}>
                    <td className="px-4 py-3">{item.description}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{item.quantity}</td>
                    <td className="hidden px-4 py-3 text-right tabular-nums sm:table-cell">{formatMoney(item.price)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatMoney(item.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="border-t border-line p-4 text-right text-lg font-semibold tabular-nums">
            Total {formatMoney(invoice.totalAmount)}
          </p>
          {invoice.notes && (
            <p className="border-t border-line p-4 text-sm whitespace-pre-line text-muted">{invoice.notes}</p>
          )}
        </Card>

        <div className="space-y-6">
          <Card className="p-4">
            <h2 className="mb-3 font-semibold">History</h2>
            <ol className="space-y-3 text-sm">
              {invoice.statusHistory.map((entry) => (
                <li key={entry._id} className="flex items-center justify-between gap-3">
                  <StatusBadge status={entry.status} />
                  <span className="text-muted">{formatDate(entry.changedAt)}</span>
                </li>
              ))}
            </ol>
          </Card>
          {canWrite && <InvoiceSummary invoiceId={invoice._id} />}
        </div>
      </div>
    </>
  );
};

export default InvoiceDetail;
