import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownUp, ArrowRight, Bookmark, BookOpen, CalendarDays, BarChart3,
  Check, ChevronDown, Command, Copy, Database, Download, Filter, Globe2, Hash, History,
  Layers3, LibraryBig, ListFilter, Menu, Search, ShieldCheck, Sparkles, Swords, X
} from "lucide-react";
import { CIPHERS, calculate, compare } from "./lib/ciphers";
import { CATEGORIES, TOPICS, SPORTS } from "./data/taxonomy";
import { researchApi, EXTERNAL_DATA_NOTICE } from "./lib/researchApi";

const fmt = (n) => new Intl.NumberFormat("en-US").format(Number(n || 0));
const today = () => new Date().toISOString().slice(0, 10);
const externalCipher = {
  "english-ordinal":"ordinal","english-reduction":"reduction","reverse-ordinal":"rev_ordinal",
  "reverse-reduction":"rev_reduction","english-sumerian":"sumerian","jewish-gematria":"jewish",
  "chaldean":"chaldean","latin-gematria":"latin","ascii-sum":"ascii"
};
const externalCategory = {
  "Words":"phrase","Phrases":"phrase","Events":"event","Cities":"city","Places":"place",
  "Celebrities":"actor"
};
const readSaved = () => {
  try { return JSON.parse(localStorage.getItem("kodexx-saved") || "[]"); }
  catch { return []; }
};
const readSavedSearches = () => {
  try { return JSON.parse(localStorage.getItem("kodexx-searches") || "[]"); }
  catch { return []; }
};
const getItems = (payload) => {
  if (Array.isArray(payload)) return payload;
  const candidates = [
    payload?.results,payload?.terms,payload?.items,payload?.matches,payload?.players,
    payload?.teams,payload?.games,payload?.notes,payload?.patterns,payload?.predictions,
    payload?.picks,payload?.research
  ];
  return candidates.find(Array.isArray) || [];
};
const itemTitle = (item) => item?.display_name || item?.full_name || item?.name || item?.term || item?.text || item?.player_name || item?.team_name || item?.game_title || item?.matchup || item?.title || "Unnamed record";
const itemValues = (item) => item?.values || item?.gematria || item?.ciphers || item?.numbers || {};
const navItems = [
  ["overview","Overview",Activity],["calculator","Calculator",Hash],["index","Master Index",LibraryBig],
  ["sports","Sports Lab",Swords],["date","Date Lab",CalendarDays],["analyzer","Analyzer",BarChart3],
  ["ciphers","Cipher Library",Layers3],["saved","Saved Research",Bookmark]
];

function StatCard({label,value,detail,icon:Icon}) {
  return <div className="stat-card"><div className="stat-icon"><Icon size={17}/></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-detail">{detail}</div></div>;
}
function SectionTitle({eyebrow,title,description,action}) {
  return <div className="section-title"><div><div className="eyebrow">{eyebrow}</div><h2>{title}</h2>{description && <p>{description}</p>}</div>{action}</div>;
}
function analyzeNumber(value) {
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n < 0 || n > 1000000000) return null;
  const isSquare = (x) => Number.isInteger(Math.sqrt(x));
  const isPrime = (x) => {
    if (x < 2) return false;
    for (let i=2;i<=Math.sqrt(x);i++) if (x%i===0) return false;
    return true;
  };
  const triRank = (x) => {
    const k=(Math.sqrt(8*x+1)-1)/2;
    return Number.isInteger(k)?k:null;
  };
  const isFib = (x) => isSquare(5*x*x+4)||isSquare(5*x*x-4);
  const factors=[];
  for(let i=1;i<=Math.sqrt(n)&&factors.length<80;i++) {
    if(n%i===0) {
      factors.push(i);
      if(i!==n/i) factors.push(n/i);
    }
  }
  factors.sort((a,b)=>a-b);
  let lower=n,upper=n;
  while(lower>1&&!isPrime(lower)) lower--;
  while(!isPrime(upper)&&upper<1000000000) upper++;
  const triCandidates=[];
  const rank=Math.floor((Math.sqrt(8*n+1)-1)/2);
  triCandidates.push(rank*(rank+1)/2,(rank+1)*(rank+2)/2);
  const nearestTriangular=triCandidates.sort((a,b)=>Math.abs(a-n)-Math.abs(b-n))[0];
  const root=n===0?0:((n-1)%9)+1;
  return {
    is_prime:isPrime(n),
    is_composite:n>1&&!isPrime(n),
    is_triangular:triRank(n)!==null,
    triangular_rank:triRank(n),
    is_square:isSquare(n),
    square_root:isSquare(n)?Math.sqrt(n):null,
    is_fibonacci:isFib(n),
    digital_root:root,
    binary:n.toString(2),
    factors:factors.join(" · "),
    divisors:factors.length,
    nearest_prime:Math.abs(n-lower)<=Math.abs(upper-n)?lower:upper,
    nearest_triangular:nearestTriangular,
    nearest_square:Math.round(Math.sqrt(n))**2
  };
}

