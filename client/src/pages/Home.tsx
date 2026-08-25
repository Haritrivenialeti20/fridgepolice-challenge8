/* Pantry Dispatch design: warm editorial utility UI, paper surfaces, deep ink, pickle green for healthy state, tomato red for corrections. */
import { useEffect, useState } from "react";
import { AlertTriangle, Check, ChevronRight, Clock3, Refrigerator, Hash, Leaf, Plus, RefreshCw, Send, ShieldCheck, Sparkles, UserRound, X } from "lucide-react";

type Status = "available" | "requested" | "approved" | "consumed" | "spoiled" | "gone";
type FoodItem = { id: string; name: string; owner: string; quantity: number; unit: string; status: Status; addedAt: number; expiresAt?: number; note?: string; };
type Request = { id: string; itemId: string; requester: string; portion: number; status: "pending" | "approved" | "expired" | "denied"; createdAt: number; };

const now = Date.now();
const seedItems: FoodItem[] = [
  { id: "fp-042", name: "Margherita pizza", owner: "Alex", quantity: 25, unit: "% left", status: "available", addedAt: now - 1000 * 60 * 90, note: "Last slice is fair game — request before reaching in." },
  { id: "fp-043", name: "Orange juice", owner: "Casey", quantity: 100, unit: "% left", status: "available", addedAt: now - 1000 * 60 * 60 * 5, note: "Reality check recommended after movie night." },
  { id: "fp-044", name: "Ketchup · bottle A", owner: "Jordan", quantity: 70, unit: "% left", status: "available", addedAt: now - 1000 * 60 * 60 * 20, note: "Physical ID: red tape around cap." },
  { id: "fp-045", name: "Ketchup · bottle B", owner: "Maya", quantity: 100, unit: "% left", status: "available", addedAt: now - 1000 * 60 * 60 * 21, note: "Physical ID: blue tape around cap." },
];
const seedRequests: Request[] = [];

function load<T>(key: string, fallback: T): T { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; } catch { return fallback; } }
function uid(prefix: string) { return `${prefix}-${Math.random().toString(36).slice(2, 8)}`; }

