import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { invoiceApi } from "../api/invoice.api.js";
import InvoiceForm from "../components/invoice/InvoiceForm.jsx";
import { PageHeader } from "../components/ui/Page.jsx";

const InvoiceCreate = () => {
  const navigate = useNavigate();

  const save = async (body) => {
    const invoice = await invoiceApi.create(body);
    toast.success(`${invoice.invoiceNo} created`);
    navigate(`/invoices/${invoice._id}`);
  };

  return (
    <>
      <PageHeader title="New invoice" />
      <InvoiceForm onSave={save} cancelTo="/invoices" />
    </>
  );
};

export default InvoiceCreate;
