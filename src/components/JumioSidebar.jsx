import { LayoutGrid, List, FileText, Settings, HelpCircle, BarChart2, ShieldCheck, Users } from "lucide-react";

export default function JumioSidebar({ onHome }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo" onClick={onHome} title="Rule Execution Visualizer">
        <div className="sidebar-logo-box">J</div>
      </div>
      <nav className="sidebar-nav">
        <button className="sidebar-btn active" title="Explorer"><LayoutGrid size={17} /></button>
        <button className="sidebar-btn" title="Rulesets"><ShieldCheck size={17} /></button>
        <button className="sidebar-btn" title="Transactions"><List size={17} /></button>
        <button className="sidebar-btn" title="Reports"><BarChart2 size={17} /></button>
        <button className="sidebar-btn" title="Users"><Users size={17} /></button>
        <button className="sidebar-btn" title="Documents"><FileText size={17} /></button>
      </nav>
      <div className="sidebar-bottom">
        <button className="sidebar-btn" title="Settings"><Settings size={16} /></button>
        <button className="sidebar-btn" title="Help"><HelpCircle size={16} /></button>
        <div className="sidebar-avatar" title="User">G</div>
      </div>
    </aside>
  );
}
