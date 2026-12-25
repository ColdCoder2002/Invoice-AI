import { Link, useLocation } from "react-router-dom";
import AuthCard from "../components/layout/AuthCard.jsx";
import Button from "../components/ui/Button.jsx";
import Field from "../components/ui/Field.jsx";
import FormError from "../components/ui/FormError.jsx";
import { useSubmit } from "../hooks/useSubmit.js";
import { useAuthStore } from "../store/authStore.js";

const Login = () => {
  const login = useAuthStore((state) => state.login);
  const { state } = useLocation();
  const { busy, error, submit } = useSubmit(login);

  return (
    <AuthCard
      title="Log in"
      subtitle="Manage your invoices and payments."
      footer={
        <>
          New here?{" "}
          <Link to="/register" className="font-semibold underline decoration-accent decoration-2 underline-offset-4">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <FormError message={error} />
        <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={state?.email} required />
        <Field label="Password" name="password" type="password" autoComplete="current-password" required />
        <Button type="submit" loading={busy} className="w-full">
          Log in
        </Button>
      </form>
    </AuthCard>
  );
};

export default Login;
