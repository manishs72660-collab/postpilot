const router = require('express').Router();
const { z } = require('zod');
const { Post, PostEvent, PublishJob } = require('../models');
const { wrap, validate, HttpError } = require('../middleware');
const { generateContent } = require('../services/ai');
const { validateClaims, contentText } = require('../services/claims');
const { enqueuePublish } = require('../services/queue');
const config = require('../config');

const platformEnum = z.enum(['facebook', 'instagram']);
const generateSchema = z.object({
  businessName: z.string().trim().max(100).optional(),
  businessDetails: z.string().trim().min(10, 'Describe the business in at least 10 characters').max(1500),
  topic: z.string().trim().min(3).max(300),
  audience: z.string().trim().min(3).max(200),
  tone: z.string().trim().min(3).max(60),
  platforms: z.array(platformEnum).min(1, 'Pick at least one platform'),
});
const editSchema = z.object({
  caption: z.string().trim().min(1, 'Caption is required').max(2200),
  hashtags: z.array(z.string().trim().min(1)).max(30),
  cta: z.string().trim().max(300).default(''),
});
const publishSchema = z.object({
  mode: z.enum(['now', 'schedule']),
  scheduledAt: z.string().datetime({ offset: true }).optional(),
  platforms: z.array(platformEnum).min(1).optional(),
}).refine((d) => d.mode === 'now' || d.scheduledAt, { message: 'scheduledAt is required for scheduled publishing', path: ['scheduledAt'] });

const LOCKED = ['queued', 'scheduled', 'processing', 'published'];
const log = (post, userId, action, note) => PostEvent.create({
  post: post._id, user: userId, action, note,
  snapshot: { caption: post.caption, hashtags: post.hashtags, cta: post.cta },
});

async function own(req) {
  const post = await Post.findOne({ _id: req.params.id, user: req.userId });
  if (!post) throw new HttpError(404, 'Post not found');
  return post;
}

router.post('/generate', validate(generateSchema), wrap(async (req, res) => {
  const out = await generateContent(req.body);
  const post = await Post.create({ ...req.body, user: req.userId, caption: out.caption, hashtags: out.hashtags, cta: out.cta, claimWarnings: out.claimWarnings });
  await log(post, req.userId, 'generated', out.autoFixed ? 'AI draft (auto-corrected risky claims)' : 'AI draft generated');
  res.status(201).json({ post });
}));

router.get('/', wrap(async (req, res) => {
  const q = { user: req.userId };
  if (req.query.status) q.status = req.query.status;
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 20);
  const [posts, total] = await Promise.all([
    Post.find(q).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Post.countDocuments(q),
  ]);
  res.json({ posts, total, page, pages: Math.ceil(total / limit) });
}));

router.get('/:id', wrap(async (req, res) => {
  const post = await own(req);
  const [jobs, events] = await Promise.all([
    PublishJob.find({ post: post._id }).sort({ createdAt: 1 }),
    PostEvent.find({ post: post._id }).sort({ at: -1 }),
  ]);
  res.json({ post, jobs, events });
}));

router.put('/:id', validate(editSchema), wrap(async (req, res) => {
  const post = await own(req);
  if (LOCKED.includes(post.status)) throw new HttpError(409, `Post is ${post.status} and can no longer be edited`);
  Object.assign(post, req.body);
  post.claimWarnings = validateClaims(contentText(post));
  post.status = 'draft'; // any edit needs a fresh approval
  post.approvedAt = null; post.version += 1;
  await post.save();
  await log(post, req.userId, 'edited', 'Content edited - approval required again');
  res.json({ post });
}));

router.post('/:id/regenerate', validate(z.object({ feedback: z.string().trim().max(300).optional() })), wrap(async (req, res) => {
  const post = await own(req);
  if (LOCKED.includes(post.status)) throw new HttpError(409, `Post is ${post.status} and cannot be regenerated`);
  const out = await generateContent({ ...post.toObject(), feedback: req.body.feedback });
  Object.assign(post, { caption: out.caption, hashtags: out.hashtags, cta: out.cta, claimWarnings: out.claimWarnings, status: 'draft', approvedAt: null });
  post.version += 1;
  await post.save();
  await log(post, req.userId, 'regenerated', req.body.feedback ? `Regenerated: ${req.body.feedback}` : 'Regenerated');
  res.json({ post });
}));

router.post('/:id/approve', wrap(async (req, res) => {
  const post = await own(req);
  if (LOCKED.includes(post.status)) throw new HttpError(409, `Post is already ${post.status}`);
  const warnings = validateClaims(contentText(post));
  if (warnings.length) {
    post.claimWarnings = warnings; await post.save();
    throw new HttpError(422, 'Cannot approve: content has unsupported claims. Edit or regenerate first.', warnings);
  }
  post.status = 'approved'; post.approvedAt = new Date();
  await post.save();
  await log(post, req.userId, 'approved', 'Approved for publishing');
  res.json({ post });
}));

router.post('/:id/reject', validate(z.object({ reason: z.string().trim().max(300).optional() })), wrap(async (req, res) => {
  const post = await own(req);
  if (LOCKED.includes(post.status)) throw new HttpError(409, `Post is already ${post.status}`);
  post.status = 'rejected'; post.approvedAt = null;
  await post.save();
  await log(post, req.userId, 'rejected', req.body.reason || 'Rejected');
  res.json({ post });
}));

// Publishing is only possible after explicit approval.
router.post('/:id/publish', validate(publishSchema), wrap(async (req, res) => {
  const post = await own(req);
  if (post.status !== 'approved') throw new HttpError(409, 'Post must be approved before publishing');
  const { mode, scheduledAt } = req.body;
  let runAt = null;
  if (mode === 'schedule') {
    runAt = new Date(scheduledAt);
    if (runAt.getTime() < Date.now() + 10_000) throw new HttpError(400, 'Scheduled time must be in the future');
  }
  const platforms = req.body.platforms || post.platforms;
  const status = mode === 'schedule' ? 'scheduled' : 'queued';
  const jobs = [];
  for (const platform of platforms) {
    try {
      const job = await PublishJob.create({
        post: post._id, user: req.userId, platform, status, runAt,
        idempotencyKey: `${post._id}-${platform}`, maxAttempts: config.jobAttempts,
        logs: [{ level: 'info', msg: mode === 'schedule' ? `Scheduled for ${runAt.toISOString()}` : 'Queued for immediate publishing' }],
      });
      await enqueuePublish(job, runAt);
      jobs.push(job);
    } catch (e) {
      if (e.code === 11000) throw new HttpError(409, `Already submitted for ${platform} (idempotency key exists)`);
      throw e;
    }
  }
  post.platforms = platforms; post.status = status; post.scheduledAt = runAt;
  await post.save();
  await log(post, req.userId, 'publish_requested', mode === 'schedule' ? `Scheduled for ${runAt.toISOString()} on ${platforms.join(', ')}` : `Publish now on ${platforms.join(', ')}`);
  res.status(202).json({ post, jobs });
}));

module.exports = router;
