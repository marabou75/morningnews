const express = require('express');
const router = express.Router();
const Article = require('../models/articles');

router.get('/api/articles', async (req, res) => {
  try {
    const docs = await Article.find().sort({ publishedAt: -1 }).limit(50).lean();
    const safe = docs.map(a => ({
      _id: a._id,
      title: a.title || 'Sans titre',
      author: (a.author && String(a.author).trim()) || 'Unknown',
      description: a.description || '',
      url: a.url || '#',
      urlToImage: a.urlToImage || 'https://picsum.photos/seed/noimg/800/450',
      publishedAt: a.publishedAt || new Date(0),
      content: a.content || ''
    }));
    res.json({ articles: safe });
  } catch (e) {
    console.error('GET /api/articles failed', e);
    res.status(500).json({ articles: [], error: 'db_failed' });
  }
});

module.exports = router;
