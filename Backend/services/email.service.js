import { getTransporter, isMailConfigured } from "../config/mail.js";
import ApiError from "../utils/ApiError.js";

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// Object isliye, taaki tests mein sendMail ko mock kiya ja sake
export const mailer = {
  async send(message) {
    if (!isMailConfigured()) throw new ApiError(503, "Email service is not configured");
    try {
      return await getTransporter().sendMail({ from: process.env.MAIL_FROM, ...message });
    } catch (error) {
      throw new ApiError(502, "Email could not be sent, please try again", { cause: error });
    }
  },
};

export const sendInvoiceEmail = ({ invoice, org, pdf }) => {
  const total = invoice.totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 });
  const due = new Date(invoice.dueDate).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" });
  const payButton = invoice.paymentLinkUrl
    ? `<p><a href="${escapeHtml(invoice.paymentLinkUrl)}">Pay online</a></p>`
    : "";

  return mailer.send({
    to: invoice.client.email,
    replyTo: org.email || undefined,
    subject: `Invoice ${invoice.invoiceNo} from ${org.name}`,
    html: `
      <p>Hi ${escapeHtml(invoice.client.contactPerson || invoice.client.name)},</p>
      <p>Please find attached invoice <strong>${invoice.invoiceNo}</strong> for
      <strong>₹${total}</strong>, due on ${due}.</p>
      ${payButton}
      <p>Regards,<br>${escapeHtml(org.name)}</p>`,
    attachments: [{ filename: `${invoice.invoiceNo}.pdf`, content: pdf }],
  });
};

export const sendInviteEmail = ({ to, orgName, role, inviteUrl }) =>
  mailer.send({
    to,
    subject: `Join ${orgName} on InvoiceFlow`,
    html: `
      <p>You have been invited to join <strong>${escapeHtml(orgName)}</strong> as a ${role}.</p>
      <p><a href="${escapeHtml(inviteUrl)}">Accept the invite</a> (valid for 7 days)</p>`,
  });
