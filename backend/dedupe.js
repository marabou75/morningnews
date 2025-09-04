require('dotenv').config();
const mongoose = require('mongoose');
const Article = require('./models/articles');

(async () => {
  await mongoose.connect(process.env.MONGODB_URI, { dbName: undefined });

  const dupes = await Article.aggregate([
    { $match: { url: { $ne: null } } },
    { $group: { _id: '$url', ids: { $addToSet: '$_id' }, count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } }
  ]);

  let removed = 0;
  for (const d of dupes) {
    const [, ...toDelete] = d.ids;           // garde le 1er, supprime le reste
    if (toDelete.length) {
      const r = await Article.deleteMany({ _id: { $in: toDelete } });
      removed += r.deletedCount || 0;
    }
  }

  console.log(`Dedup terminé. Groupes: ${dupes.length}, documents supprimés: ${removed}`);
  await mongoose.disconnect();
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
