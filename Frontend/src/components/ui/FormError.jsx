const FormError = ({ message }) =>
  message ? (
    <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2.5 text-sm font-medium text-danger">
      {message}
    </p>
  ) : null;

export default FormError;
