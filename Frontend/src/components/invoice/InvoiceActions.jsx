import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { invoiceApi } from "../../api/invoice.api.js";
import { useAction } from "../../hooks/useAction.js";
import { useRole } from "../../hooks/useRole.js";
import { copyText, downloadBlob } from "../../utils/browser.js";
import Button, { ButtonLink } from "../ui/Button.jsx";
import ConfirmDialog from "../ui/ConfirmDialog.jsx";
import ReminderModal from "./ReminderModal.jsx";

const PAYABLE = ["sent", "viewed", "overdue"];

const InvoiceActions = ({ invoice, onChange }) => {
  const { isOwner, canWrite } = useRole();
  const { running, run } = useAction();
  const [dialog, setDialog] = useState(null);
  const navigate = useNavigate();

  const isDraft = invoice.status === "draft";
  const isPayable = PAYABLE.includes(invoice.status);
  const closeDialog = () => setDialog(null);

  const setStatus = (status) => async () => {
    onChange(await invoiceApi.setStatus(invoice._id, status));
    toast.success(`Marked as ${status}`);
  };
  const send = async () => {
    onChange(await invoiceApi.send(invoice._id));
    toast.success(`Sent to ${invoice.client.email}`);
  };
  const download = async () => downloadBlob(await invoiceApi.pdf(invoice._id), `${invoice.invoiceNo}.pdf`);
  const copyLink = async () => {
    const { url } = await invoiceApi.paymentLink(invoice._id);
    await copyText(url, "Payment link copied");
  };

  const action = (name, label, handler, variant = "secondary") => (
    <Button variant={variant} loading={running === name} disabled={Boolean(running)} onClick={() => run(name, handler)}>
      {label}
    </Button>
  );

  return (
    <>
      {canWrite && isDraft && (
        <ButtonLink variant="secondary" to={`/invoices/${invoice._id}/edit`}>
          Edit
        </ButtonLink>
      )}
      {action("pdf", "Download PDF", download)}
      {canWrite && isPayable && (
        <>
          {action("link", "Copy payment link", copyLink)}
          <Button variant="secondary" onClick={() => setDialog("reminder")}>
            Write reminder
          </Button>
          {action("send", "Email again", send)}
          {action("paid", "Mark as paid", setStatus("paid"), "primary")}
        </>
      )}
      {canWrite && isDraft && (
        <>
          {action("sent", "Mark as sent", setStatus("sent"))}
          {action("send", "Email to client", send, "primary")}
        </>
      )}
      {canWrite && (isDraft || isPayable) && (
        <Button variant="ghost" onClick={() => setDialog("cancel")}>
          Cancel invoice
        </Button>
      )}
      {isOwner && isDraft && (
        <Button variant="ghost" onClick={() => setDialog("delete")}>
          Delete
        </Button>
      )}

      {dialog === "reminder" && <ReminderModal invoice={invoice} onClose={closeDialog} />}
      {dialog === "cancel" && (
        <ConfirmDialog
          title={`Cancel ${invoice.invoiceNo}?`}
          message="The payment link stops working and the invoice cannot be reopened."
          confirmLabel="Cancel invoice"
          onConfirm={setStatus("cancelled")}
          onClose={closeDialog}
        />
      )}
      {dialog === "delete" && (
        <ConfirmDialog
          title={`Delete ${invoice.invoiceNo}?`}
          message="This draft will be removed permanently."
          confirmLabel="Delete draft"
          onConfirm={async () => {
            await invoiceApi.remove(invoice._id);
            toast.success("Draft deleted");
            navigate("/invoices", { replace: true });
          }}
          onClose={closeDialog}
        />
      )}
    </>
  );
};

export default InvoiceActions;
