import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Head from 'next/head';
import Article from './Article';
import styles from '../styles/Bookmarks.module.css';

function Bookmarks() {
  const bookmarks = useSelector((state) => state.bookmarks.value);
  const [articles, setArticles] = useState([]);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const base = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');
        const res = await fetch(`${base}/articles`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setArticles(Array.isArray(data.articles) ? data.articles : []);
      } catch (err) {
        console.error('Error fetching articles:', err);
        setArticles([]);
      }
    };
    fetchArticles();
  }, []);

  // Section "Bookmarks" (les favoris du store)
  let displayedBookmarks = <p>No article</p>;
  if (bookmarks.length > 0) {
    displayedBookmarks = bookmarks.map((a, i) => (
      <Article key={a._id || a.url || i} inBookmarks {...a} isBookmarked />
    ));
  }

  // Section "All Articles" (liste complète, étoile jaune si déjà bookmarké)
  const allArticles =
    articles.length > 0
      ? articles.map((a) => {
          const isBookmarked = bookmarks.some((b) => b.title === a.title);
          return (
            <Article
              key={a._id || a.url}
              {...a}
              isBookmarked={isBookmarked}
            />
          );
        })
      : <p>Loading articles...</p>;

  return (
    <div>
      <Head>
        <title>Morning News - Bookmarks</title>
      </Head>

      <div className={styles.container}>
        <h2 className={styles.title}>Bookmarks</h2>
        <div className={styles.articlesContainer}>{displayedBookmarks}</div>

        <h2 className={styles.title}>All Articles</h2>
        <div className={styles.articlesContainer}>{allArticles}</div>
      </div>
    </div>
  );
}

export default Bookmarks;