function ResultValue({value}) {
  if (typeof value === "object" && value !== null) return <span>{Object.entries(value).slice(0,4).map(([k,v]) => `${k}: ${v}`).join(" · ")}</span>;
  return <span>{String(value ?? "—")}</span>;
}

export default function App() {
  const [active, setActive] = useState("overview");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [word, setWord] = useState("KODEXX");
  const [cipherFilter, setCipherFilter] = useState("All");
  const [cipherSearch, setCipherSearch] = useState("");
  const [indexQuery, setIndexQuery] = useState("");
  const [indexMode, setIndexMode] = useState("words");
  const [indexCategory, setIndexCategory] = useState("All categories");
  const [indexResults, setIndexResults] = useState([]);
  const [indexProperties, setIndexProperties] = useState(null);
  const [indexStatus, setIndexStatus] = useState("idle");
  const [indexMessage, setIndexMessage] = useState("");
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState("");
  const [selectedSport, setSelectedSport] = useState("MLB");
  const [sportQuery, setSportQuery] = useState("");
  const [sportDate, setSportDate] = useState(today());
  const [sportData, setSportData] = useState({players:[],teams:[],games:[],research:[],predictions:[],patterns:[]});
  const [sportStatus, setSportStatus] = useState("idle");
  const [sportMessage, setSportMessage] = useState("");
  const [dateValue, setDateValue] = useState(today());
  const [compareText, setCompareText] = useState("KODEXX\nGEMATRIA\nNUMBERS");
  const [saved, setSaved] = useState(readSaved);
  const [savedSearches, setSavedSearches] = useState(readSavedSearches);
  const [copied, setCopied] = useState(false);
  const [selectedCipher, setSelectedCipher] = useState("english-ordinal");

  useEffect(() => {
    researchApi.stats().then(setStats).catch((error) => setStatsError(error.message));
  }, []);

  useEffect(() => {
    localStorage.setItem("kodexx-saved", JSON.stringify(saved));
  }, [saved]);
  
  useEffect(() => {
    localStorage.setItem("kodexx-searches", JSON.stringify(savedSearches));
  }, [savedSearches]);

  const visibleCiphers = useMemo(() => CIPHERS.filter((cipher) =>
    (cipherFilter === "All" || cipher.group === cipherFilter) &&
    (cipher.name.toLowerCase().includes(cipherSearch.toLowerCase()) || cipher.description.toLowerCase().includes(cipherSearch.toLowerCase()))
  ), [cipherFilter,cipherSearch]);

  const calculation = useMemo(() => compare(word, CIPHERS), [word]);
  const dateText = useMemo(() => dateValue ? new Date(`${dateValue}T12:00:00`).toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"}) : "", [dateValue]);
  const dateResults = useMemo(() => compare(dateText, CIPHERS), [dateText]);
  const compareLines = useMemo(() => compareText.split("\n").map((line)=>line.trim()).filter(Boolean).slice(0,10), [compareText]);
  const compareRows = useMemo(() => compareLines.map((line)=>({text:line,values:compare(line,CIPHERS)})), [compareLines]);
  const sharedMatches = useMemo(() => {
    if (compareRows.length < 2) return [];
    return CIPHERS.map((cipher) => {
      const vals = compareRows.map((row) => row.values.find((entry)=>entry.cipher.id===cipher.id)?.result.total);
      return {cipher,values:vals,shared:vals.every((value)=>value===vals[0])};
    }).filter((entry)=>entry.shared);
  }, [compareRows]);

  const saveWord = (text,values) => {
    if (!text.trim()) return;
    const record={id:`${Date.now()}-${text}`,text,values,createdAt:new Date().toISOString()};
    setSaved((current)=>[record,...current.filter((item)=>item.text!==text)].slice(0,100));
  };

  const saveReference = (item) => {
    const values = Object.entries(itemValues(item)).flatMap(([key,value]) =>
      value && typeof value === "object"
        ? Object.entries(value).map(([cipher,total])=>({cipher:`${key} · ${cipher}`,value:total}))
        : [{cipher:key,value}]
    );
    saveWord(itemTitle(item),values);
  };

  const saveCurrentSearch = () => {
    const query = indexQuery.trim();
    if (!query) return;
    const record = {id:`${Date.now()}-${query}`,query,mode:indexMode,category:indexCategory,cipher:selectedCipher,savedAt:new Date().toISOString()};
    setSavedSearches((current)=>[record,...current.filter((item)=>item.query!==query||item.mode!==indexMode)].slice(0,50));
  };

  const copyText = async (text) => {
    try { await navigator.clipboard.writeText(text); setCopied(true); window.setTimeout(()=>setCopied(false),1500); }
    catch { setCopied(false); }
  };

  const runIndexSearch = async () => {
    const query = indexQuery.trim();
    if (!query) return;
    setIndexStatus("loading");
    setIndexMessage("");
    setIndexResults([]);
    setIndexProperties(null);
    try {
      const numeric = indexMode === "number" || (query.length > 0 && [...query].every((ch) => ch >= "0" && ch <= "9"));
      const apiCipher = externalCipher[selectedCipher];
      const providerCategory = externalCategory[indexCategory];
      const payload = numeric
        ? await researchApi.number(query, apiCipher, providerCategory)
        : await researchApi.search(query, providerCategory);
      const items = getItems(payload);
      setIndexResults(items);
      setIndexProperties(payload?.properties || (numeric ? analyzeNumber(Number(query)) : null));
      setIndexStatus("done");
      if (!items.length) {
        setIndexMessage("No matching reference records were returned. Try a broader spelling or another cipher.");
      } else if (indexCategory !== "All categories" && !providerCategory) {
        setIndexMessage(`${indexCategory} is part of KODEXX's taxonomy, but the external reference service does not offer a matching category filter. These results are not category-filtered.`);
      } else if (numeric && !apiCipher) {
        setIndexMessage("This cipher is calculated locally by KODEXX but is not supported by the external reverse-lookup service. Returned records are not filtered to this cipher.");
      }
    } catch (error) {
      setIndexStatus("error");
      setIndexMessage(error.message.includes("Failed to fetch")
        ? "The live reference service could not be reached from this browser. Try again later."
        : error.message);
    }
  };
  const runPhraseMatches = async () => {
    const query = word.trim();
    if (!query) return;
    go("index");
    setIndexQuery(query);
    setIndexMode("words");
    setIndexStatus("loading");
    setIndexMessage("");
    setIndexResults([]);
    setIndexProperties(null);
    try {
      const payload = await researchApi.phrase(query);
      const items = getItems(payload);
      setIndexResults(items);
      setIndexStatus("done");
      if (!items.length) setIndexMessage("No indexed terms matched this phrase's cipher values.");
    } catch (error) {
      setIndexStatus("error");
      setIndexMessage(error.message);
    }
  };

  const runSportsSearch = async () => {
    setSportStatus("loading"); setSportMessage("");
    try {
      const requests = {
        games: researchApi.games(selectedSport,sportDate),
        research: researchApi.research(selectedSport,sportDate),
        patterns: researchApi.patterns(selectedSport)
      };
      if (selectedSport === "MLB") requests.predictions = researchApi.predictions(sportDate);
      if (sportQuery.trim()) {
        requests.players = researchApi.players(selectedSport,sportQuery);
        requests.teams = researchApi.teams(selectedSport,sportQuery);
      }
      const entries = Object.entries(requests);
      const results = await Promise.allSettled(entries.map(([,promise])=>promise));
      const next = {players:[],teams:[],games:[],research:[],patterns:[],predictions:[]};
      const errors = [];
      results.forEach((result,index) => {
        const key = entries[index][0];
        if (result.status === "fulfilled") next[key] = getItems(result.value);
        else errors.push(result.reason);
      });
      setSportData(next);
      setSportStatus("done");
      if (errors.length) setSportMessage(errors[0]?.message || "Some sports data could not be loaded.");
      if (!next.games.length&&!next.players.length&&!next.teams.length&&!next.research.length&&!next.patterns.length&&!next.predictions.length) {
        setSportMessage("No records returned for this league and date. Change the date or search term.");
      }
    } catch(error) {
      setSportStatus("error");
      setSportMessage(error.message);
    }
  };

  const go = (page) => { setActive(page); setMobileMenu(false); };
  const currentTitle = navItems.find(([id])=>id===active)?.[1] || "Overview";
  const providerCounts = stats?.counts || {};
  const providerTerms = providerCounts.dictionary_terms ? fmt(providerCounts.dictionary_terms) : "—";
  const topCategories = Object.entries(stats?.terms_by_category || {}).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const renderExternalItems = (items) => items.map((item,index) => {
    const vals=itemValues(item);
    const entries=Object.entries(vals).slice(0,5);
    return <article className="index-result" key={item.id || item.term_id || item.key || `${itemTitle(item)}-${index}`}>
      <div className="index-result-main"><div className="result-type">{item.category || item.sport || item.type || "REFERENCE TERM"}</div><h3>{itemTitle(item)}</h3><p>{item.description || item.subtitle || item.team || item.position || item.location || "Reference record"}</p></div>
      <div className="index-result-values">{entries.length ? entries.map(([key,value])=><span key={key}><small>{key.replaceAll("_"," ")}</small><b><ResultValue value={value}/></b></span>) : <span><small>Source</small><b>Gematria Numbers</b></span>}<button className="save-ref" onClick={()=>saveReference(item)}><Bookmark size={12}/> Save</button></div>
    </article>;
  });

  return <div className="app-shell">
    <aside className={mobileMenu?"sidebar mobile-open":"sidebar"}>
      <a className="brand" href="#" onClick={(e)=>{e.preventDefault();go("overview");}}><span className="brand-mark"><Command size={20}/></span><span><strong>KODEXX</strong><small>NUMERICAL RESEARCH</small></span></a>
      <div className="side-label">RESEARCH WORKSPACE</div>
      <nav className="side-nav">{navItems.map(([id,label,Icon])=><button key={id} className={active===id?"nav-item active":"nav-item"} onClick={()=>go(id)}><Icon size={17}/><span>{label}</span>{id==="index"&&<small className="nav-tag">LIVE</small>}</button>)}</nav>
      <div className="sidebar-bottom">
        <div className="data-note"><ShieldCheck size={16}/><div><b>Transparent research</b><small>Every value names its cipher and source.</small></div></div>
        <div className="version">KODEXX · BUILD 0.2.0</div>
      </div>
    </aside>

    <section className="main-panel">
      <header className="topbar">
        <button className="mobile-menu" onClick={()=>setMobileMenu(!mobileMenu)}><Menu size={18}/></button>
        <div className="crumb"><span>Workspace</span><span className="slash">/</span><b>{currentTitle}</b></div>
        <div className="top-actions"><span className="status-dot"/><span>ENGINE READY</span><span className="top-divider"/><span className="build-label">42 CIPHERS</span></div>
      </header>

      {active==="overview" && <div className="content">
        <div className="hero">
          <div className="hero-copy"><div className="eyebrow"><Sparkles size={14}/> THE NUMERICAL RESEARCH ENGINE</div><h1>Every word has a number.<br/><em>Explore the connections.</em></h1><p>Calculate words, compare cipher systems, search names and places, and investigate number patterns across a growing research library.</p><div className="hero-actions"><button className="primary-button" onClick={()=>go("calculator")}>Open calculator <ArrowRight size={16}/></button><button className="secondary-button" onClick={()=>go("index")}>Explore the index</button></div></div>
          <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit-core"><span>Σ</span><small>42 / 42</small></div><span className="orbit-point point-a"/><span className="orbit-point point-b"/></div>
        </div>
        <div className="stats-grid">
          <StatCard label="CIPHER SYSTEMS" value="42" detail="KODEXX calculation methods" icon={Layers3}/>
          <StatCard label="INDEX CATEGORIES" value="30" detail="Names, events, places and more" icon={LibraryBig}/>
          <StatCard label="INDEX TOPICS" value="30" detail="Historical, scientific and cultural" icon={BookOpen}/>
          <StatCard label="REFERENCE TERMS" value={providerTerms} detail="Live external research database" icon={Database}/>
        </div>
        <div className="dashboard-grid">
          <section className="panel quick-panel"><SectionTitle eyebrow="START HERE" title="Research tools" description="Choose a tool to begin exploring."/><div className="tool-grid">
            {[[ "calculator","Cipher calculator","Calculate one word across all 42 systems.",Hash],["index","Master Index","Search names, teams, places and events.",Search],["sports","Sports Lab","Explore teams, players and game dates.",Swords],["date","Date Lab","Compare dates across cipher systems.",CalendarDays],["analyzer","Pattern analyzer","Compare several phrases side by side.",BarChart3],["ciphers","Cipher library","Review all 42 methods and letter tables.",Layers3]].map(([id,title,desc,Icon])=><button className="tool-tile" key={id} onClick={()=>go(id)}><span className="tool-icon"><Icon size={18}/></span><span><b>{title}</b><small>{desc}</small></span><ArrowRight size={15}/></button>)}
          </div></section>
          <section className="panel provider-panel"><SectionTitle eyebrow="REFERENCE DATA" title="A larger research pool" description="Optional live lookup through an external read-only API."/><div className="provider-stat"><strong>{providerTerms}</strong><span>dictionary terms</span></div><div className="provider-mini"><span>{fmt(providerCounts.players)} players</span><span>{fmt(providerCounts.teams)} teams</span><span>{fmt(providerCounts.games)} games</span></div><div className="provider-categories">{topCategories.map(([name,count])=><span key={name}>{name} <b>{fmt(count)}</b></span>)}</div><p className="source-note">{statsError ? "Live data count unavailable at the moment." : stats?.generated_at ? `Coverage snapshot: ${new Date(stats.generated_at).toLocaleDateString()}.` : "Checking current data coverage…"}</p><button className="text-link" onClick={()=>go("index")}>Search reference records <ArrowRight size={14}/></button></section>
        </div>
        <div className="notice"><ShieldCheck size={17}/><span>Gematria is a method of assigning numerical values to letters. Shared values are numerical matches to investigate, not proof of a hidden cause or connection.</span></div>
      </div>}

      {active==="calculator" && <div className="content">
        <SectionTitle eyebrow="CORE ENGINE · 42 SYSTEMS" title="Cipher calculator" description="Enter any word, name, place, date, or phrase. Each selected method produces its own reproducible total." action={<div className="action-pair"><button className="secondary-button compact-button" onClick={runPhraseMatches}><Search size={14}/> Find matching terms</button><button className="secondary-button compact-button" onClick={()=>saveWord(word,calculation.map(x=>({cipher:x.cipher.name,value:x.result.total})))}><Bookmark size={14}/> Save calculation</button></div>}/>
        <div className="calculator-input panel"><label>WORD, NAME OR PHRASE</label><div className="big-input-row"><input value={word} onChange={(e)=>setWord(e.target.value)} onKeyDown={(e)=>e.key==="Enter"&&saveWord(word,calculation.map(x=>({cipher:x.cipher.name,value:x.result.total})))} placeholder="Type anything to calculate…"/>{word&&<button className="icon-button" onClick={()=>setWord("")}><X size={17}/></button>}<button className="primary-button" onClick={()=>copyText(calculation.map(x=>`${x.cipher.name}: ${x.result.total}`).join("\n"))}><Copy size={15}/>{copied?"Copied":"Copy all"}</button></div><div className="input-meta"><span>Letters and digits are counted; spaces and punctuation are ignored.</span><span>{word.replace(/[^a-z0-9]/gi,"").length} CHARACTERS</span></div></div>
        <div className="filter-row"><div><span className="eyebrow">RESULTS</span><h3>All cipher values <small>{calculation.length} systems</small></h3></div><input className="small-search" value={cipherSearch} onChange={(e)=>setCipherSearch(e.target.value)} placeholder="Filter ciphers…"/></div>
        <div className="group-tabs">{["All","Standard","Hebrew","Chaldean","Occult","Ancient","Forbidden","Numerical","Coded","Symbolic"].map(group=><button key={group} className={cipherFilter===group?"selected":""} onClick={()=>setCipherFilter(group)}>{group}</button>)}</div>
        <div className="value-grid">{calculation.filter(({cipher})=>(cipherFilter==="All"||cipher.group===cipherFilter)&&cipher.name.toLowerCase().includes(cipherSearch.toLowerCase())).map(({cipher,result})=><article className="value-card" key={cipher.id}><div className="value-card-head"><span>{cipher.group}</span><button onClick={()=>go("ciphers")} title="View cipher details"><ArrowRight size={13}/></button></div><h3>{cipher.name}</h3><strong>{fmt(result.total)}</strong><p>{cipher.description}</p><button className="value-lookup" onClick={()=>{setIndexQuery(String(result.total));setIndexMode("number");setSelectedCipher(cipher.id);go("index");}}>Find matching numbers <ArrowRight size={13}/></button></article>)}</div>
      </div>}

      {active==="index" && <div className="content">
        <SectionTitle eyebrow="SEARCHABLE REFERENCE LIBRARY" title="The Master Index" description="Look up words, names, people, teams, locations, dates, events, organizations and more."/>
        <div className="search-panel panel"><div className="mode-switch"><button className={indexMode==="words"?"active":""} onClick={()=>setIndexMode("words")}><Search size={14}/> Text search</button><button className={indexMode==="number"?"active":""} onClick={()=>setIndexMode("number")}><Hash size={14}/> Reverse number lookup</button></div><div className="big-input-row"><input value={indexQuery} onChange={(e)=>setIndexQuery(e.target.value)} onKeyDown={(e)=>e.key==="Enter"&&runIndexSearch()} placeholder={indexMode==="number"?"Enter a number, e.g. 74":"Search a word, person, team, place or event…"}/><button className="primary-button" onClick={runIndexSearch} disabled={indexStatus==="loading"}><Search size={15}/>{indexStatus==="loading"?"Searching":"Search index"}</button></div><div className="search-controls"><label>Reference cipher for number lookup<select value={selectedCipher} onChange={(e)=>setSelectedCipher(e.target.value)}>{CIPHERS.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Browse KODEXX category<select value={indexCategory} onChange={(e)=>setIndexCategory(e.target.value)}><option>All categories</option>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></label><button className="text-button" onClick={saveCurrentSearch}><Bookmark size={13}/> Save this search</button></div></div>
        <div className="category-block"><div className="filter-label"><Filter size={14}/> BROWSE BY CATEGORY</div><div className="category-chips">{CATEGORIES.map(category=><button key={category} className={indexCategory===category?"chosen":""} onClick={()=>setIndexCategory(indexCategory===category?"All categories":category)}>{category}</button>)}</div><div className="filter-label topic-label"><Globe2 size={14}/> EXPLORE TOPICS</div><div className="category-chips topics">{TOPICS.map(topic=><button key={topic} onClick={()=>{setIndexCategory(topic);setIndexQuery(topic);setIndexMode("words");}}>{topic}</button>)}</div></div>
        <div className="results-heading"><h3>Search results</h3><span>{indexStatus==="done"?`${indexResults.length} returned`:"Live reference search"}</span></div>
        {indexStatus==="loading"&&<div className="empty-panel">Searching the live reference library…</div>}
        {indexMessage&&<div className="empty-panel">{indexMessage}</div>}
        {indexStatus==="done"&&indexResults.length>0&&<div className="index-results">{renderExternalItems(indexResults)}</div>}
        {indexProperties&&<div className="number-properties panel"><div className="eyebrow">NUMBER PROPERTIES</div><h3>Mathematical profile</h3><div className="property-grid">{Object.entries(indexProperties).map(([key,value])=><span key={key}><small>{key.replaceAll("_"," ")}</small><b>{typeof value==="boolean"?(value?"Yes":"No"):String(value ?? "—")}</b></span>)}</div></div>}
        {indexStatus==="idle"&&<div className="empty-panel">Search above to find indexed terms. You can also calculate a phrase and tap any value to reverse-search it.</div>}
        <p className="source-note">{EXTERNAL_DATA_NOTICE} Provider results are live lookups, not imported KODEXX-owned records. External reverse lookup currently supports a smaller cipher set than KODEXX’s 42 local systems.</p>
      </div>}

      {active==="sports" && <div className="content">
        <SectionTitle eyebrow="SPORTS RESEARCH WORKSPACE" title="Sports Lab" description="Search athletes and teams, inspect dated game slates, and review available research notes."/>
        <div className="sports-controls panel"><div className="sport-picker">{SPORTS.map(s=><button key={s.id} className={selectedSport===s.id?"active":""} onClick={()=>setSelectedSport(s.id)}>{s.id}</button>)}</div><div className="sports-search-row"><input value={sportQuery} onChange={(e)=>setSportQuery(e.target.value)} onKeyDown={(e)=>e.key==="Enter"&&runSportsSearch()} placeholder="Search player or team name…"/><label><CalendarDays size={14}/><input type="date" value={sportDate} onChange={(e)=>setSportDate(e.target.value)}/></label><button className="primary-button" onClick={runSportsSearch} disabled={sportStatus==="loading"}>{sportStatus==="loading"?"Loading":"Run research"}</button></div><div className="sports-feature-list">{SPORTS.find(s=>s.id===selectedSport)?.features.map(feature=><span key={feature}>{feature}</span>)}</div></div>
        {sportMessage&&<div className="empty-panel">{sportMessage}</div>}
        {(sportData.players.length>0||sportData.teams.length>0||sportData.games.length>0||sportData.research.length>0||sportData.patterns.length>0||sportData.predictions.length>0)&&<div className="sports-results">
          {sportData.players.length>0&&<section><h3>Players</h3>{renderExternalItems(sportData.players)}</section>}
          {sportData.teams.length>0&&<section><h3>Teams</h3>{renderExternalItems(sportData.teams)}</section>}
          {sportData.games.length>0&&<section><h3>Game slate · {sportDate}</h3>{renderExternalItems(sportData.games)}</section>}
          {sportData.research.length>0&&<section><h3>Research notes</h3>{renderExternalItems(sportData.research)}</section>}
          {sportData.patterns.length>0&&<section><h3>Historical patterns</h3>{renderExternalItems(sportData.patterns)}</section>}
          {sportData.predictions.length>0&&<section><h3>MLB model picks · informational</h3>{renderExternalItems(sportData.predictions)}</section>}
        </div>}
        {sportStatus==="idle"&&<div className="empty-panel">Choose a league and date, then run research. Player and team searches are optional.</div>}
        <p className="source-note">{EXTERNAL_DATA_NOTICE} Sports coverage currently advertised by the reference service includes MLB, NBA, NFL, NHL, WNBA, NCAAM, NCAAF, Soccer, NASCAR, Golf and UFC.</p>
      </div>}

      {active==="date" && <div className="content">
        <SectionTitle eyebrow="CALENDAR NUMBER RESEARCH" title="Date Lab" description="Compare a date written in different formats across the full KODEXX cipher catalog."/>
        <div className="panel date-panel"><label>SELECT A DATE<input type="date" value={dateValue} onChange={(e)=>setDateValue(e.target.value)}/></label><div className="date-formats"><span><small>ISO DATE</small><b>{dateValue}</b></span><span><small>US FORMAT</small><b>{dateValue?new Date(`${dateValue}T12:00:00`).toLocaleDateString("en-US"):"—"}</b></span><span><small>DAY OF WEEK</small><b>{dateValue?new Date(`${dateValue}T12:00:00`).toLocaleDateString("en-US",{weekday:"long"}):"—"}</b></span><span><small>CALCULATED TEXT</small><b>{dateText || "—"}</b></span></div></div>
        <div className="value-grid">{dateResults.map(({cipher,result})=><article className="value-card" key={cipher.id}><div className="value-card-head"><span>{cipher.group}</span></div><h3>{cipher.name}</h3><strong>{fmt(result.total)}</strong><p>{cipher.description}</p><button className="value-lookup" onClick={()=>{setIndexQuery(String(result.total));setIndexMode("number");setSelectedCipher(cipher.id);go("index");}}>Find matching numbers <ArrowRight size={13}/></button></article>)}</div>
      </div>}

      {active==="analyzer" && <div className="content">
        <SectionTitle eyebrow="MULTI-PHRASE PATTERN ANALYSIS" title="Comparison analyzer" description="Enter up to ten phrases, one per line. KODEXX calculates each phrase across all 42 systems and identifies exact shared totals."/>
        <div className="panel analyzer-panel"><label>PHRASES TO COMPARE</label><textarea value={compareText} onChange={(e)=>setCompareText(e.target.value)} rows={6} placeholder={"Enter one phrase per line…"} /><div className="analyzer-footer"><span>{compareLines.length} / 10 phrases</span><button className="secondary-button compact-button" onClick={()=>copyText(compareRows.map(row=>row.text+"\n"+row.values.map(x=>x.cipher.name+": "+x.result.total).join(" | ")).join("\n\n"))}><Copy size={14}/>{copied?"Copied":"Copy analysis"}</button></div></div>
        <div className="panel shared-panel"><div className="eyebrow">EXACT MATCH CHECK</div><h3>{sharedMatches.length? `${sharedMatches.length} ciphers share a total across every phrase`:"No all-phrase shared totals found"}</h3><p>Only exact numeric equality in the same named cipher is shown here. This is a comparison result, not evidence of causation.</p>{sharedMatches.length>0&&<div className="match-chips">{sharedMatches.map(item=><span key={item.cipher.id}>{item.cipher.name}: {fmt(item.values[0])}</span>)}</div>}</div>
        <div className="comparison-table" style={{"--phrase-count": Math.max(1, compareRows.length)}}><div className="comparison-head"><span>CIPHER</span>{compareRows.map(row=><span key={row.text}>{row.text}</span>)}</div>{CIPHERS.map(cipher=><div className="comparison-row" key={cipher.id}><b>{cipher.name}</b>{compareRows.map(row=><span key={row.text}>{fmt(row.values.find(x=>x.cipher.id===cipher.id)?.result.total)}</span>)}</div>)}</div>
      </div>}

      {active==="ciphers" && <div className="content">
        <SectionTitle eyebrow="REFERENCE · 42 METHODS" title="Cipher library" description="A transparent reference for each calculation method. The selected cipher and spelling should always be recorded with a result."/>
        <div className="cipher-library-tools"><input value={cipherSearch} onChange={(e)=>setCipherSearch(e.target.value)} placeholder="Search cipher names or definitions…"/><div className="group-tabs">{["All","Standard","Hebrew","Chaldean","Occult","Ancient","Forbidden","Numerical","Coded","Symbolic"].map(group=><button key={group} className={cipherFilter===group?"selected":""} onClick={()=>setCipherFilter(group)}>{group}</button>)}</div></div>
        <div className="cipher-reference-list">{visibleCiphers.map((cipher,index)=><article key={cipher.id} className="cipher-reference"><span className="cipher-number">{String(CIPHERS.findIndex(c=>c.id===cipher.id)+1).padStart(2,"0")}</span><div><h3>{cipher.name}</h3><p>{cipher.description}</p></div><span className="group-label">{cipher.group}</span><button onClick={()=>{setSelectedCipher(cipher.id);setIndexMode("number");go("calculator");}}><ArrowRight size={15}/></button></article>)}</div>
      </div>}

      {active==="saved" && <div className="content">
        <SectionTitle eyebrow="PERSONAL RESEARCH" title="Saved research" description="Calculations saved on this device. Account sync and private cloud collections will be added with secure sign-in." action={<button className="secondary-button compact-button" onClick={()=>setSaved([])} disabled={!saved.length}><X size={14}/> Clear all</button>}/>
        {saved.length===0?<div className="empty-panel">No saved calculations yet. Open the calculator and choose “Save calculation”.</div>:<div className="saved-list">{saved.map(record=><article className="saved-card" key={record.id}><div><h3>{record.text}</h3><small>{new Date(record.createdAt).toLocaleString()}</small></div><div className="saved-values">{record.values.slice(0,6).map(item=><span key={item.cipher}>{item.cipher}: <b>{fmt(item.value)}</b></span>)}</div><button className="icon-button" onClick={()=>{setWord(record.text);go("calculator");}}><ArrowRight size={15}/></button></article>)}</div>
        {savedSearches.length>0&&<section className="saved-searches"><h3>Saved searches</h3>{savedSearches.map(record=><article className="saved-search-card" key={record.id}><div><b>{record.query}</b><small>{record.mode==="number"?"Number lookup":"Text search"} · {record.category} · {new Date(record.savedAt).toLocaleDateString()}</small></div><button className="icon-button" onClick={()=>{setIndexQuery(record.query);setIndexMode(record.mode);setIndexCategory(record.category);go("index");}}><ArrowRight size={15}/></button><button className="icon-button" onClick={()=>setSavedSearches(current=>current.filter(item=>item.id!==record.id))}><X size={14}/></button></article>)}</section>}}
      </div>}

      <footer className="app-footer"><span>KODEXX · NUMERICAL RESEARCH</span><span>42 CIPHERS <i/> 30 CATEGORIES <i/> 30 TOPICS</span></footer>
    </section>
  </div>;
}
