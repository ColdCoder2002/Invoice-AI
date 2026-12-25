const Spinner = ({ className = "size-5" }) => (
  <span
    aria-hidden="true"
    className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
  />
);

export const PageSpinner = () => (
  <div role="status" className="grid min-h-60 place-items-center text-brand">
    <Spinner className="size-7" />
    <span className="sr-only">Loading</span>
  </div>
);

export default Spinner;
