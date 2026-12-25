import { Component } from "react";
import Button from "./Button.jsx";

// Render error pe blank screen ki jagah message. Error boundary abhi bhi class component hi hota hai
class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main role="alert" className="grid min-h-screen place-items-center p-6 text-center">
        <div>
          <h1 className="text-xl font-semibold">This page could not be shown</h1>
          <p className="mt-2 mb-4 text-sm text-muted">Reload to try again. Your saved data is safe.</p>
          <Button onClick={() => window.location.reload()}>Reload page</Button>
        </div>
      </main>
    );
  }
}

export default ErrorBoundary;
