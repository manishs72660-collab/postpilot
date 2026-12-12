import React,{useEffect,useState,useCallback} from 'react';
import {useParams} from 'react-router-dom';
import {Aperture,Share2,RotateCcw,Send,Check,Trash2} from 'lucide-react';
import api,{errMsg} from '../api.js';
import {StatusBadge,Alert,fmt} from '../components/ui.jsx';

const LOCKED=['queued','scheduled','processing','published'];
const ACTIVE=['queued','scheduled','processing'];
export default function PostDetail(){
 const {id}=useParams();const [data,setData]=useState(null);const [form,setForm]=useState(null);const [dirty,setDirty]=useState(false);
 const [err,setErr]=useState('');const [ok,setOk]=useState('');const [busy,setBusy]=useState('');const [feedback,setFeedback]=useState('');
 const [mode,setMode]=useState('now');const [when,setWhen]=useState('');const [platforms,setPlatforms]=useState([]);const [openJob,setOpenJob]=useState(null);
 const load=useCallback(async()=>{
  try{const {data:d}=await api.get(`/posts/${id}`);setData(d);setPlatforms(p=>p.length?p:d.post.platforms);setForm(f=>f&&dirty?f:{caption:d.post.caption,hashtags:d.post.hashtags.join(' '),cta:d.post.cta});setErr('');}
  catch(e){setErr(errMsg(e));}
 },[id,dirty]);
 useEffect(()=>{load()},[load]);useEffect(()=>{if(!data||!ACTIVE.includes(data.post.status))return;const t=setInterval(load,3000);return()=>clearInterval(t)},[data,load]);
 const run=async(name,fn,msg)=>{
  setBusy(name);setErr('');setOk('');
  try{await fn();setOk(msg);setDirty(false);setForm(null);await load();}
  catch(e){setErr(errMsg(e));await load();}finally{setBusy('');}
 };
 if(!data||!form)return <div><Alert>{err}</Alert>{!err&&'Loading...'}</div>;
 const {post,jobs,events}=data;const locked=LOCKED.includes(post.status);
 const hashtags=form.hashtags.split(/[\s,]+/).filter(Boolean);
 const edit=k=>e=>{setForm({...form,[k]:e.target.value});setDirty(true)};
 const save=()=>run('save',()=>api.put(`/posts/${id}`,{...form,hashtags}),'Saved. Approval is needed again.');
 const publish=()=>run('publish',()=>api.post(`/posts/${id}/publish`,{mode,platforms,...(mode==='schedule'?{scheduledAt:new Date(when).toISOString()}:{})}),mode==='now'?'Queued for publishing.':'Post scheduled.');
 return <div>
  <div className="page-head"><div><h1>{post.topic}</h1><p>Post detail · Version {post.version}</p></div><StatusBadge status={post.status}/></div>
  <Alert>{err}</Alert><Alert type="ok">{ok}</Alert>
  {post.claimWarnings?.length>0&&!locked&&<div className="stub-banner"><b>Unsupported claims found.</b> Edit or regenerate before approving.<br/>{post.claimWarnings.map((w,i)=><span key={i}>“{w.phrase}” — {w.reason}<br/></span>)}</div>}
  <div className="post-detail-layout">
   <section className="detail-editor">
    <label>Caption</label><textarea disabled={locked} value={form.caption} onChange={edit('caption')}/>
    <label>Hashtags</label><input disabled={locked} value={form.hashtags} onChange={edit('hashtags')}/>
    <label>Call to action</label><input disabled={locked} value={form.cta} onChange={edit('cta')}/>
    {!locked&&<div className="detail-toolbar"><button className="app-button" disabled={!dirty||busy} onClick={save}>{busy==='save'?'Saving...':'Save edit'}</button><button className="app-button primary" disabled={dirty||busy||post.status==='approved'} onClick={()=>run('approve',()=>api.post(`/posts/${id}/approve`),'Approved.')}><Check size={14}/>Approve</button><button className="app-button danger" disabled={dirty||busy||post.status==='rejected'} onClick={()=>run('reject',()=>api.post(`/posts/${id}/reject`,{reason:'Rejected from UI'}),'Rejected.')}><Trash2 size={14}/>Reject</button></div>}
    {!locked&&<div style={{marginTop:14}}><label>Regenerate with AI</label><div style={{display:'flex',gap:6}}><input placeholder="Optional feedback..." value={feedback} onChange={e=>setFeedback(e.target.value)}/><button className="app-button" disabled={!!busy} onClick={()=>run('regen',()=>api.post(`/posts/${id}/regenerate`,{feedback:feedback||undefined}),'New version generated.')}>{busy==='regen'?'Writing...':<><RotateCcw size={13}/>Regenerate</>}</button></div></div>}
   </section>
   <aside className="detail-side">
    {post.status==='approved'&&<div className="app-card"><h3>Publish</h3><div className="platform-options">{['instagram','facebook'].map(p=><label className={platforms.includes(p)?'selected':''} key={p}><input type="checkbox" checked={platforms.includes(p)} onChange={()=>setPlatforms(platforms.includes(p)?platforms.filter(x=>x!==p):[...platforms,p])}/>{p==='instagram'?<Aperture size={13}/>:<Share2 size={13}/>}<span style={{textTransform:'capitalize'}}>{p}</span></label>)}</div><label style={{display:'block',fontSize:9,color:'#777',margin:'12px 0'}}>Publishing mode</label><div style={{display:'flex',gap:12,fontSize:10}}><label><input type="radio" checked={mode==='now'} onChange={()=>setMode('now')}/> Now</label><label><input type="radio" checked={mode==='schedule'} onChange={()=>setMode('schedule')}/> Schedule</label></div>{mode==='schedule'&&<input type="datetime-local" style={{width:'100%',margin:'10px 0',border:'1px solid #242424',borderRadius:7,background:'#111',color:'#ddd',padding:8}} value={when} onChange={e=>setWhen(e.target.value)}/>}<button className="app-button primary" style={{width:'100%',marginTop:10}} disabled={!!busy||platforms.length===0||(mode==='schedule'&&!when)} onClick={publish}><Send size={13}/>{busy==='publish'?'Sending...':mode==='now'?'Publish now':'Schedule post'}</button><p style={{fontSize:9,color:'#777',marginTop:8}}>Mock provider: nothing is posted to real social accounts.</p></div>}
    {jobs.length>0&&<div className="app-card"><h3>Publishing jobs</h3>{jobs.map(j=><div className="job-row" key={j._id}><div className="job-row-head"><strong style={{textTransform:'capitalize'}}>{j.platform}</strong><StatusBadge status={j.status}/></div><p>Attempts {j.attempts}/{j.maxAttempts} · {j.runAt?fmt(j.runAt):'Immediate'}</p>{j.externalId&&<code>{j.externalId}</code>} {j.lastError&&<p>{j.lastError}</p>}<div style={{display:'flex',gap:6,marginTop:6}}><button className="app-button" onClick={()=>setOpenJob(openJob===j._id?null:j._id)}>{openJob===j._id?'Hide log':'View log'}</button>{j.status==='failed'&&<button className="app-button" onClick={()=>run('retry',()=>api.post(`/jobs/${j._id}/retry`),'Retry queued.')}>Retry</button>}</div>{openJob===j._id&&j.logs.map((l,i)=><p key={i}>{fmt(l.at)} · {l.msg}</p>)}</div>)}</div>}
    <div className="app-card"><h3>Approval history</h3><div className="event-list">{events.map(e=><div key={e._id}><strong>{e.action.replace('_',' ')}</strong><span>{e.note}</span><span>{fmt(e.at)}</span></div>)}</div></div>
   </aside>
  </div>
 </div>
}
