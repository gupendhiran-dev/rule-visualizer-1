import { useState } from "react";
import { Search, GitBranch, AlertCircle, ChevronRight } from "lucide-react";

export default function LandingPage({ onLoad, scenarios }) {
  const [inputVal, setInputVal] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleLoad() {
    if (!inputVal.trim()) { setError("Please enter a Transaction ID"); return; }
    setLoading(true);
    setTimeout(() => {
      const ok = onLoad(inputVal);
      if (!ok) { setError("Transaction ID not found. Try one of the examples below."); }
      setLoading(false);
    }, 600);
  }

  function handleKey(e) { if (e.key === "Enter") handleLoad(); }

  function useExample(id) {
    setInputVal(id);
    setError("");
    setTimeout(() => {
      setLoading(true);
      setTimeout(() => { onLoad(id); setLoading(false); }, 600);
    }, 100);
  }

  return (
    <div>
      <div className="topbar">
        <div className="topbar-crumb">
          <span className="crumb-current">Rule Execution Visualizer</span>
        </div>
      </div>
      <div className="landing-wrap">
        <div className="landing-card">
          <div className="landing-card-header">
            <div className="landing-card-header-inner">
              <div className="landing-card-icon">
                <GitBranch size={22} color="white" />
              </div>
              <div>
                <h1>Rule Execution Visualizer</h1>
                <p>Jumio Admin Portal · Hackathon 2026</p>
              </div>
            </div>
          </div>
          <div className="landing-card-body">
            <p className="landing-desc">
              Enter a Transaction ID to see a step-by-step breakdown of how rules were evaluated — 
              which conditions passed, which failed, and exactly why. Reduce troubleshooting time 
              from hours to seconds.
            </p>

            <label className="form-label">Transaction ID</label>
            <div className="form-row">
              <input
                className="form-input"
                placeholder="e.g. 0ea63209-cd6d-4a64-9ee3-017b751b04f1"
                value={inputVal}
                onChange={e => { setInputVal(e.target.value); setError(""); }}
                onKeyDown={handleKey}
              />
              <button className="btn btn-primary" onClick={handleLoad} disabled={loading}>
                {loading ? "Loading…" : <><Search size={14} /> Load</>}
              </button>
            </div>
            {error && (
              <div className="form-error"><AlertCircle size={13} />{error}</div>
            )}

            <div className="landing-divider" />

            <div className="example-label">Example transactions</div>
            <div className="example-list">
              {scenarios.map(s => s.transactions.map(t => (
                <div key={t.id} className="example-row" onClick={() => useExample(t.id)}>
                  <div className={`example-dot ${t.triggered ? "green" : "red"}`} />
                  <div className="example-info">
                    <div className="example-txn-id">{t.id}</div>
                    <div className="example-txn-name">{s.title} — {t.label}</div>
                  </div>
                  <span className={`example-tag ${t.triggered ? "pass" : "fail"}`}>
                    {t.triggered ? "Triggered" : "Not triggered"}
                  </span>
                  <ChevronRight size={13} color="#9ca3af" />
                </div>
              )))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
