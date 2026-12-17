"use client";

import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

/**
 * Izolovani React Error Boundary za teške vizualne widgete (mape, CAD blueprint,
 * Recharts grafikoni, velike tabele) kako pad jednog widgeta ne bi srušio cijelu stranicu.
 */
export class WidgetErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "Neočekivana greška pri prikazu komponente.",
    };
  }

  componentDidCatch(error, info) {
    console.error(`[WidgetErrorBoundary:${this.props.name || "Widget"}]`, error, info?.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: "" });
    if (typeof this.props.onReset === "function") {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 rounded-xl border border-rose-500/25 bg-[var(--surface-card)] text-center space-y-2.5">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {this.props.fallbackTitle || "Greška pri učitavanju prikaza"}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-500 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Pokušaj ponovo
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
