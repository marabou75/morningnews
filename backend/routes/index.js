var express = require('express');
var router = express.Router();
const fetch = require('node-fetch');
const Article = require('../models/articles'); // <-- ajoute ça

const NEWS_API_KEY = process.env.NEW_API_KEY;

// Route NewsAPI existante (tu peux la garder)
router.get('/articles', (req, res) => {
  fetch(`https://newsapi.org/v2/top-headlines?sources=the-verge&apiKey=${NEWS_API_KEY}`)
    .then(r => r.json())
    .then(data => res.json({ articles: data.status === 'ok' ? data.articles : [] }))
    .catch(err => {
      console.error(err);
      res.status(500).json({ articles: [], error: 'fetch_failed' });
    });
});

// ➜ Nouvelle route utilisée par le frontend : lit depuis MongoDB
router.get('/api/articles', async (req, res) => {
  try {
    const docs = await Article.find().sort({ publishedAt: -1 }).limit(50).lean();
    res.json({ articles: docs });
  } catch (e) {
    console.error('GET /api/articles failed', e);
    res.status(500).json({ articles: [], error: 'db_failed' });
  }
});

module.exports = router;
