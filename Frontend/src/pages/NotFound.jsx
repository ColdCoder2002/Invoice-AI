import { Link } from "react-router-dom";

const NotFound = () => (
  <main className="grid min-h-screen place-items-center p-6 text-center">
    <div>
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-muted">The page you opened does not exist or has moved.</p>
      <Link to="/" className="mt-4 inline-block font-medium text-brand underline">
        Go to dashboard
      </Link>
    </div>
  </main>
);

export default NotFound;
