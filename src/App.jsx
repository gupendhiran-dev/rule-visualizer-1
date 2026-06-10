import { useState } from "react";
import { scenarios } from "./data/scenarios";
import JumioSidebar from "./components/JumioSidebar";
import LandingPage from "./components/LandingPage";
import TransactionPage from "./components/TransactionPage";
import "./App.css";

// Build lookup map: txnId -> { scenario, transaction }
const TXN_MAP = {};
scenarios.forEach(s => s.transactions.forEach(t => { TXN_MAP[t.id] = { scenario: s, transaction: t }; }));

export default function App() {
  const [page, setPage] = useState("landing");
  const [activeScenario, setActiveScenario] = useState(null);
  const [activeTransaction, setActiveTransaction] = useState(null);

  function loadTransaction(id) {
    const match = TXN_MAP[id.trim()];
    if (!match) return false;
    setActiveScenario(match.scenario);
    setActiveTransaction(match.transaction);
    setPage("transaction");
    return true;
  }

  function goHome() { setPage("landing"); }

  function switchTransaction(txn) { setActiveTransaction(txn); }

  return (
    <div className="app">
      <JumioSidebar onHome={goHome} />
      <div className="app-main">
        {page === "landing" && (
          <LandingPage onLoad={loadTransaction} scenarios={scenarios} />
        )}
        {page === "transaction" && activeTransaction && (
          <TransactionPage
            scenario={activeScenario}
            transaction={activeTransaction}
            onSwitchTransaction={switchTransaction}
            onHome={goHome}
          />
        )}
      </div>
    </div>
  );
}
