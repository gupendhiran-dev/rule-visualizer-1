import { Database, AlertCircle } from "lucide-react";

export default function FactInspector({ facts }) {
  const entries = Object.entries(facts);
  const missing = entries.filter(([,v]) => v === "NOT FOUND");
  const present = entries.filter(([,v]) => v !== "NOT FOUND");
  return (
    <div>
      <div className="fact-hdr">
        <Database size={13}/> Facts available during evaluation
        <span className="fact-count">{present.length} facts</span>
      </div>
      {missing.length > 0 && (
        <div className="fact-missing-banner">
          <AlertCircle size={14} style={{flexShrink:0,marginTop:1}}/>
          <div>
            <strong>Missing fact{missing.length>1?"s":""}:</strong>{" "}
            {missing.map(([k]) => <code key={k}>{k}</code>).reduce((a,b)=>[a,", ",b])}
            {" "}— referenced by the rule but not present in this transaction.
          </div>
        </div>
      )}
      <div className="fact-grid">
        {present.map(([k,v]) => (
          <div key={k} className="fact-card">
            <div className="fact-key">{k}</div>
            <div className="fact-value">{v}</div>
          </div>
        ))}
        {missing.map(([k]) => (
          <div key={k} className="fact-card missing">
            <div className="fact-key">{k}</div>
            <div className="fact-value missing">NOT FOUND</div>
          </div>
        ))}
      </div>
    </div>
  );
}
