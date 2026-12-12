import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Menu, X, Check, CalendarDays, Sparkles, ShieldCheck, Send, Aperture, Share2 } from 'lucide-react';

const Section = ({ eyebrow, title, text, children, id, light = false }) => (
  <section className={`landing-section ${light ? 'light' : ''}`} id={id}>
    <div className="landing-wrap">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      {title && <h2 className="section-title">{title}</h2>}
      {text && <p className="section-text">{text}</p>}
      {children}
    </div>
  </section>
);

export default function Landing() {
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const nav = [['Product', 'product'], ['Features', 'features'], ['Workflow', 'workflow'], ['Integrations', 'integrations'], ['Pricing', 'pricing'], ['FAQ', 'faq']];
  return (
    <div className="landing">
      <header className={`landing-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="landing-nav-wrap">
          <Link className="brand landing-brand" to="/welcome"><span className="brand-mark"><span /></span><span>PostPilot <b>AI</b></span></Link>
          <nav className={menu ? 'open' : ''}>
            {nav.map(([label, id]) => <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>{label}</a>)}
          </nav>
          <div className="landing-auth"><Link to="/login" className="login-link">Log in</Link><Link to="/login" className="button primary small">Get started</Link></div>
          <button className="hamburger" aria-label="Toggle menu" onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
        </div>
      </header>

      <main>
        <section className="hero" id="product">
          <div className="hero-orb" />
          <div className="hero-content">
            <a className="announcement" href="#features">Introducing PostPilot AI <span>Smarter social media management</span><ArrowRight size={14} /></a>
            <h1><span className="landing-hero-accent">Create better content.</span><br /><span>Publish without the chaos.</span></h1>
            <p>Plan, create, review and publish social media content from one intelligent workspace. Let AI handle the repetitive work while you stay in control.</p>
            <div className="hero-actions"><Link className="button primary" to="/login">Start creating <ArrowRight size={16} /></Link><a className="button secondary" href="#workflow">Explore the platform</a></div>
            <div className="hero-proof"><span><Check />No complicated setup</span><span><Check />AI-powered workflows</span><span><Check />Human-controlled publishing</span></div>
          </div>
        </section>

        <section className="preview-section" id="features">
          <div className="landing-wrap">
            <div className="preview-frame">
              <div className="preview-label">LIVE PRODUCT DEMO</div>
              <div className="demo-window">
                <aside className="demo-sidebar">
                  <div className="brand"><span className="brand-mark"><span /></span><span>PostPilot <b>AI</b></span></div>
                  {['Overview','Content Calendar','Create Post','AI Studio','Published Posts','Drafts','Analytics','Connected Accounts','Settings'].map((x,i)=><div className={i===0?'selected':''} key={x}>{i===0?'▦':i===1?'□':i===2?'＋':i===3?'✦':i===4?'↗':i===5?'◫':i===6?'⌁':i===7?'◎':'⚙'}<span>{x}</span></div>)}
                </aside>
                <div className="demo-main">
                  <div className="demo-top"><span>Workspace / Personal</span><div><span className="demo-search">Search content...</span><span className="demo-bell">●</span><span className="demo-avatar">A</span></div></div>
                  <div className="demo-body">
                    <p className="demo-eyebrow">OVERVIEW</p><h3>Good morning, Alex</h3><p>Here's what's happening with your content.</p>
                    <div className="demo-kpis">{[['Total Posts','24','+4'],['Scheduled','8','This week'],['Published','13','+3'],['Engagement','4.8%','+0.6']].map(x=><div key={x[0]}><span>{x[0]}</span><strong>{x[1]}</strong><small>{x[2]}</small></div>)}</div>
                    <div className="demo-grid">
                      <div className="demo-panel calendar-panel"><div className="panel-head">Upcoming posts <a>View calendar</a></div>{[['12:30','Instagram','Summer launch'],['14:00','Facebook','Community story'],['09:00','LinkedIn','Founder update']].map((x,i)=><div className="post-row" key={x[2]}><b>{x[0]}</b><i>{i===0?'IG':i===1?'FB':'in'}</i><span><strong>{x[2]}</strong><small>{x[1]} · Scheduled</small></span></div>)}</div>
                      <div className="demo-panel"><div className="panel-head">Publishing activity</div><div className="activity-chart">{[44,58,48,70,62,82,76,91,68,88].map((h,i)=><i key={i} style={{height:`${h}%`}} />)}</div></div>
                      <div className="demo-panel"><div className="panel-head">Platform distribution</div><div className="platform-donut"><div><span>76%</span></div><ul><li><i className="ig"/>Instagram <b>42%</b></li><li><i/>Facebook <b>34%</b></li></ul></div></div>
                      <div className="demo-panel ai-panel"><div className="panel-head">AI suggestions <Sparkles size={14}/></div><p>Turn this week's product update into a platform-specific story.</p><button>Open AI Studio</button></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Section eyebrow="HOW IT WORKS" title="From idea to published post, in one workflow." text="Everything your content team needs, without switching between tools." id="workflow">
          <div className="workflow-layout">
            <div className="workflow-steps">{[['Plan','Organize content ideas and upcoming campaigns.'],['Create','Generate platform-ready content using AI.'],['Review','Edit, approve and validate content before publishing.'],['Publish','Schedule content and track publishing status.']].map(([title,text],i)=><div className={i===0?'active':''} key={title}><span>0{i+1}</span><div><h3>{title}</h3><p>{text}</p></div></div>)}</div>
            <div className="post-detail-mock">
              <div className="mock-top"><span>Post / Summer launch</span><b>Draft</b></div>
              <div className="mock-composer"><label>Post title</label><strong>Summer collection launch</strong><label>Caption</label><div className="mock-caption">A fresh season deserves a fresh start. Discover the new collection made for longer days.</div><label>Platforms</label><div className="mock-platforms"><span><Aperture/>Instagram</span><span><Share2/>Facebook</span></div><label>Media</label><div className="mock-media"><div>POST<br/>24</div></div><div className="mock-actions"><span>Approval pending</span><button>Schedule <CalendarDays size={14}/></button></div></div>
            </div>
          </div>
        </Section>

        <Section eyebrow="INTELLIGENT CONTENT CREATION" title="One idea. Multiple platform-ready posts." text="Adapt a single brief into content that fits each platform's format and audience.">
          <div className="ai-mock">
            <div className="ai-form"><label>Topic<input defaultValue="Launch a summer collection" /></label><label>Business description<textarea defaultValue="A sustainable apparel brand creating everyday essentials." /></label><div><label>Audience<input defaultValue="Design-conscious shoppers" /></label><label>Tone<select><option>Confident</option></select></label></div><label>Brand voice<input defaultValue="Warm, concise, considered" /></label><button><Sparkles size={16}/>Generate content</button></div>
            <div className="ai-output"><div className="tabs"><button className="active"><Aperture/>Instagram</button><button><Share2/>Facebook</button><button><Share2/>LinkedIn</button><button><Share2/>X</button></div><p className="generation"><span />Generation complete · 3 variants</p><div className="generated-card"><span className="post-avatar">P</span><div><b>PostPilot</b><p>Summer, reimagined.<br/><br/>Meet the pieces designed for warmer days and easier moments. Considered fabrics. Everyday versatility.</p><div>#SummerCollection #SustainableStyle</div></div></div><div className="output-actions"><button>Regenerate</button><button>Shorten</button><button>Expand</button><button>Change tone</button><button>Copy</button></div></div>
          </div>
        </Section>

        <Section eyebrow="AI + HUMAN CONTROL" title="Automation that keeps you in control." text="A guided workflow for AI-assisted creation and explicit human approval." id="integrations">
          <div className="node-flow">{['User brief','AI content','Platform adaptation','Content validation','Human approval','Scheduled publishing','Publishing report'].map((x,i)=><React.Fragment key={x}><div className={i===4?'node active':''}><span>{i===0?'01':i===6?'07':`0${i+1}`}</span>{x}</div>{i<6&&<b className="node-line" />}</React.Fragment>)}</div>
          <div className="capability-grid">{[['Brand-aware content','Reusable context shapes every draft.'],['Content quality validation','Risky claims are flagged before approval.'],['Human approval workflow','Nothing is published without an approved post.']].map(([t,d])=><article key={t}><ShieldCheck/><h3>{t}</h3><p>{d}</p><span><i />Built into the workflow</span></article>)}</div>
        </Section>

        <Section eyebrow="PLAN AHEAD" title="Your entire content schedule, at a glance." text="Plan campaigns, review ownership and keep publishing dates visible.">
          <div className="calendar-mock"><div className="calendar-toolbar"><b>December 2026</b><div><button>‹</button><button>Today</button><button>›</button></div><div className="calendar-filters"><span>Instagram</span><span>Facebook</span></div></div><div className="calendar-grid"><div className="weekdays">{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=><b key={x}>{x}</b>)}</div>{Array.from({length:35},(_,i)=><div className="day" key={i}><span>{i<30?i+1:''}</span>{i===4&&<div className="calendar-event ig"><Aperture/>Launch post</div>}{i===8&&<div className="calendar-event fb"><Share2/>Weekly update</div>}{i===15&&<div className="calendar-event ig"><Aperture/>Creator story</div>}{i===21&&<div className="calendar-event draft">Draft · Holiday</div>}</div>)}</div></div>
        </Section>

        <Section eyebrow="RELIABLE PUBLISHING" title="Publishing should be predictable." text="A visible job history with queue, retry and failure states.">
          <div className="jobs-mock"><table><thead><tr><th>Post</th><th>Platform</th><th>Scheduled time</th><th>Status</th><th>Attempts</th><th>Actions</th></tr></thead><tbody>{[['Summer collection','Instagram','Dec 12 · 12:30','Published','1'],['Community story','Facebook','Dec 12 · 14:00','Processing','1'],['Founder update','LinkedIn','Dec 13 · 09:00','Queued','1'],['Weekend edit','Instagram','Dec 13 · 16:00','Retry pending','2']].map((r,i)=><tr key={r[0]}><td><b>{r[0]}</b></td><td>{r[1]}</td><td>{r[2]}</td><td><span className={`status ${r[3].toLowerCase().replace(' ','')}`}>{r[3]}</span></td><td>{r[4]}</td><td>•••</td></tr>)}</tbody></table></div>
          <div className="evidence-list"><span><b>Background processing</b> via BullMQ</span><span><b>Retry handling</b> for transient failures</span><span><b>Publishing history</b> for every job</span><span><b>Duplicate prevention</b> by idempotency</span></div>
        </Section>

        <Section eyebrow="CONNECTED PLATFORMS" title="Every platform. One workspace." text="">
          <div className="platform-grid">{[['Instagram',Aperture,'Unavailable'],['Facebook',Share2,'Unavailable'],['LinkedIn',Share2,'Coming soon'],['X',Share2,'Coming soon']].map(([name,Icon,status])=><article key={name}><div><Icon/><span className="status-dot" /></div><h3>{name}</h3><p>{status}</p><button disabled>{status === 'Unavailable' ? 'Mock provider active' : 'Coming soon'}</button></article>)}</div>
        </Section>

        <Section eyebrow="MEASURE WHAT MATTERS" title="Understand your content performance." text="Reporting should be clearly separated from demos and unavailable integrations.">
          <div className="analytics-mock"><div className="analytics-note">Analytics preview · No live account data connected</div><div className="analytics-kpis">{[['Published posts','13'],['Impressions','—'],['Engagement','—'],['Likes','—']].map(([a,b])=><div><span>{a}</span><strong>{b}</strong></div>)}</div><div className="chart-mock"><div className="chart-head">Publishing activity <span>Last 30 days</span></div><div className="line-chart"><svg viewBox="0 0 700 180" preserveAspectRatio="none"><path d="M0 150 C90 130,120 145,180 105 S280 60,350 100 S470 115,520 65 S620 50,700 30"/><path className="fill" d="M0 150 C90 130,120 145,180 105 S280 60,350 100 S470 115,520 65 S620 50,700 30 L700 180 L0 180 Z"/></svg></div></div></div>
        </Section>

        <Section eyebrow="CONSISTENT BY DESIGN" title="Your brand voice, remembered." text="Reusable brand context keeps content consistent across drafts.">
          <div className="brand-layout"><div><h3>A profile that travels with every idea.</h3><p>Capture the details that make your content recognizable, then reuse them in the creation workflow.</p></div><div className="brand-form"><label>Business name<input defaultValue="North & Pine" /></label><label>Brand description<textarea defaultValue="Sustainable home goods for modern spaces." /></label><div><label>Audience<input defaultValue="Design-conscious homeowners" /></label><label>Preferred tone<select><option>Warm and confident</option></select></label></div><label>Writing style<textarea defaultValue="Short sentences. Clear benefits. No hype." /></label><button>Save Brand Profile</button></div></div>
        </Section>

        <Section eyebrow="BUILT FOR YOUR WORKFLOW" title="Everything connected to your content workflow." text="">
          <div className="integration-chip-row">{['Instagram','Facebook','LinkedIn','X'].map(x=><span key={x}>{x}<b>Social</b></span>)}</div>
          <div className="integration-chip-row">{['Gemini AI','Redis','MongoDB','BullMQ'].map(x=><span key={x}>{x}<b>Infrastructure</b></span>)}</div>
        </Section>

        <Section eyebrow="ILLUSTRATIVE PRICING" title="Simple plans. Better workflows." text="Illustrative plans shown for product evaluation. Billing is not currently enabled." id="pricing">
          <div className="pricing-grid">{[
            ['Starter','$0','Limited AI generation','Basic content creation','Draft management','Basic scheduling'],
            ['Creator','$19','Higher AI generation limits','Multi-platform content','Content calendar','Brand voice','Publishing management'],
            ['Agency','$49','Multiple workspaces','Team collaboration','Advanced workflow','Higher usage limits','Centralized management'],
          ].map((p,i)=><article className={i===1?'featured':''} key={p[0]}>{i===1&&<span className="recommended">Recommended</span>}<h3>{p[0]}</h3><p className="price">{p[1]}<small>/month</small></p><ul>{p.slice(2).map(x=><li key={x}><Check/> {x}</li>)}</ul><button disabled>Illustrative plan</button></article>)}</div>
        </Section>

        <Section eyebrow="SUPPORT" title="Questions, answered." text="" id="faq">
          <div className="faq-list">{[
            ['What is PostPilot AI?','PostPilot AI is an AI-assisted workspace for drafting, reviewing and publishing social content.'],
            ['How does AI content generation work?','The backend sends approved inputs to Gemini, then applies claim validation and an optional correction retry.'],
            ['Can I customize generated captions?','Yes. Edit captions, hashtags and CTAs directly in the post detail view.'],
            ['Which social platforms are supported?','Facebook and Instagram drafts and publishing jobs are supported; delivery is currently through a clearly labeled mock provider.'],
            ['Can I schedule posts in advance?','Yes, approved posts can be scheduled through the existing BullMQ publishing workflow.'],
            ['Can I approve posts before publishing?','Yes. Publishing is blocked until the post is explicitly approved.'],
            ['What happens if publishing fails?','The job records attempts and errors. Failed jobs can be retried from the post detail view.'],
            ['Is my social account data secure?','Authentication uses JWT and API routes require authorization. The mock provider does not connect to real social accounts.'],
          ].map(([q,a])=><details key={q}><summary>{q}<span>+</span></summary><p>{a}</p></details>)}</div>
        </Section>

        <section className="final-cta">
          <div><p className="eyebrow">START CREATING</p><h2>Your next great post starts here.</h2><p>Bring your ideas, content and publishing workflow together in one place.</p><div><Link className="button dark" to="/login">Get started <ArrowRight size={16}/></Link><a className="button secondary" href="#features">Explore features</a></div></div>
          <div className="final-composer"><div className="final-composer-head"><span>New post</span><b>Draft</b></div><label>Caption</label><p>Make room for ideas that keep moving.</p><label>Platforms</label><div><span><Aperture/>Instagram</span><span><Share2/>Facebook</span></div><button>Approve & schedule</button></div>
        </section>
      </main>
      <footer className="landing-footer"><div className="landing-wrap"><div className="footer-brand"><Link className="brand" to="/welcome"><span className="brand-mark"><span /></span><span>PostPilot <b>AI</b></span></Link><p>Social media, on autopilot.</p></div><div><b>Product</b><a href="#features">Overview</a><a href="#workflow">Workflow</a><a href="#pricing">Pricing</a></div><div><b>Resources</b><a href="#faq">FAQ</a><a href="#integrations">Integrations</a></div><div><b>Company</b><a href="#product">Contact</a><span>Privacy</span><span>Terms</span></div></div><div className="footer-bottom">© 2026 PostPilot AI</div></footer>
    </div>
  );
}
