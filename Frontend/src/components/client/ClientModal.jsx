import toast from "react-hot-toast";
import { clientApi } from "../../api/client.api.js";
import { useSubmit } from "../../hooks/useSubmit.js";
import Button from "../ui/Button.jsx";
import Field from "../ui/Field.jsx";
import FormError from "../ui/FormError.jsx";
import Modal from "../ui/Modal.jsx";

const ClientModal = ({ client, onSaved, onClose }) => {
  const { busy, error, submit } = useSubmit(async ({ street, city, state, pincode, ...form }) => {
    const body = { ...form, gstin: form.gstin.toUpperCase(), address: { street, city, state, pincode } };
    await (client ? clientApi.update(client._id, body) : clientApi.create(body));
    toast.success(client ? "Client updated" : "Client added");
    onSaved();
    onClose();
  });
  const value = (field) => client?.[field] ?? "";
  const address = (field) => client?.address?.[field] ?? "";

  return (
    <Modal title={client ? "Edit client" : "Add client"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <FormError message={error} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" name="name" defaultValue={value("name")} minLength={2} required />
          <Field label="Email" name="email" type="email" defaultValue={value("email")} required />
          <Field label="Phone" name="phone" type="tel" defaultValue={value("phone")} hint="10 digits, without +91" />
          <Field label="Contact person" name="contactPerson" defaultValue={value("contactPerson")} />
          <Field label="GSTIN" name="gstin" defaultValue={value("gstin")} maxLength={15} />
          <Field label="Street" name="street" defaultValue={address("street")} />
          <Field label="City" name="city" defaultValue={address("city")} />
          <Field label="State" name="state" defaultValue={address("state")} />
          <Field label="Pincode" name="pincode" inputMode="numeric" defaultValue={address("pincode")} />
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Go back
          </Button>
          <Button type="submit" loading={busy}>
            {client ? "Save changes" : "Add client"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ClientModal;
