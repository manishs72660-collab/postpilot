const router = require('express').Router();
const mongoose = require('mongoose');
const { Post, PublishJob } = require('../models');
const { wrap } = require('../middleware');

router.get('/', wrap(async (req, res) => {
  const user = new mongoose.Types.ObjectId(req.userId);
  const [postAgg, jobAgg, recentJobs] = await Promise.all([
    Post.aggregate([{ $match: { user } }, { $group: { _id: '$status', n: { $sum: 1 } } }]),
    PublishJob.aggregate([{ $match: { user } }, { $group: { _id: '$status', n: { $sum: 1 } } }]),
    PublishJob.find({ user: req.userId }).sort({ updatedAt: -1 }).limit(8).populate('post', 'topic'),
  ]);
  const posts = Object.fromEntries(postAgg.map((x) => [x._id, x.n]));
  const jobs = Object.fromEntries(jobAgg.map((x) => [x._id, x.n]));
  res.json({
    totals: {
      totalPosts: postAgg.reduce((a, b) => a + b.n, 0),
      scheduledPosts: posts.scheduled || 0,
      publishedPosts: posts.published || 0,
      failedJobs: jobs.failed || 0,
    },
    postsByStatus: posts,
    jobsByStatus: jobs,
    recentJobs,
  });
}));

module.exports = router;
