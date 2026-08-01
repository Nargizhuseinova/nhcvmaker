require('dotenv').config();
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const JWT_SECRET = process.env.JWT_SECRET || (IS_PROD ? (() => { throw new Error('JWT_SECRET is required in production'); })() : 'super_secret_jwt_key_change_me');
const DATABASE_PATH = process.env.DATABASE_PATH || path.join(__dirname, 'database.sqlite');
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || '';
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || '';
const PAYMENTS_CONFIGURED = Boolean(STRIPE_SECRET_KEY && !STRIPE_SECRET_KEY.includes('dummykey'));
const stripe = PAYMENTS_CONFIGURED ? require('stripe')(STRIPE_SECRET_KEY) : null;

app.disable('x-powered-by');

// Database setup
const db = new sqlite3.Database(DATABASE_PATH, (err) => {
  if (err) console.error('Database connection error:', err);
  else {
    console.log('Connected to SQLite database.');
    db.run('PRAGMA foreign_keys = ON;');
  }
});

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE,
      password TEXT,
      role TEXT DEFAULT 'user',
      is_pro INTEGER DEFAULT 0,
      exports_left INTEGER DEFAULT 10,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS cv_data (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE,
      data TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  if (ADMIN_EMAIL && ADMIN_PASSWORD.length >= 6 && ADMIN_PASSWORD.length <= 100) {
    const adminPasswordHash = bcrypt.hashSync(ADMIN_PASSWORD, 10);
    db.run(
      `INSERT OR IGNORE INTO users (email, password, role) VALUES (?, ?, 'admin')`,
      [ADMIN_EMAIL, adminPasswordHash],
      (err) => {
        if (err) console.error('Admin bootstrap failed:', err);
      }
    );
  } else if ((ADMIN_EMAIL || ADMIN_PASSWORD) && !IS_PROD) {
    console.warn('Set both ADMIN_EMAIL and an ADMIN_PASSWORD of 6-100 characters to bootstrap an admin account.');
  }
});

// --- Security Headers Middleware ---
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

// --- STRIPE WEBHOOK ROUTE MUST BE BEFORE express.json() ---
app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  if (!stripe || !STRIPE_WEBHOOK_SECRET) {
    return res.status(503).json({ error: 'Payment webhook is not configured' });
  }

  const sig = req.headers['stripe-signature'];
  if (typeof sig !== 'string') {
    return res.status(400).json({ error: 'Stripe signature is required' });
  }
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const userId = Number(session.client_reference_id);

    if (!Number.isInteger(userId) || userId <= 0) {
      console.error('Webhook checkout session is missing a valid user reference.');
      return res.status(400).json({ error: 'Invalid checkout user reference' });
    }

    return db.run(`UPDATE users SET is_pro = 1 WHERE id = ?`, [userId], function (err) {
      if (err) {
        console.error('Webhook PRO upgrade failed for user ' + userId, err);
        return res.status(500).json({ error: 'Failed to apply payment' });
      }
      if (this.changes === 0) return res.status(404).json({ error: 'Checkout user not found' });
      console.log(`Successfully upgraded user ${userId} to PRO via Stripe webhook.`);
      res.json({ received: true });
    });
  }

  res.json({ received: true });
});

// Parsers (Explicit 5MB Body Limit)
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// Express JSON Payload Error Handler Middleware
const payloadErrorHandler = (err, req, res, next) => {
  if (err?.type === 'entity.too.large' || err?.status === 413) {
    return res.status(413).json({
      error: 'Şəkil və ya CV məlumatı icazə verilən ölçüdən böyükdür.'
    });
  }
  if (res.headersSent) {
    return next(err);
  }
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }
  const status = Number.isInteger(err.status) ? err.status : 500;
  res.status(status).json({
    error: status >= 500 ? 'Internal server error' : (err.message || 'Request failed')
  });
};

app.use(payloadErrorHandler);

// Static files
const distPath = path.join(__dirname, 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
} else {
  app.use(express.static(path.join(__dirname)));
}

// Rate limiter
const rateLimiter = (limitWindowMs = 15 * 60 * 1000, maxRequests = 15) => {
  const records = new Map();

  return (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress || 'unknown';
    const now = Date.now();
    const existing = records.get(ip);
    const record = !existing || now - existing.startTime >= limitWindowMs
      ? { count: 1, startTime: now }
      : { count: existing.count + 1, startTime: existing.startTime };

    records.set(ip, record);

    if (records.size > 1000) {
      for (const [key, value] of records) {
        if (now - value.startTime >= limitWindowMs) records.delete(key);
      }
    }

    if (record.count > maxRequests) {
      return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    }

    next();
  };
};

