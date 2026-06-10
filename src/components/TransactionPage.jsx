import { useState, useEffect } from "react";
import { CheckCircle2, XCircle, Clock, Database, Code2, BarChart3, Sparkles, RotateCcw, Play } from "lucide-react";
import ExecutionTimeline from "./ExecutionTimeline";
import FactInspector from "./FactInspector";
import ComparisonTable from "./ComparisonTable";
import RootCausePanel from "./RootCausePanel";

export default function TransactionPage({ scenario, transaction, onSwitchTransaction, onHome }) {
  const [activeTab, setActiveTab] = useState("timeline");
  useEffect(() => { setActiveTab("timeline"); }, [transaction.id]);

  const passCount = transaction.steps.filter(s => s.status === "pass").length;
  const failCount = transaction.steps.filter(s => s.status === "fail").length;
  const failStep = transaction.steps.find(s => s.status === "fail");

  const riskScore = transaction.finalScore;
  const riskLevel = riskScore >= 70 ? "high" : riskScore >= 30 ? "medium" : "low";
  const riskPct = (riskScore / 100) * 100;

  return (
    <div>
      {/* Top bar */}
      <div className="topbar">
        <div className="topbar-crumb">
          <span className="crumb-link" onClick={onHome}>Explorer</span>
          <span className="crumb-sep">/</span>
          <span className="crumb-current">{transaction.id}</span>
        </div>
        <div className="topbar-actions">
          <button className="btn btn-outline btn-sm">Select Feedback Status</button>
          <button className="btn btn-outline btn-sm">Select Feedback Reason</button>
          <button className="btn btn-primary btn-sm" disabled>Submit</button>
        </div>
      </div>

      <div className="txn-page-body">
        <div className="txn-layout">

          {/* ── Left panel ── */}
          <div className="txn-left">
            <div className="info-card">
              <div className="info-card-title">Identity Transaction</div>
              <div className="info-row">
                <div className="info-row-label">Workflow Key</div>
                <div className="info-row-val">{scenario.ticket}</div>
              </div>
              <div className="info-row">
                <div className="info-row-label">Ruleset</div>
                <div className="info-row-val">{scenario.ruleset}</div>
              </div>
              <div className="info-row">
                <div className="info-row-label">Transaction ID</div>
                <div className="info-row-val mono">{transaction.id.slice(0, 18)}…</div>
              </div>
              <div className="info-divider" />
              {scenario.transactions.map(t => (
                <div
                  key={t.id}
                  className={`capability-item ${t.id === transaction.id ? "active" : ""}`}
                  onClick={() => onSwitchTransaction(t)}
                >
                  <div className={`cap-dot ${t.triggered ? "green" : "red"}`} />
                  <div className="cap-name">{t.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Main content ── */}
          <div className="txn-main">

            {/* Summary card */}
            <div className="card">
              <div className="card-header">
                <div className="card-header-title">
                  Transaction Summary
                  <span className={`risk-badge ${riskLevel}`}>
                    {transaction.triggered ? <CheckCircle2 size={12}/> : <XCircle size={12}/>}
                    {riskScore}
                  </span>
                </div>
                <div className="rules-pill">
                  {scenario.transactions.filter(t => t.triggered).length} Rule{scenario.transactions.filter(t => t.triggered).length !== 1 ? "s" : ""} Triggered
                </div>
              </div>
              <div className="card-body-grid">
                <div>
                  <div className="field-label">Transaction ID</div>
                  <div className="field-val mono">{transaction.id}</div>
                </div>
                <div>
                  <div className="field-label">Summary</div>
                  <div className="field-val muted">
                    {transaction.triggered
                      ? "Rule triggered successfully. Risk score adjusted."
                      : `The rule did not trigger. ${failStep ? `Failed at: ${failStep.condition}` : ""}`}
                  </div>
                </div>
                <div>
                  <div className="field-label">Rule</div>
                  <div className="field-val">{scenario.ruleName}</div>
                </div>
                <div>
                  <div className="field-label">Risk</div>
                  <div className="risk-gauge-wrap">
                    <div className="risk-gauge-bar-outer">
                      <div className="risk-gauge-pip" style={{ left: `${riskPct}%` }} />
                    </div>
                    <div className="risk-gauge-labels">
                      <span>0</span><span>29</span><span>70</span><span>100</span>
                    </div>
                  </div>
                </div>
              </div>
              {transaction.scoreBreakdown && (
                <div style={{padding:"0 16px 14px"}}>
                  <div className="score-breakdown">
                    <span>Base score:</span>
                    <span className="score-base">{transaction.scoreBreakdown.base}</span>
                    <span>Adjustment:</span>
                    <span className="score-adj">{transaction.scoreBreakdown.adjustment}</span>
                    <span>Final score:</span>
                    <span className="score-final">{transaction.scoreBreakdown.final}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Metrics */}
            <div className="metrics-row">
              <div className="metric-card">
                <div className="metric-lbl"><CheckCircle2 size={12} style={{color:"var(--green)"}}/> Passed</div>
                <div className={`metric-val ${passCount > 0 ? "green" : "muted"}`}>{passCount}</div>
              </div>
              <div className="metric-card">
                <div className="metric-lbl"><XCircle size={12} style={{color:"var(--red)"}}/> Failed</div>
                <div className={`metric-val ${failCount > 0 ? "red" : "muted"}`}>{failCount}</div>
              </div>
              <div className="metric-card">
                <div className="metric-lbl"><BarChart3 size={12}/> Risk Score</div>
                <div className={`metric-val ${riskLevel === "high" ? "red" : riskLevel === "medium" ? "" : "green"}`}>{riskScore}</div>
              </div>
              <div className="metric-card">
                <div className="metric-lbl"><Clock size={12}/> Total Steps</div>
                <div className="metric-val muted">{transaction.steps.length}</div>
              </div>
            </div>

            {/* Rule execution card */}
            <div className="card">
              <div className="card-header">
                <div className="card-header-title">
                  Rule Execution — {scenario.ruleName}
                  <span className={`risk-badge ${transaction.triggered ? "low" : "high"}`}>
                    {transaction.triggered ? "TRIGGERED" : "NOT TRIGGERED"}
                  </span>
                </div>
              </div>

              {!transaction.triggered && (
                <div style={{padding:"12px 16px 0"}}>
                  <div className="before-callout">
                    <div className="before-callout-hdr">
                      <Clock size={13}/> What support saw before this tool existed:
                    </div>
                    <div className="before-callout-log">
                      <span className="log-key">"rulesMatched"</span>: <span className="log-val">[]</span>
                      <br/><span className="log-comment">// No further detail. Root cause unknown. Hours of investigation required.</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="tabs">
                <button className={`tab ${activeTab==="timeline"?"active":""}`} onClick={()=>setActiveTab("timeline")}>
                  <Clock size={13}/> Execution Timeline
                </button>
                <button className={`tab ${activeTab==="facts"?"active":""}`} onClick={()=>setActiveTab("facts")}>
                  <Database size={13}/> Fact Inspector
                </button>
                <button className={`tab ${activeTab==="rule"?"active":""}`} onClick={()=>setActiveTab("rule")}>
                  <Code2 size={13}/> Rule Code
                </button>
                <button className={`tab ${activeTab==="compare"?"active":""}`} onClick={()=>setActiveTab("compare")}>
                  <BarChart3 size={13}/> Compare
                </button>
                {!transaction.triggered && transaction.rootCause && (
                  <button className={`tab ai-tab ${activeTab==="rootcause"?"active":""}`} onClick={()=>setActiveTab("rootcause")}>
                    <Sparkles size={13}/> Root Cause & Fix
                  </button>
                )}
              </div>

              <div className="tab-panel">
                {activeTab==="timeline" && <ExecutionTimeline steps={transaction.steps} triggered={transaction.triggered}/>}
                {activeTab==="facts" && <FactInspector facts={transaction.facts}/>}
                {activeTab==="rule" && (
                  <div className="rulecode-panel">
                    <div className="rulecode-hdr">
                      <Code2 size={14}/> {scenario.ruleName}
                      <span className="rulecode-badge">{scenario.ruleset}</span>
                    </div>
                    <pre className="rulecode-pre">{scenario.ruleCode}</pre>
                  </div>
                )}
                {activeTab==="compare" && <ComparisonTable comparison={scenario.comparison} transactions={scenario.transactions}/>}
                {activeTab==="rootcause" && transaction.rootCause && <RootCausePanel rootCause={transaction.rootCause}/>}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
