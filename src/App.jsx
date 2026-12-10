import { useMemo, useState } from "react";
import { Activity, ArrowLeftRight, BookOpen, ChevronDown, Command, Copy, Database, Search, ShieldCheck, Sparkles, X } from "lucide-react";
import { CIPHERS, calculate, compare } from "./lib/ciphers";

const format = (number) => new Intl.NumberFormat("en-US").format(number);

export default function App() {
  const [word, setWord] = useState("KODEXX");
  const [activeTab, setActiveTab] = useState("calculator");
  const [selected, setSelected] = useState(CIPHERS.map((cipher) => cipher.id));
  const [filter, setFilter] = useState("");
  const [copied, setCopied] = useState(false);

  const visibleCiphers = useMemo(
    () => CIPHERS.filter((cipher) => selected.includes(cipher.id)),
    [selected]
  );
  const results = useMemo(() => compare(word, visibleCiphers), [word, visibleCiphers]);
  const filteredCiphers = CIPHERS.filter((cipher) =>
    cipher.name.toLowerCase().includes(filter.toLowerCase())
  );

  const copyResults = async () => {
    const text = results.map(({ cipher, result }) => `${cipher.name}: ${result.total}`).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const toggleCipher = (id) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="KODEXX home">
          <span className="brand-mark"><Command size={21} /></span>
          <span><strong>KODEXX</strong><small>CIPHER INTELLIGENCE</small></span>
        </a>
        <div className="side-label">WORKSPACE</div>
        <button className={activeTab === "calculator" ? "nav-item active" : "nav-item"} onClick={() => setActiveTab("calculator")}><Activity size={17}/> Calculator</button>
        <button className={activeTab === "index" ? "nav-item active" : "nav-item"} onClick={() => setActiveTab("index")}><Database size={17}/> Master Index <span className="soon">PHASE 2</span></button>
        <button className={activeTab === "saved" ? "nav-item active" : "nav-item"} onClick={() => setActiveTab("saved")}><BookOpen size={17}/> Saved work <span className="soon">SOON</span></button>
        <div className="sidebar-bottom">
          <div className="secure-note"><ShieldCheck size={17}/><span><b>Private by design</b><small>Account security is being built in a later phase.</small></span></div>
          <div className="version">KODEXX BUILD 0.1.0</div>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="crumb"><span>Workspace</span><span className="slash">/</span><b>{activeTab === "calculator" ? "Calculator" : activeTab === "index" ? "Master Index" : "Saved work"}</b></div>
          <div className="top-status"><span className="status-dot"/> ENGINE ONLINE <span className="status-divider"/> PREVIEW BUILD</div>
        </header>

        {activeTab === "calculator" ? (
          <div className="content">
            <div className="eyebrow"><Sparkles size={14}/> WORD & NUMBER ANALYSIS</div>
            <div className="hero-row">
              <div><h1>Find the value<br/><em>behind the word.</em></h1><p>Explore letter values across cipher systems. Enter a word or phrase to compare its numerical patterns.</p></div>
              <div className="hero-symbol"><span>Σ</span><small>ANALYSIS ENGINE</small></div>
            </div>

            <section className="input-card">
              <label htmlFor="word-input">WORD OR PHRASE</label>
              <div className="input-row">
                <input id="word-input" value={word} onChange={(event) => setWord(event.target.value)} placeholder="Enter a word or phrase…" maxLength={120}/>
                {word && <button className="clear-button" onClick={() => setWord("")} aria-label="Clear input"><X size={17}/></button>}
                <button className="analyze-button" onClick={() => setWord((current) => current.trim())}>ANALYZE <ArrowLeftRight size={16}/></button>
              </div>
              <div className="input-foot"><span>Letters are evaluated; spaces and punctuation are ignored.</span><span>{word.replace(/[^a-z]/gi, "").length} LETTERS</span></div>
            </section>

            <div className="section-heading"><div><span className="eyebrow">COMPARISON</span><h2>Cipher results</h2></div><button className="text-button" onClick={copyResults}><Copy size={14}/>{copied ? "COPIED" : "COPY RESULTS"}</button></div>
            <div className="results-grid">
              {results.map(({ cipher, result }, index) => (
                <article className="result-card" key={cipher.id}>
                  <div className="result-top"><span className="result-index">{String(index + 1).padStart(2, "0")}</span><span className="result-group">{cipher.group}</span></div>
                  <h3>{cipher.name}</h3>
                  <div className="result-value">{format(result.total)}</div>
                  <div className="result-description">{cipher.description}</div>
                  <div className="result-bar"><span style={{ width: `${Math.min(100, result.total / Math.max(1, ...results.map((item) => item.result.total)) * 100)}%` }}/></div>
                  <div className="result-foot"><span>{result.letterCount} characters</span><span>SUM</span></div>
                </article>
              ))}
              {results.length === 0 && <div className="empty-state">Select at least one cipher to display results.</div>}
            </div>

            <section className="cipher-panel">
              <div className="section-heading compact"><div><span className="eyebrow">ENGINE CONFIGURATION</span><h2>Choose cipher systems</h2></div><span className="count-pill">{selected.length} / {CIPHERS.length} ACTIVE</span></div>
              <div className="cipher-search"><Search size={16}/><input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Filter cipher systems…"/></div>
              <div className="cipher-list">
                {filteredCiphers.map((cipher) => <label className="cipher-option" key={cipher.id}><input type="checkbox" checked={selected.includes(cipher.id)} onChange={() => toggleCipher(cipher.id)}/><span className="checkmark"/><span className="cipher-name">{cipher.name}<small>{cipher.description}</small></span><span className="cipher-type">{cipher.group}</span></label>)}
              </div>
            </section>
            <footer className="footer-note">KODEXX <span>·</span> A growing workspace for numerical exploration.</footer>
          </div>
        ) : (
          <div className="content placeholder-page"><div className="eyebrow"><Database size={14}/> IN DEVELOPMENT</div><h1>{activeTab === "index" ? "The Master Index." : "Your research space."}</h1><p>{activeTab === "index" ? "The searchable public index will be added after the existing Base44 data is exported and verified." : "Personal collections and saved calculations will arrive with secure account support."}</p><div className="phase-card"><ShieldCheck size={20}/><div><b>Built in the right order</b><span>We are establishing the calculation engine first. Data migration and private accounts follow, with access rules enforced on the server.</span></div></div></div>
        )}
      </section>
    </main>
  );
}