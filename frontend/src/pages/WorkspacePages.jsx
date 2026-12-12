import React,{useEffect,useMemo,useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {Aperture,Share2,Plus,Sparkles,ChevronLeft,ChevronRight} from 'lucide-react';
import api,{errMsg} from '../api.js';
import {StatusBadge,Alert,fmt} from '../components/ui.jsx';

function PostsPage(){
 const [searchParams]=useSearchParams();
 const [posts,setPosts]=useState([]);const [q,setQ]=useState('');const [status,setStatus]=useState(searchParams.get('status')||'');const [err,setErr]=useState('');const [loading,setLoading]=useState(true);const [sort,setSort]=useState('newest');const [page,setPage]=useState(1);
 useEffect(()=>{setLoading(true);api.get('/posts',{params:{status:status||undefined,limit:50}}).then(r=>setPosts(r.data.posts)).catch(e=>setErr(errMsg(e))).finally(()=>setLoading(false))},[status]);
 const shown=useMemo(()=>{
  const filtered=posts.filter(p=>p.topic.toLowerCase().includes(q.toLowerCase()));
  return [...filtered].sort((a,b)=>sort==='oldest'?new Date(a.createdAt)-new Date(b.createdAt):new Date(b.createdAt)-new Date(a.createdAt));
 },[posts,q,sort]);
 const pageSize=10;const pageCount=Math.max(1,Math.ceil(shown.length/pageSize));const visible=shown.slice((page-1)*pageSize,page*pageSize);
 useEffect(()=>setPage(1),[q,status,sort]);
 return <div><div className="page-head"><div><h1>All posts</h1><p>Manage drafts, approvals and publishing jobs.</p></div><Link className="app-button primary" to="/create"><Plus size={14}/>Create post</Link></div><Alert>{err}</Alert>
 <div className="filter-bar"><input placeholder="Search posts..." value={q} onChange={e=>setQ(e.target.value)}/><select value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option>{['draft','approved','rejected','queued','scheduled','processing','published','failed'].map(s=><option key={s}>{s}</option>)}</select><select aria-label="Sort" value={sort} onChange={e=>setSort(e.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></div>
 <section className="app-card"><div className="table-wrap">{loading?<div className="empty-state">Loading posts...</div>:visible.length?<table className="app-table"><thead><tr><th>Post</th><th>Platforms</th><th>Status</th><th>Scheduled</th><th>Updated</th><th>Actions</th></tr></thead><tbody>{visible.map(p=><tr key={p._id}><td><Link to={`/posts/${p._id}`}><strong>{p.topic}</strong></Link></td><td>{p.platforms.join(', ')}</td><td><StatusBadge status={p.status}/></td><td>{fmt(p.scheduledAt)}</td><td>{fmt(p.updatedAt)}</td><td><Link className="table-action" to={`/posts/${p._id}`}>View details</Link></td></tr>)}</tbody></table>:<div className="empty-state">No posts match this view.</div>}</div>{!loading&&shown.length>0&&<div className="pagination"><span>{shown.length} results</span><button disabled={page===1} onClick={()=>setPage(page-1)}><ChevronLeft size={14}/></button><b>{page} / {pageCount}</b><button disabled={page===pageCount} onClick={()=>setPage(page+1)}><ChevronRight size={14}/></button></div>}</section></div>
}

function CalendarPage(){
 const [posts,setPosts]=useState([]);const [err,setErr]=useState('');
 useEffect(()=>{api.get('/posts',{params:{limit:50}}).then(r=>setPosts(r.data.posts)).catch(e=>setErr(errMsg(e)))},[]);
 const monthPosts=posts.filter(p=>p.status==='scheduled'||p.scheduledAt);
 return <div><div className="page-head"><div><h1>Content calendar</h1><p>Scheduled and draft content at a glance.</p></div></div><Alert>{err}</Alert><div className="calendar-page"><div className="calendar-page-toolbar"><strong>December 2026</strong><div><button><ChevronLeft size={13}/></button><button>Today</button><button><ChevronRight size={13}/></button></div></div><div className="calendar-page-grid">{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=><b key={d}>{d}</b>)}</div><div className="calendar-page-grid">{Array.from({length:35},(_,i)=>{const day=i+1;const sample=monthPosts[(i)%Math.max(monthPosts.length,1)];return <div className="day" key={i}><span>{day<=31?day:''}</span>{sample&&day<=31&&<div className="calendar-post">{sample.topic}<small>{sample.status} · {sample.platforms.join(', ')}</small></div>}</div>})}</div></div></div>
}

function AIStudio(){
 const [busy,setBusy]=useState(false);const [topic,setTopic]=useState('');const [details,setDetails]=useState('');const [output,setOutput]=useState('');const [err,setErr]=useState('');
 const generate=async()=>{
  if(!details||!topic)return setErr('Add a business description and topic.');
  setBusy(true);setErr('');
  try{const {data}=await api.post('/posts/generate',{businessName:'',businessDetails:details,topic,audience:'General audience',tone:'Professional',platforms:['instagram','facebook']});setOutput(`Draft created: ${data.post.topic}\n\nOpen the post to edit and approve it for mock publishing.`)}
  catch(e){setErr(errMsg(e));}finally{setBusy(false);}
 };
 return <div><div className="page-head"><div><h1>AI Studio</h1><p>Generate a caption draft through the existing Gemini workflow.</p></div></div><Alert>{err}</Alert><div className="ai-studio-grid"><div><label>Topic<input value={topic} onChange={e=>setTopic(e.target.value)} placeholder="New product launch"/></label><label>Business description<textarea value={details} onChange={e=>setDetails(e.target.value)} placeholder="Describe the business and facts that may be used."/></label><label>Audience<input defaultValue="General audience"/></label><label>Tone<select><option>Professional</option><option>Friendly</option></select></label><button className="app-button primary" style={{width:'100%',marginTop:12}} onClick={generate} disabled={busy}><Sparkles size={14}/>{busy?'Generating...':'Generate draft'}</button></div><div><div className="panel-heading"><strong>Generated output</strong><span style={{fontSize:9,color:'#777'}}>Gemini</span></div><div className="ai-output-card">{output?<p>{output}</p>:<div className="empty-state">Enter a brief and generate a real draft.</div>}</div></div></div></div>
}

function Analytics(){
 return <div><div className="page-head"><div><h1>Analytics</h1><p>Available reporting is limited to backend publishing data.</p></div></div><div className="analytics-mock"><div className="analytics-note">Live social analytics are unavailable. This view reports only published jobs.</div><div className="analytics-kpis">{[['Published posts','—'],['Impressions','Unavailable'],['Engagement','Unavailable'],['Likes','Unavailable']].map(([a,b])=><div key={a}><span>{a}</span><strong>{b}</strong></div>)}</div><div className="chart-mock"><div className="chart-head">Publishing activity <span>No account data</span></div><div className="line-chart"><svg viewBox="0 0 700 180"><path d="M0 150 C90 130,120 145,180 105 S280 60,350 100 S470 115,520 65 S620 50,700 30"/></svg></div></div></div></div>
}

function Accounts(){
 return <div><div className="page-head"><div><h1>Connected accounts</h1><p>Live OAuth connections are not implemented.</p></div></div><div className="stub-banner"><b>Unavailable integrations:</b> Facebook and Instagram only use the mock publishing provider. No account tokens or OAuth flows are configured.</div><div className="account-grid">{[['Instagram',Aperture],['Facebook',Share2],['LinkedIn',null],['X',null]].map(([name,Icon])=><article className="account-card" key={name}><div><h3>{name}</h3>{Icon?<Icon size={18}/>:<span style={{color:'#777',fontSize:11}}>—</span>}</div><p>{name==='Instagram'||name==='Facebook'?'Mock provider available':'Coming soon'}</p><button disabled>{name==='Instagram'||name==='Facebook'?'No live connection':'Unavailable'}</button></article>)}</div></div>
}

function Settings(){
 const [tab,setTab]=useState('Profile');
 return <div><div className="page-head"><div><h1>Settings</h1><p>Manage local workspace preferences.</p></div></div><div className="settings-grid"><aside className="settings-nav">{['Profile','Brand','Notifications','Security'].map(t=><button className={tab===t?'active':''} key={t} onClick={()=>setTab(t)}>{t}</button>)}</aside><section className="settings-panel"><h3 style={{fontSize:14,marginTop:0}}>{tab} settings</h3>{tab==='Brand'?<><label>Business name<input defaultValue=""/></label><label>Brand description<textarea defaultValue=""/></label></>:tab==='Notifications'?<><label><input type="checkbox" defaultChecked/> Publishing status notifications</label><label><input type="checkbox"/> Failed publishing alerts</label></>:tab==='Security'?<p style={{fontSize:11,color:'#777'}}>JWT authentication is active. Password change and account deletion are not exposed by the current backend.</p>:<><label>Display name<input defaultValue=""/></label><label>Email<input type="email" defaultValue=""/></label></>}<button className="app-button primary" style={{marginTop:12}} disabled>{tab==='Brand'||tab==='Profile'?'Backend profile settings unavailable':'Preference controls unavailable'}</button></section></div></div>
}

export default function WorkspacePages({page}){
 if(page==='posts')return <PostsPage/>;if(page==='calendar')return <CalendarPage/>;if(page==='ai')return <AIStudio/>;if(page==='analytics')return <Analytics/>;if(page==='accounts')return <Accounts/>;return <Settings/>
}
