import { Link } from "react-router-dom";
import AuthCard from "../components/layout/AuthCard.jsx";
import Button from "../components/ui/Button.jsx";
import Field from "../components/ui/Field.jsx";
import FormError from "../components/ui/FormError.jsx";
import { useSubmit } from "../hooks/useSubmit.js";
import { useAuthStore } from "../store/authStore.js";
import { PASSWORD_HINT } from "../utils/constants.js";

const Register = () => {
  const register = useAuthStore((state) => state.register);
  const { busy, error, submit } = useSubmit(register);

  return (
    <AuthCard
      title="Create your account"
      subtitle="Free for up to 10 invoices a month."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold underline decoration-accent decoration-2 underline-offset-4">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <FormError message={error} />
        <Field label="Full name" name="name" autoComplete="name" minLength={3} required />
        <Field label="Email" name="email" type="email" autoComplete="email" required />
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
          Create account
        </Button>
      </form>
    </AuthCard>
  );
};

export default Register;
