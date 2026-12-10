import { Component, type ReactNode } from "react";
import { ErrorState } from "./kit";
export class ErrorBoundary extends Component<{ children: ReactNode }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() { return { err: true }; }
  render() { return this.state.err ? <div className="p-8"><ErrorState title="Something went wrong">Reload the page. If it keeps happening, contact support.</ErrorState></div> : this.props.children; }
}