// JWT Authentication Middleware
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const [scheme, token] = typeof authHeader === 'string' ? authHeader.split(' ') : [];
  
  if (scheme !== 'Bearer' || !token) return res.status(401).json({ error: 'Authorization token required' });
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err || !user || !Number.isInteger(user.id)) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Admin Auth Middleware
const adminMiddleware = (req, res, next) => {
  authMiddleware(req, res, () => {
    db.get(`SELECT role FROM users WHERE id = ?`, [req.user.id], (err, user) => {
      if (err) return res.status(500).json({ error: 'Error checking admin role' });
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin role required' });
      }
      next();
    });
  });
};

// --- AUTH API ---

const validateEmail = (email) => typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

// Register
app.post('/api/auth/register', rateLimiter(15 * 60 * 1000, 10), (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });
  if (!validateEmail(email)) return res.status(400).json({ error: 'Invalid email address' });
  if (typeof password !== 'string' || password.length < 6 || password.length > 100) {
    return res.status(400).json({ error: 'Password must be between 6 and 100 characters' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const hashedPassword = bcrypt.hashSync(password, 10);
  const role = 'user';

  db.run(
    `INSERT INTO users (email, password, role) VALUES (?, ?, ?)`,
    [normalizedEmail, hashedPassword, role],
    function (err) {
      if (err) {
        if (err.message && (err.message.includes('UNIQUE constraint failed') || err.message.includes('SQLITE_CONSTRAINT'))) {
          return res.status(400).json({ error: 'Email already registered' });
        }
        console.error('Registration DB error:', err);
        return res.status(500).json({ error: 'Error registering user' });
      }

      const token = jwt.sign({ id: this.lastID, email: normalizedEmail, role }, JWT_SECRET, { expiresIn: '7d' });
      res.status(201).json({
        token,
        user: { id: this.lastID, email: normalizedEmail, role, is_pro: 0, exports_left: 10 }
      });
    }
  );
});

// Login
app.post('/api/auth/login', rateLimiter(15 * 60 * 1000, 15), (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  if (!validateEmail(email)) return res.status(400).json({ error: 'Invalid email address' });
  if (password.length > 100) return res.status(400).json({ error: 'Invalid email or password' });

  const normalizedEmail = email.trim().toLowerCase();

  db.get(`SELECT * FROM users WHERE email = ?`, [normalizedEmail], (err, user) => {
    if (err) return res.status(500).json({ error: 'Error logging in' });
    if (!user) return res.status(400).json({ error: 'Invalid email or password' });

    if (typeof user.password !== 'string') {
      console.error(`User ${user.id} has an invalid password record.`);
      return res.status(500).json({ error: 'Error logging in' });
    }

    let passwordIsValid = false;
    try {
      passwordIsValid = bcrypt.compareSync(password, user.password);
    } catch (compareError) {
      console.error(`Password verification failed for user ${user.id}:`, compareError);
      return res.status(500).json({ error: 'Error logging in' });
    }
    if (!passwordIsValid) return res.status(400).json({ error: 'Invalid email or password' });

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      token,
      user: { id: user.id, email: user.email, role: user.role, is_pro: user.is_pro, exports_left: user.exports_left }
    });
  });
});

// Get profile
app.get('/api/auth/me', authMiddleware, (req, res) => {
  db.get(`SELECT id, email, role, is_pro, exports_left FROM users WHERE id = ?`, [req.user.id], (err, user) => {
    if (err || !user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  });
});

// --- CV DATA API ---

// Save CV
app.post('/api/cv/save', authMiddleware, (req, res) => {
  const { data: cvJsonString } = req.body || {};
  if (!cvJsonString || typeof cvJsonString !== 'string') {
    return res.status(400).json({ error: 'CV data is required' });
  }

  try {
    const parsed = JSON.parse(cvJsonString);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return res.status(400).json({ error: 'CV data must be a JSON object' });
    }
  } catch (e) {
    return res.status(400).json({ error: 'Invalid CV JSON payload' });
  }

  db.run(
    `INSERT INTO cv_data (user_id, data, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated_at = CURRENT_TIMESTAMP`,
    [req.user.id, cvJsonString],
    function (err) {
      if (err) return res.status(500).json({ error: 'Error saving CV data' });
      res.json({ success: true });
    }
  );
});

// Load CV
app.get('/api/cv/load', authMiddleware, (req, res) => {
  db.get(`SELECT data FROM cv_data WHERE user_id = ?`, [req.user.id], (err, row) => {
    if (err) return res.status(500).json({ error: 'Error loading CV data' });
    res.json({ data: row ? row.data : null });
  });
});

// Atomic Decrement Export Limit
app.post('/api/cv/export-decrement', authMiddleware, (req, res) => {
  db.run(
    `UPDATE users 
     SET exports_left = exports_left - 1 
     WHERE id = ? AND is_pro = 0 AND role != 'admin' AND exports_left > 0`,
    [req.user.id],
    function (err) {
      if (err) return res.status(500).json({ error: 'Error updating exports count' });
      
      const changes = this.changes;

      db.get(`SELECT id, email, role, is_pro, exports_left FROM users WHERE id = ?`, [req.user.id], (err, user) => {
        if (err || !user) return res.status(404).json({ error: 'User not found' });
        
        if (!user.is_pro && user.role !== 'admin' && changes === 0 && user.exports_left <= 0) {
          return res.status(403).json({ error: 'No exports left' });
        }
        
        res.json({ success: true, user });
      });
    }
  );
});

