import { useState, useEffect } from "react";
import { CheckCircle2, XCircle, RotateCcw, Play } from "lucide-react";

export default function ExecutionTimeline({ steps, triggered }) {
  const [visible, setVisible] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => { setVisible(steps.length); setPlaying(false); }, [steps]);

  function replay() {
    setVisible(0); setPlaying(true);
  }

  useEffect(() => {
    if (!playing) return;
    if (visible >= steps.length) { setPlaying(false); return; }
    const t = setTimeout(() => setVisible(v => v + 1), 320);
    return () => clearTimeout(t);
  }, [playing, visible, steps.length]);

  const failIdx = steps.findIndex(s => s.status === "fail");
  const done = visible >= steps.length;

  return (
    <div>
      <div className="tl-toolbar">
        <span className="tl-toolbar-label">Step-by-step evaluation</span>
        {!playing
          ? <button className="tl-replay-btn" onClick={replay}>{done ? <><RotateCcw size={12}/> Replay</> : <><Play size={12}/> Play</>}</button>
          : <span className="tl-running">Evaluating…</span>
        }
      </div>
      <div className="tl-steps">
        {steps.map((step, i) => {
          const isVisible = i < visible;
          const isFail = step.status === "fail";
          const isLast = i === steps.length - 1;
          return (
            <div key={step.id} className={`tl-step ${isVisible ? "visible" : ""}`}>
              <div className="tl-connector">
                <div className={`tl-dot ${isFail ? "fail" : "pass"}`}>
                  {isFail ? <XCircle size={13}/> : <CheckCircle2 size={13}/>}
                </div>
                {!isLast && <div className="tl-line"/>}
              </div>
              <div className="tl-body">
                <div className="tl-cond">{step.condition}</div>
                <div className={`tl-detail ${isFail ? "fail" : ""}`}>{step.detail}</div>
                {step.score !== undefined && (
                  <div className="score-bar-wrap">
                    <div className="score-bar-track">
                      <div className={`score-bar-fill ${step.score >= step.threshold ? "pass" : "fail"}`} style={{width: isVisible ? `${step.score}%` : "0%"}}/>
                      <div className="score-thresh" style={{left:`${step.threshold}%`}}>threshold {step.threshold}%</div>
                    </div>
                    <span className={`score-val ${step.score >= step.threshold ? "pass" : "fail"}`}>{step.score}%</span>
                  </div>
                )}
              </div>
              <div className="tl-badge-col">
                <span className={`tl-badge ${isFail ? "fail" : "pass"}`}>{isFail ? "FAIL" : "PASS"}</span>
              </div>
            </div>
          );
        })}
      </div>
      {done && (
        <div className={`tl-result ${triggered ? "pass" : "fail"}`}>
          {triggered
            ? <><CheckCircle2 size={15}/> Rule triggered — all {steps.length} conditions satisfied</>
            : <><XCircle size={15}/> Rule did not trigger — failed at step {failIdx + 1}: <code>{steps[failIdx]?.condition}</code></>
          }
        </div>
      )}
    </div>
  );
}