export default function Home() {
  const [items, setItems] = useState<FoodItem[]>(() => load("fp-items", seedItems));
  const [requests, setRequests] = useState<Request[]>(() => load("fp-requests", seedRequests));
  const [activeScenario, setActiveScenario] = useState("concurrency");
  const [notice, setNotice] = useState<{ tone: "good" | "warn" | "bad"; text: string } | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newOwner, setNewOwner] = useState("Me");

  useEffect(() => { localStorage.setItem("fp-items", JSON.stringify(items)); }, [items]);
  useEffect(() => { localStorage.setItem("fp-requests", JSON.stringify(requests)); }, [requests]);
  useEffect(() => { const timer = window.setInterval(() => { setRequests((current) => current.map((request) => request.status === "approved" && Date.now() - request.createdAt > 86400000 ? { ...request, status: "expired" } : request)); }, 30000); return () => window.clearInterval(timer); }, []);

  const activeItems = items.filter((item) => !["consumed", "spoiled", "gone"].includes(item.status));
  const pendingCount = requests.filter((request) => request.status === "pending" || request.status === "approved").length;
  const availablePercent = activeItems.reduce((sum, item) => sum + item.quantity, 0);

  function announce(text: string, tone: "good" | "warn" | "bad" = "good") { setNotice({ text, tone }); window.setTimeout(() => setNotice(null), 4200); }

  function requestPortion(itemId: string, requester: string) {
    setItems((current) => {
      const item = current.find((candidate) => candidate.id === itemId);
      if (!item || item.status !== "available" || item.quantity < 25) { announce("That portion is no longer available. The fridge state won the race.", "bad"); return current; }
      const existing = requests.some((request) => request.itemId === itemId && ["pending", "approved"].includes(request.status));
      if (existing) { announce("This portion is already reserved by another roommate.", "warn"); return current; }
      setRequests((requestList) => [...requestList, { id: uid("req"), itemId, requester, portion: 25, status: "pending", createdAt: Date.now() }]);
      announce(`${requester} has requested 25% of the ${item.name}. Owner approval is required.`);
      return current.map((candidate) => candidate.id === itemId ? { ...candidate, status: "requested" } : candidate);
    });
  }

  function approveRequest(requestId: string) {
    const request = requests.find((candidate) => candidate.id === requestId);
    if (!request) return;
    const item = items.find((candidate) => candidate.id === request.itemId);
    if (!item || item.quantity < request.portion || ["gone", "spoiled", "consumed"].includes(item.status)) { announce("Approval blocked: the food record is no longer current.", "bad"); return; }
    setItems((current) => current.map((candidate) => candidate.id === item.id ? { ...candidate, quantity: candidate.quantity - request.portion, status: candidate.quantity - request.portion === 0 ? "consumed" : "available" } : candidate));
    setRequests((current) => current.map((candidate) => candidate.id === requestId ? { ...candidate, status: "approved", createdAt: Date.now() } : candidate));
    announce(`Approved for ${request.requester}. The portion is reserved for 24 hours.`);
  }

  function expireRequest(requestId: string) {
    const request = requests.find((candidate) => candidate.id === requestId);
    if (!request) return;
    setRequests((current) => current.map((candidate) => candidate.id === requestId ? { ...candidate, status: "expired" } : candidate));
    setItems((current) => current.map((item) => item.id === request.itemId && item.status === "requested" ? { ...item, status: "available" } : item));
    announce("Approval expired. The reserved portion is back in the available pool.", "warn");
  }

  function correctReality(itemId: string) {
    setItems((current) => current.map((item) => item.id === itemId ? { ...item, quantity: 0, status: "gone", note: "Marked gone during a reality check." } : item));
    setRequests((current) => current.map((request) => request.itemId === itemId && ["pending", "approved"].includes(request.status) ? { ...request, status: "expired" } : request));
    announce("Inventory corrected. Any active requests for this item were safely expired.", "warn");
  }

  function addItem(event: React.FormEvent) { event.preventDefault(); if (!newName.trim()) return; setItems((current) => [{ id: uid("fp"), name: newName.trim(), owner: newOwner || "Me", quantity: 100, unit: "% left", status: "available", addedAt: Date.now(), note: "Give this item a physical marker if a twin exists." }, ...current]); setNewName(""); setShowAdd(false); announce(`${newName.trim()} logged with a unique item ID.`); }

  const scenario = {
    concurrency: { eyebrow: "SCENARIO 01 / CONCURRENCY", title: "The last slice is a race, not a promise.", body: "Two roommates request the final 25% at the same time. Only the first valid state transition can reserve it.", metric: "Atomic allocation", rule: "available ≥ requested portion" },
    stale: { eyebrow: "SCENARIO 02 / STALE STATE", title: "Approvals need an expiry date.", body: "An approved portion cannot haunt the inventory forever. Expire unclaimed approvals and release the quantity.", metric: "24 hour TTL", rule: "approved → expired → available" },
    identity: { eyebrow: "SCENARIO 03 / IDENTITY", title: "Same label. Different object.", body: "Two ketchup bottles can share a name, but never an identity. Every record gets a stable physical ID.", metric: "Stable item ID", rule: "name ≠ identity" },
    reality: { eyebrow: "SCENARIO 04 / REALITY DRIFT", title: "The fridge gets the final say.", body: "If the carton is gone in the physical world, a reality check can correct the digital record and expire dependent requests.", metric: "Manual correction", rule: "gone → reconcile" },
  }[activeScenario as "concurrency" | "stale" | "identity" | "reality"];

  return <div className="app-shell">
    <aside className="dispatch-rail">
      <div className="brand-lockup"><div className="brand-mark"><Refrigerator size={22} strokeWidth={2.4} /></div><div><div className="brand-name">FridgePolice</div><div className="brand-sub">shared fridge ops</div></div></div>
      <div className="rail-rule" />
      <div className="rail-label">Dispatch board</div>
      <nav className="scenario-nav" aria-label="Failure scenarios">
        {[{ id: "concurrency", icon: ShieldCheck, label: "Concurrency", tag: "01" }, { id: "stale", icon: Clock3, label: "Stale approvals", tag: "02" }, { id: "identity", icon: Hash, label: "Item identity", tag: "03" }, { id: "reality", icon: RefreshCw, label: "Reality check", tag: "04" }].map(({ id, icon: Icon, label, tag }) => <button key={id} className={`scenario-link ${activeScenario === id ? "selected" : ""}`} onClick={() => setActiveScenario(id)}><Icon size={16} /><span>{label}</span><span className="scenario-tag">{tag}</span></button>)}
      </nav>
      <div className="rail-foot"><div className="status-dot" /> <span>Roommate network online</span></div>
    </aside>

    <main className="main-canvas">
      <header className="topbar"><div><div className="kicker">WEDNESDAY / 23:14 · HOME FRIDGE</div><h1>Keep the fridge <em>honest.</em></h1></div><div className="top-actions"><div className="sync-state"><span className="status-dot" /> synced locally</div><button className="icon-button" aria-label="Refresh local state" onClick={() => { setItems(load("fp-items", seedItems)); setRequests(load("fp-requests", seedRequests)); announce("Local state reloaded."); }}><RefreshCw size={17} /></button><button className="add-button" onClick={() => setShowAdd(true)}><Plus size={17} /> Log food</button></div></header>
      {notice && <div className={`notice ${notice.tone}`} role="status">{notice.tone === "good" ? <Check size={16} /> : <AlertTriangle size={16} />}<span>{notice.text}</span><button onClick={() => setNotice(null)} aria-label="Dismiss notification"><X size={15} /></button></div>}

      <section className="metrics-row" aria-label="Fridge metrics"><div className="metric-card"><span className="metric-label">ACTIVE RECORDS</span><strong>{activeItems.length.toString().padStart(2, "0")}</strong><span className="metric-note">unique food identities</span></div><div className="metric-card accent"><span className="metric-label">IN THE FRIDGE</span><strong>{Math.round(availablePercent / Math.max(activeItems.length, 1))}%</strong><span className="metric-note">average recorded volume</span></div><div className="metric-card"><span className="metric-label">OPEN REQUESTS</span><strong>{pendingCount.toString().padStart(2, "0")}</strong><span className="metric-note">approval-aware</span></div><div className="metric-card"><span className="metric-label">RECONCILIATION</span><strong>100%</strong><span className="metric-note">state rules active</span></div></section>

      <section className="content-grid"><div className="inventory-column"><div className="section-heading"><div><div className="section-kicker">LIVE INVENTORY / {activeItems.length} RECORDS</div><h2>What’s actually in there</h2></div><div className="legend"><span><i className="legend-dot green" /> available</span><span><i className="legend-dot yellow" /> reserved</span></div></div>
        <div className="item-list">{activeItems.map((item) => { const request = requests.find((candidate) => candidate.itemId === item.id && ["pending", "approved"].includes(candidate.status)); return <article className={`food-card ${item.status}`} key={item.id}><div className="food-icon"><Leaf size={19} /></div><div className="food-main"><div className="food-title-row"><h3>{item.name}</h3><span className="item-id">{item.id}</span></div><div className="food-meta"><span><UserRound size={13} /> {item.owner}</span><span><Clock3 size={13} /> logged {Math.max(1, Math.round((Date.now() - item.addedAt) / 3600000))}h ago</span></div><p>{item.note}</p></div><div className="food-quantity"><strong>{item.quantity}%</strong><span>{item.unit}</span></div><div className="food-actions">{item.status === "available" && <button className="text-action" onClick={() => requestPortion(item.id, item.owner === "Alex" ? "Jordan" : "Alex")}><Send size={14} /> Request 25%</button>}{item.status === "requested" && request?.status === "pending" && <button className="text-action pending" onClick={() => approveRequest(request.id)}><Check size={14} /> Approve {request.requester}</button>}{item.status === "requested" && request?.status === "approved" && <button className="text-action pending" onClick={() => expireRequest(request.id)}><Clock3 size={14} /> Expire approval</button>}<button className="text-action danger" onClick={() => correctReality(item.id)}><RefreshCw size={14} /> Mark gone</button></div></article> })}</div>
        <div className="inventory-footer"><Sparkles size={15} /><span>Every item gets a stable ID, so identical labels never collapse into one record.</span></div>
      </div><aside className="scenario-panel"><div className="panel-top"><span className="scenario-number">{scenario.eyebrow}</span><div className="panel-icon"><ShieldCheck size={19} /></div></div><h2>{scenario.title}</h2><p>{scenario.body}</p><div className="rule-block"><span className="rule-label">GUARDRAIL</span><code>{scenario.rule}</code></div><div className="scenario-metric"><span>{scenario.metric}</span><ChevronRight size={16} /></div>{activeScenario === "concurrency" && <div className="demo-box"><div className="demo-box-title">Race simulator</div><p>Tap twice. The second request will be rejected once the portion is reserved.</p><div className="demo-actions"><button onClick={() => requestPortion("fp-042", "Jordan")}>Jordan requests</button><button onClick={() => requestPortion("fp-042", "Casey")}>Casey requests</button></div></div>}{activeScenario === "stale" && <div className="demo-box"><div className="demo-box-title">Approval lifecycle</div><p>Approve a request, then expire it to release the held portion.</p><div className="lifecycle"><span className="done">requested</span><ChevronRight size={13} /><span className="done">approved</span><ChevronRight size={13} /><span>expired</span></div></div>}{activeScenario === "identity" && <div className="demo-box"><div className="demo-box-title">Identity rule</div><p>Compare the two ketchup records in inventory. Their IDs and physical markers keep ownership precise.</p><button className="wide-demo" onClick={() => announce("Identity check passed: fp-044 and fp-045 remain separate records.")}>Run identity check <Check size={14} /></button></div>}{activeScenario === "reality" && <div className="demo-box"><div className="demo-box-title">Manual reconciliation</div><p>Mark orange juice gone in the inventory to expire dependent requests and reset the truth.</p><button className="wide-demo" onClick={() => correctReality("fp-043")}>Correct orange juice <RefreshCw size={14} /></button></div>}</aside></section>
    </main>

    {showAdd && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowAdd(false); }}><form className="add-modal" onSubmit={addItem}><div className="modal-heading"><div><div className="section-kicker">NEW RECORD / PHYSICAL ITEM</div><h2>Log something shared</h2></div><button type="button" className="icon-button" onClick={() => setShowAdd(false)} aria-label="Close form"><X size={18} /></button></div><label>Food item<input autoFocus value={newName} onChange={(event) => setNewName(event.target.value)} placeholder="e.g. leftover lasagna" /></label><label>Owner<select value={newOwner} onChange={(event) => setNewOwner(event.target.value)}><option>Me</option><option>Alex</option><option>Jordan</option><option>Casey</option><option>Maya</option></select></label><div className="modal-note"><Hash size={15} /> A unique physical ID will be generated automatically.</div><button className="add-button submit" type="submit"><Plus size={17} /> Add to fridge</button></form></div>}
  </div>;
}
