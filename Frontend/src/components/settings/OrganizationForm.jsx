import toast from "react-hot-toast";
import { settingsApi } from "../../api/settings.api.js";
import { useSubmit } from "../../hooks/useSubmit.js";
import { useAuthStore } from "../../store/authStore.js";
import Button from "../ui/Button.jsx";
import Field from "../ui/Field.jsx";
import FormError from "../ui/FormError.jsx";
import { Card } from "../ui/Page.jsx";

const OrganizationForm = ({ readOnly }) => {
  const org = useAuthStore((state) => state.user.org);
  const setOrg = useAuthStore((state) => state.setOrg);
  const { busy, error, submit } = useSubmit(async ({ street, city, state, pincode, ...form }) => {
    setOrg(
      await settingsApi.updateOrganization({
        ...form,
        gstin: form.gstin.toUpperCase(),
        address: { street, city, state, pincode },
      }),
    );
    toast.success("Business details saved");
  });

  return (
    <Card className="p-4">
      <h2 className="font-semibold">Business details</h2>
      <p className="mb-4 text-sm text-muted">Shown at the top of every invoice PDF.</p>
      <form onSubmit={submit}>
        <FormError message={error} />
        <fieldset disabled={readOnly} className="grid gap-4 sm:grid-cols-2">
          <Field label="Business name" name="name" defaultValue={org.name} minLength={2} maxLength={100} required />
          <Field label="Billing email" name="email" type="email" defaultValue={org.email} />
          <Field label="GSTIN" name="gstin" defaultValue={org.gstin} maxLength={15} />
          <Field label="Street" name="street" defaultValue={org.address?.street} />
          <Field label="City" name="city" defaultValue={org.address?.city} />
          <Field label="State" name="state" defaultValue={org.address?.state} />
          <Field label="Pincode" name="pincode" inputMode="numeric" defaultValue={org.address?.pincode} />
        </fieldset>
        {!readOnly && (
          <Button type="submit" loading={busy} className="mt-4">
            Save details
          </Button>
        )}
      </form>
    </Card>
  );
};

export default OrganizationForm;
