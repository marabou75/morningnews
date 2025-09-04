const fetch = require('node-fetch');
const Article = require('./models/articles');

module.exports = async function importArticles() {
  const KEY = process.env.NEW_API_KEY || process.env.NEWS_API_KEY;
  if (!KEY) { console.warn('importArticles: no NEWS_API_KEY'); return; }

  const r = await fetch(`https://newsapi.org/v2/top-headlines?sources=the-verge&apiKey=${KEY}`);
  const data = await r.json();
  const items = Array.isArray(data.articles) ? data.articles : [];
  if (!items.length) { console.warn('importArticles: empty feed'); return; }

  const docs = items.map(a => ({
    title: a.title || 'Sans titre',
    author: (a.author || 'Unknown').trim(),
    description: a.description || '',
    url: a.url || null,
    urlToImage: a.urlToImage || 'https://picsum.photos/seed/noimg/800/450',
    publishedAt: a.publishedAt ? new Date(a.publishedAt) : new Date(0),
    content: a.content || '',
  })).filter(d => d.url);

  // upsert idempotent par URL
  const ops = docs.map(d => ({
    updateOne: { filter: { url: d.url }, update: { $setOnInsert: d }, upsert: true }
  }));

  await Article.bulkWrite(ops, { ordered: false });

  // s’assurer que l’index existe bien
  await Article.collection.createIndex({ url: 1 }, { unique: true, sparse: true });

  console.log(`importArticles: upserted ${ops.length} (idempotent)`);
};
