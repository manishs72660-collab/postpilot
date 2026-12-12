const mongoose = require('mongoose');
const { Schema } = mongoose;

const User = mongoose.model('User', new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
}, { timestamps: true }));

const POST_STATUS = ['draft', 'approved', 'rejected', 'queued', 'scheduled', 'processing', 'published', 'failed'];

const Post = mongoose.model('Post', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  businessName: String,
  businessDetails: { type: String, required: true },
  topic: { type: String, required: true },
  audience: { type: String, required: true },
  tone: { type: String, required: true },
  platforms: [{ type: String, enum: ['facebook', 'instagram'] }],
  caption: { type: String, default: '' },
  hashtags: [String],
  cta: { type: String, default: '' },
  claimWarnings: [{ phrase: String, reason: String }],
  status: { type: String, enum: POST_STATUS, default: 'draft', index: true },
  scheduledAt: Date,
  approvedAt: Date,
  version: { type: Number, default: 1 },
}, { timestamps: true }));

// Approval / audit history
const PostEvent = mongoose.model('PostEvent', new Schema({
  post: { type: Schema.Types.ObjectId, ref: 'Post', index: true },
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  action: String, // generated, edited, regenerated, approved, rejected, publish_requested, published, failed
  note: String,
  snapshot: { caption: String, hashtags: [String], cta: String },
}, { timestamps: { createdAt: 'at', updatedAt: false } }));

// One job per post x platform. idempotencyKey is unique => no duplicate publishing.
const PublishJob = mongoose.model('PublishJob', new Schema({
  post: { type: Schema.Types.ObjectId, ref: 'Post', index: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  platform: { type: String, enum: ['facebook', 'instagram'] },
  idempotencyKey: { type: String, unique: true, required: true },
  status: { type: String, enum: ['queued', 'scheduled', 'processing', 'published', 'failed'], default: 'queued', index: true },
  attempts: { type: Number, default: 0 },
  maxAttempts: Number,
  runAt: Date,
  lastError: String,
  externalId: String,
  provider: String,
  logs: [{ at: { type: Date, default: Date.now }, level: String, msg: String }],
}, { timestamps: true }));

module.exports = { User, Post, PostEvent, PublishJob, POST_STATUS };
