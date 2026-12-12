import React,{useState} from 'react';
import {Link} from 'react-router-dom';
import api,{errMsg} from '../api.js';
import {useAuth} from '../App.jsx';
import {Alert} from '../components/ui.jsx';
import {ArrowRight} from 'lucide-react';
export default function Login(){
  const {login}=useAuth();const [mode,setMode]=useState('login');
  const [f,setF]=useState({name:'',email:'demo@rudra.test',password:'Demo@1234'});const [err,setErr]=useState('');const [busy,setBusy]=useState(false);
  const set=k=>e=>setF({...f,[k]:e.target.value});
  const submit=async e=>{
    e.preventDefault();setErr('');setBusy(true);
    try{const {data}=await api.post(`/auth/${mode}`,mode==='login'?{email:f.email,password:f.password}:f);login(data.token,data.user);}
    catch(x){setErr(errMsg(x));}finally{setBusy(false);}
  };
  return <div className="login-page">
    <aside className="login-story"><Link className="brand" to="/welcome"><span className="brand-mark"><span/></span><span>PostPilot <b>AI</b></span></Link><div><h1>Write it with AI.<br/>Approve it. Publish with control.</h1><p>Content generation, claim checks, scheduling and publishing status in one workspace.</p></div><span>Publishing uses a clearly labeled mock provider.</span></aside>
    <main className="login-form-wrap"><form className="login-form" onSubmit={submit}><h2>{mode==='login'?'Log in':'Create account'}</h2>
      {mode==='register'&&<><label>Name</label><input value={f.name} onChange={set('name')} required/></>}
      <label>Email</label><input type="email" value={f.email} onChange={set('email')} required/>
      <label>Password</label><input type="password" value={f.password} onChange={set('password')} required minLength={6}/>
      <Alert>{err}</Alert><button className="app-button primary" disabled={busy}>{busy?'Please wait':mode==='login'?<>Log in <ArrowRight size={14}/></>:'Create account'}</button>
      <p className="login-switch">{mode==='login'?'New here?':'Have an account?'} <button type="button" onClick={()=>{setMode(mode==='login'?'register':'login');setErr('')}}>{mode==='login'?'Create account':'Log in'}</button></p>
      {mode==='login'&&<div className="demo-login">Demo login is prefilled: demo@rudra.test / Demo@1234</div>}
    </form></main>
  </div>
}
