const FormError = ({ message }) =>
  message ? (
    <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-danger">
      {message}
    </p>
  ) : null;

export default FormError;
