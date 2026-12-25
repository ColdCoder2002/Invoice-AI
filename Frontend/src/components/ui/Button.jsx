import { Link } from "react-router-dom";
import Spinner from "./Spinner.jsx";

const VARIANTS = {
  primary: "bg-brand text-white hover:bg-brand-dark",
  secondary: "border border-line bg-white hover:bg-canvas",
  danger: "bg-danger text-white hover:brightness-90",
  ghost: "text-brand hover:bg-brand-soft",
};

const classes = (variant, className) =>
  `inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${className}`;

const Button = ({ variant = "primary", loading = false, disabled, className = "", children, ...props }) => (
  <button type="button" disabled={disabled || loading} className={classes(variant, className)} {...props}>
    {loading && <Spinner className="size-4" />}
    {children}
  </button>
);

export const ButtonLink = ({ variant = "primary", className = "", ...props }) => (
  <Link className={classes(variant, className)} {...props} />
);

export default Button;
