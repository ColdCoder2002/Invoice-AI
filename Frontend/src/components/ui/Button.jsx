import { Link } from "react-router-dom";
import Spinner from "./Spinner.jsx";

const VARIANTS = {
  primary: "bg-brand text-on-brand hover:bg-brand-hover",
  secondary: "border border-line bg-surface hover:border-ink/40",
  danger: "bg-danger text-white hover:opacity-90 dark:text-[#14171c]",
  ghost: "hover:bg-ink/6",
};

export const buttonClass = (variant = "primary", className = "") =>
  `inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`;

const Button = ({ variant, loading = false, disabled, icon: Icon, className, children, ...props }) => (
  <button type="button" disabled={disabled || loading} className={buttonClass(variant, className)} {...props}>
    {loading ? <Spinner className="size-4" /> : Icon && <Icon aria-hidden="true" className="size-4" />}
    {children}
  </button>
);

export const ButtonLink = ({ variant, icon: Icon, className, children, ...props }) => (
  <Link className={buttonClass(variant, className)} {...props}>
    {Icon && <Icon aria-hidden="true" className="size-4" />}
    {children}
  </Link>
);

export default Button;
