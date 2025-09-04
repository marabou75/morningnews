// components/TopArticle.js
import { useDispatch, useSelector } from 'react-redux';
import { addBookmark, removeBookmark } from '../reducers/bookmarks';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBookmark } from '@fortawesome/free-solid-svg-icons';

export default function TopArticle(props) {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.user.value);

  const handleBookmarkClick = () => {
    if (!user?.token) return;
    const base = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');
    fetch(`${base}/users/canBookmark/${user.token}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.result && d.canBookmark) {
          if (props.isBookmarked) {
            dispatch(removeBookmark(props));
          } else {
            dispatch(addBookmark(props));
          }
        }
      })
      .catch(() => {});
  };

  const starred = props.isBookmarked ? { color: '#E9BE59' } : undefined;

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '2fr 3fr',
      gap: 16,
      alignItems: 'start',
      marginBottom: 24,
    }}>
      {props.urlToImage && (
        <img
          src={props.urlToImage}
          alt={props.title}
          style={{ width: '100%', height: 'auto', maxHeight: 340, objectFit: 'cover' }}
          onError={(e) => { e.currentTarget.src = 'https://picsum.photos/seed/noimg/800/450'; }}
        />
      )}

      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: '1.6rem' }}>{props.title}</h2>
          <FontAwesomeIcon
            icon={faBookmark}
            onClick={handleBookmarkClick}
            style={{ cursor: 'pointer', ...starred }}
          />
        </div>

        {props.author && <h4 style={{ margin: '6px 0', color: '#666' }}>{props.author}</h4>}
        {props.description && <p style={{ marginTop: 8 }}>{props.description}</p>}
      </div>
    </div>
  );
}
