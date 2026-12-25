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
        <Card className="self-start lg:col-span-2">
          <div className="flex flex-wrap justify-between gap-6 p-6 sm:p-8">
            <div className="min-w-0">
              <p className="text-sm text-muted">Billed to</p>
              <p className="text-xl font-bold">{invoice.client.name}</p>
              <p className="text-sm break-words text-muted">{invoice.client.email}</p>
            </div>
            <div className="sm:text-right">
              <StatusBadge status={invoice.status} />
              <p className="mt-1 text-sm text-muted">Due {formatDate(invoice.dueDate)}</p>
            </div>
          </div>
          <div className="mx-2 overflow-x-auto sm:mx-4">
            <table className="w-full text-left text-sm">
              <thead className="border-y-2 border-ink text-xs text-muted">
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
                    <td className="px-4 py-3 text-right">{item.quantity}</td>
                    <td className="hidden px-4 py-3 text-right sm:table-cell">{formatMoney(item.price)}</td>
                    <td className="px-4 py-3 text-right">{formatMoney(item.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="flex items-baseline justify-between border-t border-line px-6 py-6 sm:px-8">
            <span className="font-semibold">Total</span>
            <span className="text-3xl font-bold tracking-tight">{formatMoney(invoice.totalAmount)}</span>
          </p>
          {invoice.notes && (
            <p className="border-t border-line px-6 py-4 text-sm whitespace-pre-line text-muted">{invoice.notes}</p>
          )}
        </Card>

        <div className="space-y-6">
          <Card className="p-4">
            <h2 className="mb-3 font-bold">History</h2>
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
