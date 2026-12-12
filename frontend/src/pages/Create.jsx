import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Aperture, Share2 } from 'lucide-react';
import api, { errMsg } from '../api.js';
import { Alert } from '../components/ui.jsx';

const TONES = ['Friendly','Professional','Playful','Inspirational','Urgent','Luxury'];
export default function Create() {
  const nav = useNavigate();
  const [f,setF]=useState({businessName:'',businessDetails:'',topic:'',audience:'',tone:'Friendly',platforms:['instagram','facebook']});
  const [err,setErr]=useState(''); const [busy,setBusy]=useState(false);
  const set=k=>e=>setF({...f,[k]:e.target.value});
  const toggle=p=>setF({...f,platforms:f.platforms.includes(p)?f.platforms.filter(x=>x!==p):[...f.platforms,p]});
  const submit=async e=>{
    e.preventDefault();setErr('');setBusy(true);
    try{const {data}=await api.post('/posts/generate',f);nav(`/posts/${data.post._id}`);}
    catch(x){setErr(errMsg(x));setBusy(false);}
  };
  return (
    <form onSubmit={submit}>
      <div className="page-head"><div><h1>Create post</h1><p>Generate, review and publish from one workspace.</p></div></div>
      <Alert>{err}</Alert>
      <div className="composer-layout">
        <aside className="composer-left">
          <label>Business name<input value={f.businessName} onChange={set('businessName')} placeholder="Chai & Co."/></label>
          <label>Business details<textarea rows={5} value={f.businessDetails} onChange={set('businessDetails')} required placeholder="What you sell and what makes it different."/></label>
          <label>Topic / content brief<input value={f.topic} onChange={set('topic')} required placeholder="Launch of our summer menu"/></label>
          <label>Target audience<input value={f.audience} onChange={set('audience')} required placeholder="Design-conscious shoppers"/></label>
          <label>Tone<select value={f.tone} onChange={set('tone')} required>{TONES.map(t=><option key={t}>{t}</option>)}</select></label>
          <label>Platforms</label><div className="platform-options">
            {['instagram','facebook'].map(p=><label className={f.platforms.includes(p)?'selected':''} key={p}><input type="checkbox" checked={f.platforms.includes(p)} onChange={()=>toggle(p)} />{p==='instagram'?<Aperture size={13}/>:<Share2 size={13}/>}<span style={{textTransform:'capitalize'}}>{p}</span></label>)}
          </div>
        </aside>
        <section className="composer-center">
          <label>Generated caption preview<textarea className="caption-editor" readOnly value="Your generated caption will appear after AI generation. You can edit every part in the post detail view." /></label>
          <label>Hashtags<input readOnly value="#PostPilot #SocialContent"/></label>
          <label>Call to action<textarea className="cta-editor" readOnly value="Add an optional call to action after generation."/></label>
        </section>
        <aside className="composer-right">
          <label>Live platform preview</label>
          <div className="preview-device"><div className="preview-user"><i>P</i><strong>{f.businessName||'Your business'}</strong></div><p>{f.topic||'Your post topic will appear here.'}</p><div className="preview-media">MEDIA PREVIEW</div></div>
          <div className="quality-check"><p><i/>Claim validation enabled</p><p><i/>Human approval required</p><p><i/>Mock publishing provider</p></div>
          <div className="right-actions"><button className="app-button primary" disabled={busy||f.platforms.length===0}>{busy?'Generating...':<><Sparkles size={14}/>Generate with AI</>}</button></div>
        </aside>
      </div>
    </form>
  );
}