// --- ADMIN API ---

app.get('/api/admin/stats', adminMiddleware, (req, res) => {
  db.get(
    `SELECT 
      (SELECT COUNT(*) FROM users) as totalUsers,
      (SELECT COUNT(*) FROM users WHERE is_pro = 1) as proUsers`,
    [],
    (err, stats) => {
      if (err) return res.status(500).json({ error: 'Error loading stats' });
      res.json(stats);
    }
  );
});

app.get('/api/admin/users', adminMiddleware, (req, res) => {
  db.all(
    `SELECT id, email, role, is_pro, exports_left, created_at FROM users ORDER BY created_at DESC`,
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Error loading users' });
      res.json(rows);
    }
  );
});

app.post('/api/admin/toggle-pro', adminMiddleware, (req, res) => {
  const { userId, isPro } = req.body || {};
  if (!Number.isInteger(userId) || userId <= 0 || typeof isPro !== 'boolean') {
    return res.status(400).json({ error: 'Valid integer userId and isPro are required' });
  }

  db.run(`UPDATE users SET is_pro = ? WHERE id = ?`, [isPro ? 1 : 0, userId], function (err) {
    if (err) return res.status(500).json({ error: 'Error updating PRO status' });
    if (this.changes === 0) return res.status(404).json({ error: 'User not found' });
    res.json({ success: true });
  });
});

// --- STRIPE & PAYMENTS API ---

const requireFreeUser = (req, res, next) => {
  db.get(`SELECT role, is_pro FROM users WHERE id = ?`, [req.user.id], (err, user) => {
    if (err) return res.status(500).json({ error: 'Error checking subscription status' });
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.role === 'admin' || user.is_pro) {
      return res.status(409).json({ error: 'PRO is already active' });
    }
    next();
  });
};

app.post('/api/payments/checkout', authMiddleware, requireFreeUser, (req, res) => {
  if (!stripe) {
    if (IS_PROD) {
      return res.status(503).json({ error: 'Payment service unavailable' });
    }
    return db.run(`UPDATE users SET is_pro = 1 WHERE id = ?`, [req.user.id], function (err) {
      if (err) return res.status(500).json({ error: 'Error activating demo payment' });
      if (this.changes === 0) return res.status(404).json({ error: 'User not found' });
      res.json({ url: '/?payment=success' });
    });
  }

  stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [{
      price_data: {
        currency: 'usd',
        product_data: {
          name: 'Nova Pro - Lifetime Access',
          description: 'Unlimited PDF exports and premium templates',
        },
        unit_amount: 200, // $2.00
      },
      quantity: 1,
    }],
    mode: 'payment',
    success_url: `${req.protocol}://${req.get('host')}/?payment=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${req.protocol}://${req.get('host')}/?payment=cancel`,
    client_reference_id: String(req.user.id),
  }).then(session => {
    res.json({ url: session.url });
  }).catch(err => {
    console.error('Stripe Session Error:', err);
    if (IS_PROD) {
      return res.status(500).json({ error: 'Payment provider error' });
    }
    res.json({ url: `/api/payments/demo-success` });
  });
});

app.post('/api/payments/verify', authMiddleware, async (req, res) => {
  if (!stripe) return res.status(503).json({ error: 'Payment service unavailable' });

  const { sessionId } = req.body || {};
  if (typeof sessionId !== 'string' || !sessionId.startsWith('cs_') || sessionId.length > 255) {
    return res.status(400).json({ error: 'Valid checkout session is required' });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (String(session.client_reference_id) !== String(req.user.id) || session.payment_status !== 'paid') {
      return res.status(403).json({ error: 'Payment could not be verified' });
    }

    db.run(`UPDATE users SET is_pro = 1 WHERE id = ?`, [req.user.id], function (err) {
      if (err) return res.status(500).json({ error: 'Error activating PRO' });
      if (this.changes === 0) return res.status(404).json({ error: 'User not found' });

      db.get(`SELECT id, email, role, is_pro, exports_left FROM users WHERE id = ?`, [req.user.id], (profileError, user) => {
        if (profileError || !user) return res.status(500).json({ error: 'Error loading updated profile' });
        res.json({ success: true, user });
      });
    });
  } catch (err) {
    console.error('Stripe verification error:', err);
    res.status(502).json({ error: 'Payment provider verification failed' });
  }
});

// Catch-all 404 for unhandled API endpoints
app.all('/api/*', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// Catch-all route for SPA routing
app.get('*', (req, res) => {
  const indexPath = fs.existsSync(distPath)
    ? path.join(distPath, 'index.html')
    : path.join(__dirname, 'index.html');
  res.sendFile(indexPath);
});

// Final Error Handler
app.use(payloadErrorHandler);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running at http://127.0.0.1:${PORT}`);
});
