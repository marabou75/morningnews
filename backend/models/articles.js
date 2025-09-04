const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, default: 'Unknown', trim: true },
  description: String,
  url: String,
  urlToImage: String,
  publishedAt: Date,
  content: String,
}, { versionKey: false });

/** IMPORTANT: index unique pour bloquer les doublons (par URL) */
articleSchema.index({ url: 1 }, { unique: true, sparse: true });

module.exports =
  mongoose.models.Article || mongoose.model('Article', articleSchema);
