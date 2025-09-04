// backend/routes/users.js
const express = require('express');
const router = express.Router();
const uid2 = require('uid2');
const bcrypt = require('bcryptjs');        // ← bcryptjs, plus simple à shipper
const User = require('../models/users');

// POST /api/users/signup
router.post('/signup', async (req, res) => {
  try {
    let { username, email, password } = req.body || {};
    email = (email || '').trim().toLowerCase();
    username = (username || email || '').trim();

    if (!email || !password) {
      return res.status(200).json({ result: false, error: 'Missing or empty fields' });
    }

    const exists = await User.findOne({ $or: [{ email }, { username }] });
    if (exists) {
      return res.status(200).json({ result: false, error: 'User already exists' });
    }

    const hash = await bcrypt.hash(password, 10);
    const token = uid2(32);
    const user = await User.create({
      username,
      email,
      password: hash,
      token,
      canBookmark: true,
    });

    return res.json({
      result: true,
      token: user.token,
      user: { id: user._id, username: user.username, email: user.email },
    });
  } catch (e) {
    console.error('signup failed', e);
    return res.status(500).json({ result: false, error: 'server_error' });
  }
});

// POST /api/users/signin
router.post('/signin', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const mail = (email || '').trim().toLowerCase();
    if (!mail || !password) {
      return res.status(200).json({ result: false, error: 'Missing or empty fields' });
    }

    const user = await User.findOne({ email: mail });
    if (!user) return res.status(200).json({ result: false, error: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(200).json({ result: false, error: 'Invalid credentials' });

    return res.json({
      result: true,
      token: user.token,
      user: { id: user._id, username: user.username, email: user.email },
    });
  } catch (e) {
    console.error('signin failed', e);
    return res.status(500).json({ result: false, error: 'server_error' });
  }
});

// (facultatif) statut favori
router.get('/canBookmark/:token', async (req, res) => {
  try {
    const data = await User.findOne({ token: req.params.token });
    if (!data) return res.json({ result: false, error: 'User not found' });
    return res.json({ result: true, canBookmark: data.canBookmark });
  } catch (e) {
    console.error('canBookmark failed', e);
    return res.status(500).json({ result: false, error: 'server_error' });
  }
});

module.exports = router;
