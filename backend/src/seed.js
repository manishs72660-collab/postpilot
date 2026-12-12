const bcrypt = require('bcryptjs');
const config = require('./config');
const { User, Post, PostEvent, PublishJob } = require('./models');
const { enqueuePublish } = require('./services/queue');

const base = {
  businessName: 'Chai & Co.',
  businessDetails: 'Cozy chai cafe in Patna serving kulhad chai, snacks and weekend live music.',
  audience: 'College students and young professionals in Patna',
  tone: 'Friendly',
};
const ago = (h) => new Date(Date.now() - h * 3600e3);

const SAMPLES = [
  { topic: 'Monsoon special kulhad chai', status: 'published', platforms: ['instagram', 'facebook'],
    caption: 'Rain outside, kulhad chai inside. Our monsoon special is brewed with fresh ginger and elaichi.', hashtags: ['#ChaiLovers', '#PatnaFoodies', '#MonsoonVibes', '#KulhadChai'], cta: 'Drop by this week and warm up with us.',
    jobs: [{ platform: 'instagram', status: 'published', attempts: 1 }, { platform: 'facebook', status: 'published', attempts: 2 }] },
  { topic: 'Weekend live music night', status: 'published', platforms: ['facebook'],
    caption: 'Live acoustic music this Saturday from 7 PM. Bring your friends and your favourite song request.', hashtags: ['#LiveMusic', '#PatnaEvents', '#WeekendPlans'], cta: 'Reserve your table in the comments.',
    jobs: [{ platform: 'facebook', status: 'published', attempts: 1 }] },
  { topic: 'New samosa combo', status: 'failed', platforms: ['instagram'],
    caption: 'Crispy samosa + chai combo, now on the menu. [fail]', hashtags: ['#SamosaTime', '#ChaiAndSamosa'], cta: 'Try the combo today.',
    jobs: [{ platform: 'instagram', status: 'failed', attempts: 4, lastError: 'MOCK instagram: simulated permanent failure ([fail] in caption)' }] },
  { topic: 'Diwali opening hours', status: 'scheduled', platforms: ['instagram', 'facebook'], scheduleInH: 26,
    caption: 'We stay open late this Diwali week, till 11 PM. Come celebrate with sweets and chai.', hashtags: ['#Diwali', '#PatnaCafe', '#FestiveSeason'], cta: 'See you at the cafe.',
    jobs: [{ platform: 'instagram', status: 'scheduled' }, { platform: 'facebook', status: 'scheduled' }] },
  { topic: 'Student discount announcement', status: 'approved', platforms: ['instagram'],
    caption: 'Students get 10% off every weekday with a valid ID. Study snacks included.', hashtags: ['#StudentLife', '#PatnaStudents', '#CafeDeals'], cta: 'Show your ID at the counter.' },
  { topic: 'Cold coffee launch', status: 'draft', platforms: ['instagram', 'facebook'],
    caption: 'Our new cold coffee is here, made with fresh milk and slow-roasted beans.', hashtags: ['#ColdCoffee', '#SummerSips'], cta: 'Ask for it at the counter.' },
  { topic: 'Health tonic promotion', status: 'rejected', platforms: ['facebook'],
    caption: 'Our herbal chai cures diabetes, 100% guaranteed!', hashtags: ['#HealthyChai'], cta: 'Buy now.',
    claimWarnings: [{ phrase: 'cures diabetes', reason: 'Medical cure claim' }, { phrase: '100% guaranteed', reason: 'Absolute guarantee claim' }] },
];

async function seedSamples(user) {
  if (await Post.countDocuments({ user: user._id })) return;
  let h = SAMPLES.length * 5;
  for (const s of SAMPLES) {
    const { jobs = [], scheduleInH, ...fields } = s;
    const runAt = scheduleInH ? new Date(Date.now() + scheduleInH * 3600e3) : null;
    const post = await Post.create({ ...base, ...fields, user: user._id, scheduledAt: runAt, approvedAt: ['draft', 'rejected'].includes(s.status) ? null : ago(h - 1), createdAt: ago(h) });
    const snap = { caption: post.caption, hashtags: post.hashtags, cta: post.cta };
    const ev = [{ action: 'generated', note: 'AI draft generated' }];
    if (s.status === 'rejected') ev.push({ action: 'rejected', note: 'Contains unsupported medical claims' });
    else if (s.status !== 'draft') ev.push({ action: 'approved', note: 'Approved for publishing' });
    if (jobs.length) ev.push({ action: 'publish_requested', note: runAt ? `Scheduled for ${runAt.toISOString()}` : 'Publish now' });
    if (['published', 'failed'].includes(s.status)) ev.push({ action: s.status, note: `Post ${s.status}` });
    await PostEvent.insertMany(ev.map((e, i) => ({ ...e, post: post._id, user: user._id, snapshot: snap, at: ago(h - i * 0.2) })));
    for (const j of jobs) {
      const logs = [{ level: 'info', msg: runAt ? `Scheduled for ${runAt.toISOString()}` : 'Queued for immediate publishing' }];
      if (j.status === 'published') logs.push({ level: 'success', msg: 'Published via MOCK' });
      if (j.status === 'failed') logs.push({ level: 'error', msg: `${j.lastError} - no retries left` });
      const doc = await PublishJob.create({
        post: post._id, user: user._id, platform: j.platform, status: j.status, attempts: j.attempts || 0,
        maxAttempts: config.jobAttempts, runAt, lastError: j.lastError, logs,
        externalId: j.status === 'published' ? `mock_${j.platform}_${Math.random().toString(36).slice(2, 10)}` : undefined,
        provider: j.status === 'published' ? 'MOCK' : undefined, idempotencyKey: `${post._id}-${j.platform}`,
      });
      if (j.status === 'scheduled') await enqueuePublish(doc, runAt); // real delayed job
    }
    h -= 5;
  }
  console.log('[seed] sample posts, jobs and history created');
}

async function seedDemo() {
  let user = await User.findOne({ email: config.demoEmail });
  if (!user) {
    user = await User.create({ name: 'Demo User', email: config.demoEmail, passwordHash: await bcrypt.hash(config.demoPassword, 10) });
    console.log(`[seed] demo user created: ${config.demoEmail}`);
  }
  await seedSamples(user);
}
module.exports = { seedDemo };