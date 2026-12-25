import toast from "react-hot-toast";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { invoiceApi } from "../api/invoice.api.js";
import InvoiceForm from "../components/invoice/InvoiceForm.jsx";
import { PageHeader } from "../components/ui/Page.jsx";
import { ErrorState, SkeletonRows } from "../components/ui/States.jsx";
import { useFetch } from "../hooks/useFetch.js";

const InvoiceEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: invoice, error, reload } = useFetch(id, (signal) => invoiceApi.get(id, signal));
  const detailUrl = `/invoices/${id}`;

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!invoice) return <SkeletonRows />;
  if (invoice.status !== "draft") return <Navigate to={detailUrl} replace />;

  const save = async (body) => {
    await invoiceApi.update(id, body);
    toast.success("Changes saved");
    navigate(detailUrl);
  };

  return (
    <>
      <PageHeader title={`Edit ${invoice.invoiceNo}`} />
      <InvoiceForm invoice={invoice} onSave={save} cancelTo={detailUrl} />
    </>
  );
};

export default InvoiceEdit;
