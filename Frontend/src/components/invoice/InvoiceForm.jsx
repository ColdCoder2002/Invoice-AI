import { useState } from "react";
import { useSubmit } from "../../hooks/useSubmit.js";
import { formatMoney, toDateInput } from "../../utils/format.js";
import Button, { ButtonLink } from "../ui/Button.jsx";
import Field from "../ui/Field.jsx";
import FormError from "../ui/FormError.jsx";
import { Card } from "../ui/Page.jsx";
import ClientPicker from "./ClientPicker.jsx";

const newItem = () => ({ key: crypto.randomUUID(), description: "", quantity: 1, price: "" });
const amountOf = ({ quantity, price }) => (Number(quantity) || 0) * (Number(price) || 0);

const InvoiceForm = ({ invoice, onSave, cancelTo }) => {
  const [client, setClient] = useState(invoice?.client ?? null);
  const [items, setItems] = useState(
    () => invoice?.lineItems.map((item) => ({ ...item, key: item._id })) ?? [newItem()],
  );

  const total = items.reduce((sum, item) => sum + amountOf(item), 0);
  const updateItem = (key, field, value) =>
    setItems((list) => list.map((item) => (item.key === key ? { ...item, [field]: value } : item)));

  const { busy, error, submit } = useSubmit(({ dueDate, notes }) =>
    onSave({
      client: client._id,
      dueDate,
      notes,
      lineItems: items.map(({ description, quantity, price }) => ({
        description,
        quantity: Number(quantity),
        price: Number(price),
      })),
    }),
  );

  return (
    <form onSubmit={submit} className="space-y-5">
      <FormError message={error} />

      <Card className="grid gap-4 p-4 sm:grid-cols-2">
        <ClientPicker selected={client} onSelect={setClient} />
        <Field
          label="Due date"
          name="dueDate"
          type="date"
          defaultValue={invoice ? toDateInput(invoice.dueDate) : ""}
          required
        />
      </Card>

      <Card>
        <h2 className="border-b border-line p-4 font-semibold">Items</h2>
        <ul className="divide-y divide-line">
          {items.map((item, index) => (
            <li key={item.key} className="grid grid-cols-6 items-end gap-3 p-4 sm:grid-cols-12">
              <Field
                label="Description"
                className="col-span-6 sm:col-span-5"
                value={item.description}
                maxLength={500}
                onChange={(event) => updateItem(item.key, "description", event.target.value)}
                required
              />
              <Field
                label="Qty"
                type="number"
                min="1"
                step="any"
                className="col-span-2"
                value={item.quantity}
                onChange={(event) => updateItem(item.key, "quantity", event.target.value)}
                required
              />
              <Field
                label="Price (₹)"
                type="number"
                min="0"
                step="0.01"
                className="col-span-4 sm:col-span-2"
                value={item.price}
                onChange={(event) => updateItem(item.key, "price", event.target.value)}
                required
              />
              <p className="col-span-3 self-center text-sm tabular-nums sm:col-span-2 sm:pt-6 sm:text-right">
                {formatMoney(amountOf(item))}
              </p>
              <Button
                variant="ghost"
                className="col-span-3 px-2 sm:col-span-1"
                aria-label={`Remove item ${index + 1}`}
                disabled={items.length === 1}
                onClick={() => setItems((list) => list.filter(({ key }) => key !== item.key))}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line p-4">
          <Button variant="secondary" disabled={items.length >= 100} onClick={() => setItems((list) => [...list, newItem()])}>
            Add item
          </Button>
          <p className="text-lg font-semibold tabular-nums">Total {formatMoney(total)}</p>
        </div>
      </Card>

      <Card className="p-4">
        <Field
          as="textarea"
          label="Notes (shown on the invoice)"
          name="notes"
          rows={3}
          maxLength={2000}
          defaultValue={invoice?.notes ?? ""}
        />
      </Card>

      <div className="flex justify-end gap-2">
        <ButtonLink variant="secondary" to={cancelTo}>
          Cancel
        </ButtonLink>
        <Button type="submit" loading={busy}>
          {invoice ? "Save changes" : "Create invoice"}
        </Button>
      </div>
    </form>
  );
};

export default InvoiceForm;
