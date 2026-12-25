import PDFDocument from "pdfkit";

const formatMoney = (value) =>
  `Rs. ${Number(value).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

const addressLines = (address) => {
  if (!address) return [];
  const cityLine = [address.city, address.state, address.pincode].filter(Boolean).join(", ");
  return [address.street, cityLine].filter(Boolean);
};

const LEFT = 50;
const RIGHT = 545;
const COLUMNS = { description: 50, quantity: 300, price: 360, amount: 455 };

const drawTableHeader = (doc, y) => {
  doc.font("Helvetica-Bold").fontSize(10).fillColor("#334155");
  doc.text("Description", COLUMNS.description, y);
  doc.text("Qty", COLUMNS.quantity, y, { width: 50, align: "right" });
  doc.text("Price", COLUMNS.price, y, { width: 85, align: "right" });
  doc.text("Amount", COLUMNS.amount, y, { width: 90, align: "right" });
  doc.moveTo(LEFT, y + 16).lineTo(RIGHT, y + 16).strokeColor("#cbd5e1").stroke();
  doc.font("Helvetica").fillColor("#0f172a");
  return y + 26;
};

// Buffer return karta hai, taaki download aur email attachment dono mein use ho sake
export const buildInvoicePdf = (invoice, org) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50, info: { Title: invoice.invoiceNo } });
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const client = invoice.client;

    doc.font("Helvetica-Bold").fontSize(18).fillColor("#0f172a").text(org.name, LEFT, 50, { width: 300 });
    doc.font("Helvetica").fontSize(9).fillColor("#475569");
    [...addressLines(org.address), org.email, org.gstin && `GSTIN: ${org.gstin}`]
      .filter(Boolean)
      .forEach((line) => doc.text(line, { width: 300 }));
    const orgBottom = doc.y;

    doc.font("Helvetica-Bold").fontSize(20).fillColor("#14171c").text("INVOICE", 345, 50, { width: 200, align: "right" });
    doc.font("Helvetica").fontSize(10).fillColor("#334155");
    doc.text(invoice.invoiceNo, 345, 76, { width: 200, align: "right" });
    doc.text(`Issued: ${formatDate(invoice.createdAt)}`, { width: 200, align: "right" });
    doc.text(`Due: ${formatDate(invoice.dueDate)}`, { width: 200, align: "right" });
    doc.text(`Status: ${invoice.status.toUpperCase()}`, { width: 200, align: "right" });

    doc.font("Helvetica-Bold").fontSize(10).fillColor("#0f172a");
    doc.text("Bill to", LEFT, Math.max(orgBottom, doc.y) + 25);
    doc.font("Helvetica").fillColor("#334155");
    [client.name, client.contactPerson, client.email, ...addressLines(client.address), client.gstin && `GSTIN: ${client.gstin}`]
      .filter(Boolean)
      .forEach((line) => doc.text(line, { width: 300 }));

    let y = drawTableHeader(doc, doc.y + 25);

    for (const item of invoice.lineItems) {
      const rowHeight = Math.max(doc.heightOfString(item.description, { width: 240 }), 12) + 10;
      if (y + rowHeight > 740) {
        doc.addPage();
        y = drawTableHeader(doc, 50);
      }
      doc.text(item.description, COLUMNS.description, y, { width: 240 });
      doc.text(String(item.quantity), COLUMNS.quantity, y, { width: 50, align: "right" });
      doc.text(formatMoney(item.price), COLUMNS.price, y, { width: 85, align: "right" });
      doc.text(formatMoney(item.quantity * item.price), COLUMNS.amount, y, { width: 90, align: "right" });
      y += rowHeight;
    }

    if (y > 690) {
      doc.addPage();
      y = 50;
    }
    doc.moveTo(LEFT, y).lineTo(RIGHT, y).strokeColor("#cbd5e1").stroke();
    doc.font("Helvetica-Bold").fontSize(12).text("Total", 330, y + 12);
    doc.text(formatMoney(invoice.totalAmount), 395, y + 12, { width: 150, align: "right" });

    if (invoice.notes) {
      doc.font("Helvetica-Bold").fontSize(10).text("Notes", LEFT, y + 50);
      doc.font("Helvetica").fillColor("#475569").text(invoice.notes, { width: 495 });
    }

    doc.end();
  });
