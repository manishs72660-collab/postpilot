import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, ChevronDown, SlidersHorizontal, MoreHorizontal, Search, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import api, { errMsg } from '../api.js';
import { StatusBadge, Alert, fmt } from '../components/ui.jsx';

const FILTERS = ['', 'draft', 'approved', 'rejected', 'queued', 'scheduled', 'processing', 'published', 'failed'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [posts, setPosts] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [status, setStatus] = useState('');
  const [platform, setPlatform] = useState('');
  const [search, setSearch] = useState('');
  const [range, setRange] = useState('30 days');
  const [page, setPage] = useState(1);
  const [sortAsc, setSortAsc] = useState(false);
  const [menu, setMenu] = useState('');

  const load = useCallback(async () => {
    try {
      const [s, p, j] = await Promise.all([
        api.get('/dashboard'),
        api.get('/posts', { params: { status: status || undefined, limit: 100 } }),
        api.get('/jobs'),
      ]);
      setStats(s.data); setPosts(p.data.posts); setJobs(j.data.jobs); setErr('');
    } catch (e) { setErr(errMsg(e)); }
    finally { setLoading(false); }
  }, [status]);

  useEffect(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t); }, [load]);

  const totals = stats?.totals || {};
  const jobsByStatus = stats?.jobsByStatus || {};
  const jobTotal = Object.values(jobsByStatus).reduce((a, b) => a + b, 0);
  const successRate = jobTotal ? Math.round(((jobsByStatus.published || 0) / jobTotal) * 100) : 0;
  const waiting = (jobsByStatus.queued || 0) + (jobsByStatus.scheduled || 0);
  const scheduledPosts = posts.filter(p => p.status === 'scheduled');

  const platformPosts = useMemo(() => {
    const counts = { instagram: 0, facebook: 0, linkedin: 0, x: 0 };
    posts.forEach(p => (p.platforms || []).forEach(v => { if (counts[v] !== undefined) counts[v] += 1; }));
    return counts;
  }, [posts]);
  const platformTotal = Object.values(platformPosts).reduce((a, b) => a + b, 0);

  const chartData = useMemo(() => {
    const days = range === '7 days' ? 7 : range === '90 days' ? 90 : 30;
    const buckets = Array.from({ length: Math.min(days, 30) }, (_, i) => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (Math.min(days, 30) - 1 - i));
      return { date: date.toLocaleDateString([], { month: 'short', day: 'numeric' }), published: 0 };
    });
    jobs.filter(j => j.status === 'published').forEach(j => {
      const stamp = new Date(j.updatedAt || j.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' });
      const item = buckets.find(b => b.date === stamp);
      if (item) item.published += 1;
    });
    return buckets;
  }, [jobs, range]);

  const filteredJobs = useMemo(() => {
    let result = jobs.filter(j => (
      (!platform || j.platform === platform) &&
      (!status || j.status === status) &&
      (!search || (j.post?.topic || '').toLowerCase().includes(search.toLowerCase()))
    ));
    result = [...result].sort((a, b) => sortAsc
      ? new Date(a.updatedAt || 0) - new Date(b.updatedAt || 0)
      : new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
    return result;
  }, [jobs, platform, search, sortAsc, status]);

  const pageSize = 8;
  const pageCount = Math.max(1, Math.ceil(filteredJobs.length / pageSize));
  const visibleJobs = filteredJobs.slice((page - 1) * pageSize, page * pageSize);

  const retry = async (id) => {
    try { await api.post(`/jobs/${id}/retry`); await load(); }
    catch (e) { setErr(errMsg(e)); }
  };

  if (loading) return <div className="console-loading"><span/><span/><span/>Loading dashboard</div>;

  return (
    <div className="analytics-console">
      <header className="console-toolbar">
        <div><h1>Good morning, {stats?.userName || 'Manish'}</h1><p>Here's what's happening with your social content.</p></div>
        <div className="toolbar-actions">
          <div className="compact-menu">
            <button onClick={() => setMenu(menu === 'range' ? '' : 'range')}>{range}<ChevronDown size={13}/></button>
            {menu === 'range' && <div className="dropdown-menu">{['7 days','30 days','90 days','Custom range'].map(x => <button key={x} onClick={() => { setRange(x); setMenu(''); }}>{x}</button>)}</div>}
          </div>
          <button className="toolbar-control" aria-label="Date picker"><CalendarDays size={14}/><span>Dec 12</span></button>
          <select className="toolbar-control" value={platform} onChange={e => setPlatform(e.target.value)} aria-label="Platform filter">
            <option value="">All platforms</option><option value="instagram">Instagram</option><option value="facebook">Facebook</option>
          </select>
          <button className="toolbar-control" onClick={() => setMenu(menu === 'customize' ? '' : 'customize')}><SlidersHorizontal size={14}/><span>Customize</span></button>
          {menu === 'customize' && <div className="dropdown-menu customize-menu"><b>Visible sections</b><label><input type="checkbox" defaultChecked/>Publishing health</label><label><input type="checkbox" defaultChecked/>Upcoming content</label></div>}
          <div className="compact-menu">
            <button className="toolbar-icon" aria-label="More actions" onClick={() => setMenu(menu === 'more' ? '' : 'more')}><MoreHorizontal size={16}/></button>
            {menu === 'more' && <div className="dropdown-menu more-menu"><button onClick={load}>Refresh data</button><Link to="/posts">Open post list</Link></div>}
          </div>
        </div>
      </header>
      <Alert>{err}</Alert>

      <section className="console-layout">
        <div className="console-main">
          <section className="kpi-strip">
            <div><span>Published Posts</span><strong>{totals.publishedPosts ?? 0}</strong><small>Actual posts</small></div>
            <div><span>Scheduled Posts</span><strong>{totals.scheduledPosts ?? 0}</strong><small>Upcoming</small></div>
            <div><span>Engagement Rate</span><strong>—</strong><small>Platform API required</small></div>
            <div><span>Publishing Success</span><strong>{jobTotal ? `${successRate}%` : '—'}</strong><small>{jobsByStatus.published || 0} successful jobs</small></div>
          </section>

          <section className="performance-panel">
            <div className="performance-head">
              <div><span className="section-kicker">ANALYTICS</span><h2>Content Performance</h2><p>Track how your social content performs over time.</p></div>
              <div className="metric-tabs">{['7 days','30 days','90 days'].map(x => <button className={range === x ? 'active' : ''} key={x} onClick={() => setRange(x)}>{x}</button>)}</div>
            </div>
            <div className="engagement-meta">
              <div><span>Total Engagement</span><strong>Unavailable</strong><small>Social account analytics have not been connected.</small></div>
              <div className="metric-list"><span>Impressions <b>—</b></span><span>Reach <b>—</b></span><span>Likes <b>—</b></span><span>Comments <b>—</b></span><span>Shares <b>—</b></span></div>
            </div>
            <div className="chart-wrap">
              <div className="chart-label">PUBLISHING ACTIVITY <span>Actual job volume</span></div>
              {jobs.filter(j => j.status === 'published').length === 0 ? (
                <div className="chart-empty">No published jobs yet. Publishing activity will appear here after a post is delivered by the configured provider.</div>
              ) : (
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={chartData} margin={{ top: 12, right: 8, left: -22, bottom: 0 }}>
                  <defs><linearGradient id="postPilotFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FF751F" stopOpacity={0.18}/><stop offset="100%" stopColor="#FF751F" stopOpacity={0}/></linearGradient></defs>
                  <CartesianGrid stroke="#1B1B1B" vertical={false}/>
                  <XAxis dataKey="date" tick={{ fill:'#626262', fontSize:9 }} tickLine={false} axisLine={false}/>
                  <YAxis allowDecimals={false} tick={{ fill:'#626262', fontSize:9 }} tickLine={false} axisLine={false}/>
                  <Tooltip contentStyle={{ background:'#111111', border:'1px solid #242424', borderRadius:6, fontSize:10 }} labelStyle={{ color:'#858585' }}/>
                  <Area type="monotone" dataKey="published" name="Published jobs" stroke="#FF751F" strokeWidth={1.5} fill="url(#postPilotFill)" dot={false}/>
                </AreaChart>
              </ResponsiveContainer>
              )}
            </div>
          </section>

          <section className="weekly-section">
            <div className="section-heading"><div><span className="section-kicker">CALENDAR</span><h2>Weekly schedule</h2></div><Link to="/calendar">View full calendar <ChevronRight size={12}/></Link></div>
            <div className="weekly-list">
              {scheduledPosts.length ? scheduledPosts.slice(0,4).map(p => (
                <Link className="weekly-row" key={p._id} to={`/posts/${p._id}`}><span className="week-date">{p.scheduledAt ? new Date(p.scheduledAt).toLocaleDateString([], { weekday:'short', day:'2-digit' }) : 'Unscheduled'}</span><span className="week-platform">{p.platforms?.[0] || '—'}</span><b>{p.topic}</b><StatusBadge status={p.status}/></Link>
              )) : <div className="console-empty">No scheduled posts are available.</div>}
            </div>
          </section>

          <section className="activity-section">
            <div className="section-heading"><div><span className="section-kicker">OPERATIONS</span><h2>Recent publishing activity</h2></div></div>
            <div className="activity-toolbar">
              <label><Search size={13}/><input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search publishing jobs"/></label>
              <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
                {FILTERS.map(f => <option key={f} value={f}>{f ? f[0].toUpperCase()+f.slice(1) : 'All statuses'}</option>)}
              </select>
              <button onClick={() => setSortAsc(!sortAsc)}>Sort: {sortAsc ? 'Oldest' : 'Newest'} <ChevronDown size={12}/></button>
            </div>
            {visibleJobs.length ? <div className="activity-table-wrap"><table className="activity-table">
              <thead><tr><th>Post</th><th>Platform</th><th>Scheduled At</th><th>Published At</th><th>Status</th><th>Attempts</th><th>Actions</th></tr></thead>
              <tbody>{visibleJobs.map(j => <tr key={j._id}>
                <td><Link to={`/posts/${j.post?._id}`}>{j.post?.topic || 'Post'}</Link></td><td className="platform-cell">{j.platform}</td>
                <td>{j.runAt ? fmt(j.runAt) : 'Immediate'}</td><td>{j.status === 'published' ? fmt(j.updatedAt) : '—'}</td>
                <td><StatusBadge status={j.status === 'failed' ? 'failed' : j.status}/></td><td>{j.attempts}/{j.maxAttempts}</td>
                <td><Link className="table-action" to={`/posts/${j.post?._id}`}>View</Link>{j.status === 'failed' && <button className="table-action" onClick={() => retry(j._id)}>Retry</button>}</td>
              </tr>)}</tbody>
            </table></div> : <div className="console-empty">No publishing activity matches this view.</div>}
            <div className="pagination"><span>{filteredJobs.length} results</span><button disabled={page === 1} onClick={() => setPage(page - 1)}><ChevronLeft size={13}/></button><b>{page} / {pageCount}</b><button disabled={page === pageCount} onClick={() => setPage(page + 1)}><ChevronRight size={13}/></button></div>
          </section>
        </div>

        <aside className="insights-panel">
          <section>
            <div className="insight-heading"><span>Publishing health</span><span className="live-dot"/>Live</div>
            <div className="health-gauge" style={{ '--health': `${successRate * 3.6}deg` }}>
              <div><strong>{jobTotal ? `${successRate}%` : '—'}</strong><span>Success rate</span></div>
            </div>
            <div className="health-breakdown"><span><i className="published"/>Published <b>{jobsByStatus.published || 0}</b></span><span><i className="failed"/>Failed <b>{jobsByStatus.failed || 0}</b></span><span><i className="pending"/>Pending <b>{waiting}</b></span></div>
          </section>
          <section>
            <div className="insight-heading"><span>Platform distribution</span></div>
            <div className="distribution-list">
              {Object.entries(platformPosts).map(([name, count]) => <div key={name}><span>{name === 'x' ? 'X' : name[0].toUpperCase()+name.slice(1)} <b>{count}</b></span><div><i style={{width:`${platformTotal ? count/platformTotal*100 : 0}%`}}/></div></div>)}
            </div>
          </section>
          <section>
            <div className="insight-heading"><span>Connected accounts</span><b>0</b></div>
            <div className="account-status"><span>Instagram</span><small>Not connected</small></div><div className="account-status"><span>Facebook</span><small>Not connected</small></div>
            <p className="insight-note">Live OAuth connections are not configured.</p>
          </section>
          <section>
            <div className="insight-heading"><span>Upcoming content</span><Link to="/calendar">View all</Link></div>
            <div className="upcoming-list">{scheduledPosts.length ? scheduledPosts.slice(0,3).map(p => <Link key={p._id} to={`/posts/${p._id}`}><i>{p.platforms?.[0]?.slice(0,2).toUpperCase() || '—'}</i><span><b>{p.topic}</b><small>{p.scheduledAt ? fmt(p.scheduledAt) : 'Schedule pending'}</small></span></Link>) : <p className="insight-note">No upcoming posts.</p>}</div>
          </section>
          <section>
            <div className="insight-heading"><span>Queue activity</span></div>
            <div className="queue-grid"><span>Waiting<b>{waiting}</b></span><span>Processing<b>{jobsByStatus.processing || 0}</b></span><span>Completed<b>{jobsByStatus.published || 0}</b></span><span>Failed<b>{jobsByStatus.failed || 0}</b></span></div>
          </section>
        </aside>
      </section>
    </div>
  );
}
