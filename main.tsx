import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import {review} from './engine'
const demo='Build a three-page site with a contact form. We’ll supply copy. Make it modern. Maybe add a blog. No payments. Launch ASAP.'
const conflict='Add search and filters. No search. Launch Monday. Launch Tuesday. You provide photos. We provide photos.'
function App(){
 const [text,set]=useState(demo),[dirty,change]=useState(false),[tab,show]=useState('Evidence'),[note,say]=useState(''),[skip,omit]=useState<number[]>([]),[edit,write]=useState<Record<string,string>>({}),[focus,point]=useState(-1)
 const rows=dirty?[]:review(text),active=rows.filter((a,i)=>!skip.includes(i))
 const tasks=[...new Set(active.filter(a=>a.kind==='Task').map(a=>a.label))]
 const facts=active.filter(a=>['Constraint','Excluded'].includes(a.kind))
 const open=active.filter(a=>a.ask).sort((a,b)=>a.priority-b.priority)
 const ask=[...new Set(open.map(a=>a.ask))].slice(0,5)
 const questions=ask.map((q,i)=>(i+1)+'. '+q).join('\n')||'No open questions selected.'
 const brief=['DELIVERY CHECKLIST',tasks.map(t=>'[ ] '+t).join('\n')||'To be confirmed','TERMS & EXCLUSIONS',...facts.map(a=>a.kind+' • '+a.quote),'TO BE CONFIRMED',...new Set(open.map(a=>a.label)),'CLIENT QUESTIONS',questions,'SOURCE EVIDENCE',...active.filter(a=>!a.ask).map(a=>a.label+' ← “'+a.quote+'”')].join('\n')
 const result=edit[tab]??(tab==='Brief'?brief:questions)
 function reset(v:string,d=false){set(v);change(d);omit([]);write({});show('Evidence');say(d?'Source changed. Review again to refresh the checklist.':'');point(-1)}
 function copy(){try{if(!navigator.clipboard)return fallback();navigator.clipboard.writeText(result).then(()=>say('Copied. Check the clipboard before sharing.'),fallback)}catch{fallback()}}
 function fallbackIfNeeded(){if(!navigator.clipboard)fallback()}
 function fallback(){(document.getElementById('out') as HTMLTextAreaElement)?.select();say('Text selected. Copy manually with Ctrl/Cmd + C.')}
 function toggle(i:number){if(Object.keys(edit).length&&!confirm('Rebuild drafts and discard your manual edits?'))return
 omit(skip.includes(i)?skip.filter(j=>j!==i):[...skip,i]);write({});say('Drafts rebuilt from included evidence.')}
 function jump(i:number){const el=document.querySelector('#source') as HTMLTextAreaElement;point(i);el.focus();el.setSelectionRange(rows[i].start,rows[i].start+rows[i].quote.length);el.scrollIntoView({block:'center'})}
 return <><header><strong><b>✓</b> BriefReady</strong><span>● &nbsp; Private on this device</span></header>
 <main><small>PROJECT SCOPING &nbsp; / &nbsp; CLIENT HANDOFF</small><h1>What did the client agree to?</h1><p>Check the original wording, separate promises from open questions and send a clearer brief.</p>
 <div className="grid"><section className="input"><h2>01 &nbsp; Client request</h2>
 <label htmlFor="source">Paste one message in English</label>
 <textarea id="source" spellCheck={false} value={text} onPaste={e=>{const t=e.currentTarget;if(e.clipboardData.getData("text").length+t.value.length-t.selectionEnd+t.selectionStart>3000){e.preventDefault();say("Paste stopped. Shorten the message to 3,000 characters or fewer.")}}} maxLength={3000} onChange={e=>reset(e.target.value,true)} placeholder="Build a modern website quickly…"/>
 <div className="between"><span>{text.length} / 3000</span><button onClick={()=>reset('',true)}>Clear</button></div>
 <button className="primary" onClick={()=>{if(!text.trim())return say('Paste a request first.');if(!dirty)return say('Review is current. Choose a quote to check it.');reset(text);say('Review updated.');if(innerWidth<800)document.querySelector('#results')?.scrollIntoView()}}>Review request →</button>
 <p>Try a sample</p><div className="samples">{[[demo,'Website'],[conflict,'Conflicting instructions'],['Build a modern website quickly.','Vague request']].map(([v,t])=><button key={t} onClick={()=>reset(v)}>{t}</button>)}</div>
 <p>English rules can miss context. Check every item before quoting. Nothing is saved after refresh.</p><a href="/source/">Inspect source ↗</a></section>
 <section id="results"><h2>02 &nbsp; Scope review</h2><aside role="status">{note}</aside>
 {dirty?<p>Run the review to generate a new brief.</p>:<>
 <div className="metrics">{[[tasks.length,'Confirmed tasks'],[open.filter(a=>a.kind==='Unclear').length,'Unclear'],[open.filter(a=>a.kind==='Missing').length,'Missing']].map(([n,t])=><div key={t}><strong>{n}</strong>{t}</div>)}</div>
 <nav>{['Evidence','Brief','Questions'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>{show(t);say('')}}>{t}</button>)}</nav>
 {tab==='Evidence'?<><p>Select a quote to locate it. Uncheck a finding to remove it from both drafts.</p>
 {rows.map((a,i)=><article key={i} className={focus===i?'selected':''}><label><input type="checkbox" checked={!skip.includes(i)} onChange={()=>toggle(i)}/><em className={a.kind}>{a.kind==='Task'?'Confirmed':a.kind==='Constraint'?'Stated term':a.kind}</em> {a.label}</label>
 {a.quote&&<button className="quote" onClick={()=>jump(i)}>“{a.quote}”</button>}{a.ask&&<p>{a.ask}</p>}</article>)}</>:<>
 <p>{tab==='Questions'?'Up to five questions, starting with conflicts and scope.':'Only confirmed, included tasks enter the generated checklist.'}</p>
 <label htmlFor="out">{tab} · {edit[tab]!==undefined?'Manual edits, verify before sharing':'Generated from the review'}</label>
 <textarea id="out" spellCheck={false} value={result} onChange={e=>{write({...edit,[tab]:e.target.value});say('')}}/>
 <div className="between"><button className="copy" onClick={copy} disabled={!result.trim()}>Copy {tab.toLowerCase()}</button><button onClick={()=>{const next={...edit};delete next[tab];write(next);say('Restored generated text.')}}>Reset draft</button></div><p>Check who can access your clipboard on shared devices.</p></>}</>}</section></div></main></>
}
createRoot(document.getElementById('root')!).render(<App/>)
