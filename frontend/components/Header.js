// frontend/components/Header.js
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login, logout } from '../reducers/user';
import { removeAllBookmark } from '../reducers/bookmarks';
import { unhideArticles } from '../reducers/hiddenArticles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faXmark, faEye } from '@fortawesome/free-solid-svg-icons';
import { Modal } from 'antd';
import Link from 'next/link';
import Moment from 'react-moment';
import styles from '../styles/Header.module.css';

const base = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');

function Header() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.value);

  const [date, setDate] = useState('2050-11-22T23:59:59');
  const [isModalVisible, setIsModalVisible] = useState(false);

  const [signUpUsername, setSignUpUsername] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signInUsername, setSignInUsername] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  useEffect(() => {
    setDate(new Date());
  }, []);

  async function postJson(url, body) {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const ct = r.headers.get('content-type') || '';
    const raw = await r.text();
    if (!ct.includes('application/json')) throw new Error(`Not JSON (status ${r.status})`);
    return JSON.parse(raw);
  }

  const handleRegister = async () => {
    if (!signUpUsername || !signUpPassword) return alert('Username et mot de passe requis');
    try {
      const data = await postJson(`${base}/users/signup`, {
        username: signUpUsername, email: signUpUsername, password: signUpPassword,
      });
      if (!data.result) return alert(data.error || 'Signup failed');
      const token = data.token || (data.user && data.user.token) || '';
      dispatch(login({ username: signUpUsername, token }));
      setSignUpUsername(''); setSignUpPassword(''); setIsModalVisible(false);
    } catch (e) { console.error('[signup] failed:', e); alert(e.message || 'Network error'); }
  };

  const handleConnection = async () => {
    if (!signInUsername || !signInPassword) return alert('Username et mot de passe requis');
    try {
      const data = await postJson(`${base}/users/signin`, {
        username: signInUsername, email: signInUsername, password: signInPassword,
      });
      if (!data.result) return alert(data.error || 'Signin failed');
      const token = data.token || (data.user && data.user.token) || '';
      dispatch(login({ username: signInUsername, token }));
      setSignInUsername(''); setSignInPassword(''); setIsModalVisible(false);
    } catch (e) { console.error('[signin] failed:', e); alert(e.message || 'Network error'); }
  };

  const handleLogout = () => { dispatch(logout()); dispatch(removeAllBookmark()); };

  const showModal = () => {
    const v = !isModalVisible;
    setIsModalVisible(v);
  };

  let modalContent = null;
  if (!user.isConnected) {
    modalContent = (
      <div className={styles.registerContainer}>
        <div className={styles.registerSection}>
          <p>Sign-up</p>
          <input type="text" placeholder="Username" id="signUpUsername"
            onChange={(e) => setSignUpUsername(e.target.value)} value={signUpUsername} />
          <input type="password" placeholder="Password" id="signUpPassword"
            onChange={(e) => setSignUpPassword(e.target.value)} value={signUpPassword} />
          <button id="register" onClick={() => { console.log('[btn] register'); handleRegister(); }}>
            Register
          </button>
        </div>
        <div className={styles.registerSection}>
          <p>Sign-in</p>
          <input type="text" placeholder="Username" id="signInUsername"
            onChange={(e) => setSignInUsername(e.target.value)} value={signInUsername} />
          <input type="password" placeholder="Password" id="signInPassword"
            onChange={(e) => setSignInPassword(e.target.value)} value={signInPassword} />
          <button id="connection" onClick={() => { console.log('[btn] connect'); handleConnection(); }}>
            Connect
          </button>
        </div>
      </div>
    );
  }

  const userSection = user.token ? (
    <div className={styles.logoutSection}>
      <p>Welcome {user.username} / </p>
      <button onClick={handleLogout}>Logout</button>
      <FontAwesomeIcon icon={faEye} onClick={() => dispatch(unhideArticles())} className={styles.unhideIcon} />
    </div>
  ) : (
    <div className={styles.headerIcons}>
      <FontAwesomeIcon onClick={showModal} className={styles.userSection} icon={isModalVisible ? faXmark : faUser} />
      <FontAwesomeIcon icon={faEye} onClick={() => dispatch(unhideArticles())} className={styles.unhideIcon} />
    </div>
  );

  return (
    <header className={styles.header}>
      <div className={styles.logoContainer}>
        <Moment className={styles.date} date={date} format="MMM Do YYYY" />
        <h1 className={styles.title}>Morning News</h1>
        {userSection}
      </div>

      <div className={styles.linkContainer}>
        <Link href="/"><span className={styles.link}>Articles</span></Link>
        <Link href="/bookmarks"><span className={styles.link}>Bookmarks</span></Link>
      </div>

      {isModalVisible && (
        <div id="react-modals">
          {/* support antd v4 (visible) et v5 (open) */}
          <Modal
            getContainer="#react-modals"
            className={styles.modal}
            visible={isModalVisible}
            open={isModalVisible}
            closable={false}
            footer={null}
          >
            {modalContent}
          </Modal>
        </div>
      )}
    </header>
  );
}

export default Header;
