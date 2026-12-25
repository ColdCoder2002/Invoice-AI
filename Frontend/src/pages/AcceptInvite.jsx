import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";
import { authApi } from "../api/auth.api.js";
import AuthCard from "../components/layout/AuthCard.jsx";
import Button from "../components/ui/Button.jsx";
import Field from "../components/ui/Field.jsx";
import FormError from "../components/ui/FormError.jsx";
import { useSubmit } from "../hooks/useSubmit.js";
import { PASSWORD_HINT } from "../utils/constants.js";

const AcceptInvite = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { busy, error, submit } = useSubmit(async (form) => {
    const { email } = await authApi.acceptInvite({ ...form, token });
    toast.success("Account created. Log in to continue.");
    navigate("/login", { state: { email } });
  });

  return (
    <AuthCard title="Join your team" subtitle="Set your name and password to accept the invite.">
      <form onSubmit={submit} className="space-y-4">
        <FormError message={error} />
        <Field label="Full name" name="name" autoComplete="name" minLength={3} required />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          hint={PASSWORD_HINT}
          required
        />
        <Button type="submit" loading={busy} className="w-full">
          Join team
        </Button>
      </form>
    </AuthCard>
  );
};

export default AcceptInvite;
