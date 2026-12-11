import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // Later this can be reported to the backend and logged in CloudWatch
    console.error("Unexpected UI error:", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="ch-auth">
        <div className="ch-auth-card text-center">
          <h1 className="h4 mb-2">Something went wrong</h1>
          <p className="text-secondary">
            An unexpected error occurred. Reloading usually fixes it.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => window.location.assign("/")}
          >
            Reload CompeteHub
          </button>
        </div>
      </div>
    );
  }
}
