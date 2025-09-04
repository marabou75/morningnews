// components/Home.js
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Head from 'next/head';
import Article from './Article';
import TopArticle from './TopArticle';
import styles from '../styles/Home.module.css';

function dedupeByUrlOrTitle(list) {
  const seen = new Set();
  const out = [];
  for (const a of list || []) {
    const k = a?.url || a?.title;
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(a);
  }
  return out;
}

export default function Home() {
  const bookmarks = useSelector((s) => s.bookmarks.value);
  const hiddenArticles = useSelector((s) => s.hiddenArticles.value);

  const [articlesData, setArticlesData] = useState([]);
  const [topArticle, setTopArticle] = useState(null);

  useEffect(() => {
    const base = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');
    fetch(`${base}/articles`)
      .then((r) => r.json())
      .then((d) => {
        const arr = Array.isArray(d.articles) ? d.articles : [];
        const uniq = dedupeByUrlOrTitle(arr);
        setTopArticle(uniq[0] || null);
        setArticlesData(uniq.slice(1));
      })
      .catch(() => { setTopArticle(null); setArticlesData([]); });
  }, []);

  const hidden = new Set((hiddenArticles || []).map((h) => h.title));
  // Si tu veux masquer les entrées sans image, remplace la ligne suivante par :
  // const list = articlesData.filter(a => !!a.urlToImage && !hidden.has(a.title));
  const list = articlesData.filter((a) => !hidden.has(a.title));

  return (
    <main className={styles.page}>
      <Head><title>Morning News - Home</title></Head>

      {topArticle && (
        <div className={styles.top}>
          <TopArticle
            {...topArticle}
            isBookmarked={!!bookmarks.find(
              b => b.url === topArticle.url || b.title === topArticle.title
            )}
          />
        </div>
      )}

      <h2 className={styles.sectionTitle}>Articles</h2>

      <div className={styles.articlesContainer}>
        {list.map((a, i) => {
          const isBookmarked = bookmarks.some(
            b => b.title === a.title || b.url === a.url
          );
          return <Article key={a._id || a.url || i} {...a} isBookmarked={isBookmarked} />;
        })}
      </div>
    </main>
  );
}
