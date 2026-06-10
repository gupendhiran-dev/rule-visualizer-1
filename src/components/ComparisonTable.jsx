import { CheckCircle2, XCircle } from "lucide-react";

export default function ComparisonTable({ comparison, transactions }) {
  const [a, b] = transactions;
  function cell(val, hl) {
    if (val === "triggered") return <span className="cmp-badge pass"><CheckCircle2 size={11}/> Triggered</span>;
    if (val === "not_triggered") return <span className="cmp-badge fail"><XCircle size={11}/> Not triggered</span>;
    return <span className={hl ? "cmp-hl" : ""}>{val}</span>;
  }
  return (
    <div>
      <div className="cmp-hdr">
        <h3>Side-by-side comparison</h3>
        <div className="cmp-sub">Why two similar transactions produced different outcomes</div>
      </div>
      <table className="cmp-table">
        <thead>
          <tr>
            <th>Step</th>
            <th><div className={`cmp-th-inner ${a.triggered?"green":"red"}`}>{a.triggered?<CheckCircle2 size={12}/>:<XCircle size={12}/>} {a.label}</div></th>
            <th><div className={`cmp-th-inner ${b.triggered?"green":"red"}`}>{b.triggered?<CheckCircle2 size={12}/>:<XCircle size={12}/>} {b.label}</div></th>
          </tr>
        </thead>
        <tbody>
          {comparison.map((row,i) => (
            <tr key={i} className={row.highlight?"hl-row":""}>
              <td className="cmp-field">{row.field}</td>
              <td>{cell(row.a, row.highlight)}</td>
              <td>{cell(row.b, row.highlight)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="cmp-footer">This table immediately explains why two transactions with similar data produced different rule outcomes.</div>
    </div>
  );
}
