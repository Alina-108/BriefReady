import { Component } from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

/**
 * Top-level ErrorBoundary so unexpected runtime issues never show a blank screen.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  handleRecover = () => {
    try {
      sessionStorage.removeItem('briefready_session_v3');
    } catch {
      // ignore storage errors
    }
    this.setState({ hasError: false });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto flex min-h-[70vh] max-w-xl items-center justify-center px-4 py-12">
          <div className="card p-8 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </span>
            <h1 className="mt-4 font-heading text-xl font-bold text-ink">
              Something unexpected happened
            </h1>
            <p className="mt-2 text-sm text-ink-secondary">
              BriefReady ran into a display error. Click below to reset the page cleanly and
              continue.
            </p>
            <button
              type="button"
              onClick={this.handleRecover}
              className="btn-primary mt-6 px-5 py-2.5 text-sm"
            >
              <RotateCcw className="h-4 w-4" />
              Return to Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
