import { Ban, Check, Download, Link2, Mail, Pencil, PenLine, Send, Trash2 } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { invoiceApi } from "../../api/invoice.api.js";
import { useAction } from "../../hooks/useAction.js";
import { useRole } from "../../hooks/useRole.js";
import { copyText, downloadBlob } from "../../utils/browser.js";
import Button, { ButtonLink } from "../ui/Button.jsx";
import ConfirmDialog from "../ui/ConfirmDialog.jsx";
import Menu from "../ui/Menu.jsx";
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

  const action = (name, label, icon, handler, variant = "secondary") => (
    <Button
      variant={variant}
      icon={icon}
      loading={running === name}
      disabled={Boolean(running)}
      onClick={() => run(name, handler)}
    >
      {label}
    </Button>
  );

  const menuItems = [
    canWrite && isPayable && { name: "Write reminder", icon: PenLine, onSelect: () => setDialog("reminder") },
    canWrite && isPayable && { name: "Email again", icon: Mail, onSelect: () => run("send", send) },
    canWrite && isDraft && { name: "Mark as sent", icon: Send, onSelect: () => run("sent", setStatus("sent")) },
    canWrite && (isDraft || isPayable) && { name: "Cancel invoice", icon: Ban, danger: true, onSelect: () => setDialog("cancel") },
    isOwner && isDraft && { name: "Delete draft", icon: Trash2, danger: true, onSelect: () => setDialog("delete") },
  ].filter(Boolean);

  return (
    <>
      {canWrite && isPayable && action("paid", "Mark as paid", Check, setStatus("paid"), "primary")}
      {canWrite && isPayable && action("link", "Copy payment link", Link2, copyLink)}
      {canWrite && isDraft && action("send", "Email to client", Mail, send, "primary")}
      {canWrite && isDraft && (
        <ButtonLink variant="secondary" icon={Pencil} to={`/invoices/${invoice._id}/edit`}>
          Edit
        </ButtonLink>
      )}
      {action("pdf", "Download PDF", Download, download)}
      <Menu label="More actions" items={menuItems} />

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
