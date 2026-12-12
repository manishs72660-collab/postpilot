import React, { useEffect, useState, createContext, useContext } from 'react';
import { Routes, Route, Navigate, NavLink, useNavigate, useLocation, Link } from 'react-router-dom';
import { LayoutDashboard, CalendarDays, Plus, Sparkles, Files, BarChart3, Link2, Settings, LogOut, Bell, Search, ChevronDown, Menu, Megaphone, CircleHelp, BookOpen, X } from 'lucide-react';
import api from './api.js';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Create from './pages/Create.jsx';
import PostDetail from './pages/PostDetail.jsx';
import Landing from './pages/Landing.jsx';
import WorkspacePages from './pages/WorkspacePages.jsx';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

function Shell({ children }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname]);
  const link = ({ isActive }) => `app-nav-link ${isActive ? 'active' : ''}`;
  const groups = [
    ['WORKSPACE', [
      ['Overview', '/', LayoutDashboard],
      ['Content Calendar', '/calendar', CalendarDays],
      ['Campaigns', '/posts', Megaphone],
      ['Create Post', '/create', Plus],
    ]],
    ['CONTENT', [
      ['AI Studio', '/ai-studio', Sparkles],
      ['All Posts', '/posts', Files],
      ['Drafts', '/posts?status=draft', Files],
      ['Scheduled', '/posts?status=scheduled', CalendarDays],
      ['Published', '/posts?status=published', Files],
      ['Failed', '/posts?status=failed', Files],
    ]],
    ['INSIGHTS', [['Analytics', '/analytics', BarChart3]]],
    ['MANAGEMENT', [
      ['Connected Accounts', '/accounts', Link2],
      ['Brand Settings', '/settings', Sparkles],
      ['Settings', '/settings', Settings],
    ]],
  ];
  return (
    <div className="app-shell">
      <aside className={`app-sidebar ${open ? 'open' : ''}`}>
        <Link className="brand" to="/"><span className="brand-mark"><span /></span><span>PostPilot <b>AI</b></span></Link>
        <div className="workspace-wrap">
          <button className="workspace-switcher" onClick={() => setWorkspaceOpen(!workspaceOpen)}>
            <span className="workspace-avatar">{user?.name?.slice(0,1) || 'M'}</span>
            <span><b>Personal workspace</b><small>{user?.email || 'Personal account'}</small></span>
            <ChevronDown size={14}/>
          </button>
          {workspaceOpen && <div className="workspace-menu"><button onClick={() => setWorkspaceOpen(false)}><span className="workspace-avatar">P</span>Personal workspace</button></div>}
        </div>
        <nav className="app-nav">
          {groups.map(([title, items]) => (
            <div className="nav-group" key={title}>
              <p>{title}</p>
              {items.map(([label, to, Icon]) => (
                <NavLink key={to} to={to} end={to === '/'} className={link}>
                  <Icon size={17} /><span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-support">
          <a href="/welcome#faq"><CircleHelp size={15}/>Help Center</a>
          <a href="/welcome"><BookOpen size={15}/>Documentation</a>
        </div>
        <div className="sidebar-user">
          <div className="avatar">{user?.name?.slice(0, 1) || 'U'}</div>
          <div><strong>{user?.name}</strong><span>Personal workspace</span></div>
          <button aria-label="Log out" onClick={logout}><LogOut size={16} /></button>
        </div>
      </aside>
      {open && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} />}
      <main className="app-main">
        <header className={`app-topbar ${location.pathname === '/' ? 'console-topbar' : ''}`}>
          <button className="mobile-menu" aria-label="Open navigation" onClick={() => setOpen(true)}><Menu size={20} /></button>
          <button className="workspace-switcher">Personal workspace <ChevronDown size={14} /></button>
          <div className="topbar-actions">
            <button aria-label="Search"><Search size={17} /></button>
            <button aria-label="Notifications"><Bell size={17} /></button>
          </div>
        </header>
        <div className="app-content">{children}</div>
      </main>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const nav = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('token')) return setReady(true);
    api.get('/auth/me').then((r) => setUser(r.data.user)).catch(() => localStorage.removeItem('token')).finally(() => setReady(true));
  }, []);

  const login = (token, u) => { localStorage.setItem('token', token); setUser(u); nav('/'); };
  const logout = () => { localStorage.removeItem('token'); setUser(null); nav('/login'); };

  if (!ready) return <div className="p-10 text-center text-slate-500">Loading...</div>;
  const guard = (el) => user ? <Shell>{el}</Shell> : <Navigate to="/login" replace />;

  return (
    <AuthCtx.Provider value={{ user, login, logout }}>
      <Routes>
        <Route path="/welcome" element={<Landing />} />
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
        <Route path="/" element={user ? guard(<Dashboard />) : <Landing />} />
        <Route path="/create" element={guard(<Create />)} />
        <Route path="/posts/:id" element={guard(<PostDetail />)} />
        <Route path="/posts" element={guard(<WorkspacePages page="posts" />)} />
        <Route path="/calendar" element={guard(<WorkspacePages page="calendar" />)} />
        <Route path="/ai-studio" element={guard(<WorkspacePages page="ai" />)} />
        <Route path="/analytics" element={guard(<WorkspacePages page="analytics" />)} />
        <Route path="/accounts" element={guard(<WorkspacePages page="accounts" />)} />
        <Route path="/settings" element={guard(<WorkspacePages page="settings" />)} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthCtx.Provider>
  );
}
