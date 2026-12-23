import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ minHeight: "100vh", background: "#070B14", color: "#fff", padding: "32px", fontFamily: "sans-serif" }}>
          <h2 style={{ color: "#00E5FF", fontSize: "20px", marginBottom: "12px" }}>ShadiSnap AI — Screen Error Detected</h2>
          <pre style={{ background: "#0f172a", padding: "16px", borderRadius: "12px", color: "#fda4af", overflowX: "auto" }}>
            {String(this.state.error?.stack || this.state.error)}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);