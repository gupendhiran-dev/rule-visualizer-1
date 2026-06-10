import { Sparkles, AlertTriangle, Wrench, XCircle } from "lucide-react";

export default function RootCausePanel({ rootCause }) {
  return (
    <div className="rc-wrap">
      <div>
        <div className="rc-sec-hdr"><XCircle size={13}/> Failed condition</div>
        <div className="rc-code">{rootCause.failedCondition}</div>
      </div>
      <div className="rc-grid">
        {rootCause.inputValue && <div className="rc-card"><div className="rc-card-lbl">Input value</div><div className="rc-card-val mono">{rootCause.inputValue}</div></div>}
        {rootCause.normalizedValue && <div className="rc-card"><div className="rc-card-lbl">Normalized value</div><div className="rc-card-val mono">{rootCause.normalizedValue}</div></div>}
        {rootCause.scoreReturned && <div className="rc-card fail"><div className="rc-card-lbl">Score returned</div><div className="rc-card-val red">{rootCause.scoreReturned}</div></div>}
        {rootCause.requiredThreshold && <div className="rc-card"><div className="rc-card-lbl">Required threshold</div><div className="rc-card-val">{rootCause.requiredThreshold}</div></div>}
        {rootCause.availableFact && <div className="rc-card warn"><div className="rc-card-lbl">Available fact (unused)</div><div className="rc-card-val mono orange">{rootCause.availableFact}</div></div>}
      </div>
      <div>
        <div className="rc-sec-hdr"><AlertTriangle size={13}/> Why the rule did not trigger</div>
        <div className="rc-explain">{rootCause.explanation}</div>
      </div>
      <div className="rc-ai">
        <div className="rc-ai-hdr">
          <Sparkles size={14}/> AI-Assisted Suggestion
          <span className="rc-ai-badge">Auto-detected</span>
        </div>
        <p className="rc-ai-body">{rootCause.suggestion}</p>
        {rootCause.suggestedFix && (
          <>
            <div className="rc-ai-fix-lbl"><Wrench size={12}/> Suggested rule fix</div>
            <pre className="rc-ai-code">{rootCause.suggestedFix}</pre>
          </>
        )}
      </div>
      <div className="rc-impact">
        <div className="rc-impact-col">
          <div className="rc-impact-lbl">Before this tool</div>
          <div className="rc-impact-val">Hours of manual investigation</div>
        </div>
        <div className="rc-impact-arrow">→</div>
        <div className="rc-impact-col">
          <div className="rc-impact-lbl">With Rule Visualizer</div>
          <div className="rc-impact-val green">Root cause in seconds</div>
        </div>
      </div>
    </div>
  );
}
