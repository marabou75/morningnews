// components/Article.js
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addBookmark, removeBookmark } from '../reducers/bookmarks';
import { addHiddenArticle } from '../reducers/hiddenArticles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBookmark, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import styles from '../styles/Article.module.css';

export default function Article(props) {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.user.value);
  const [imgOk, setImgOk] = useState(true);

  const handleHiddenArticle = () => dispatch(addHiddenArticle(props));

  const handleBookmarkClick = () => {
    if (!user?.token) return;
    const base = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');
    fetch(`${base}/users/canBookmark/${user.token}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.result && d.canBookmark) {
          if (props.isBookmarked) dispatch(removeBookmark(props));
          else dispatch(addBookmark(props));
        }
      })
      .catch(() => {});
  };

  const iconStyle = props.isBookmarked ? { color: '#E9BE59' } : {};

  // Fallback image si l’URL distante casse
  const imgSrc = imgOk
    ? (props.urlToImage || 'https://picsum.photos/seed/noimg/800/450')
    : 'https://picsum.photos/seed/noimg/800/450';

  return (
    <div className={styles.articles}>
      <div className={styles.articleHeader}>
        <h3>{props.title}</h3>
        <div>
          <FontAwesomeIcon
            onClick={handleBookmarkClick}
            icon={faBookmark}
            style={iconStyle}
            className={styles.bookmarkIcon}
            title={props.isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
          />
          <FontAwesomeIcon
            onClick={handleHiddenArticle}
            icon={faEyeSlash}
            className={styles.hideIcon}
            style={{ marginLeft: 12 }}
            title="Hide this article"
          />
        </div>
      </div>

      <h4 style={{ textAlign: 'right' }}>- {props.author}</h4>
      <div className={styles.divider} />

      {imgSrc && (
        <img
          src={imgSrc}
          alt={props.title || 'article image'}
          width={600}
          height={314}
          style={{ width: '100%', height: 'auto' }}
          onError={() => setImgOk(false)}
        />
      )}

      <p>{props.description}</p>
    </div>
  );
}
