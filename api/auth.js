
const crypto = require('crypto');

// GSP ROLEX LOGIN CONFIGURATION
const ADMIN_PASSWORD = 'GSP-Admin@Rlx#7291!';
const USER_PASSWORD = 'GSP-User@Rlx#6382!';

const SESSION_SECRET =
  'GSP_ROLEX_PRIVATE_SESSION_9xK7mP4vQ2!aL8zN6wR5';

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({
      error: 'Method not allowed'
    });
  }

  const password = String(req.body?.password || '');

  function safeCompare(a, b) {
    const x = Buffer.from(a);
    const y = Buffer.from(b);

    return x.length === y.length &&
      crypto.timingSafeEqual(x, y);
  }

  let role = null;

  if (safeCompare(password, ADMIN_PASSWORD)) {
    role = 'admin';
  } else if (safeCompare(password, USER_PASSWORD)) {
    role = 'user';
  }

  if (!role) {
    return res.status(401).json({
      error: 'Incorrect password'
    });
  }

  const payload = Buffer.from(
    JSON.stringify({
      role,
      exp: Date.now() + 8 * 60 * 60 * 1000
    })
  ).toString('base64url');

  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  return res.status(200).json({
    role,
    token: payload + '.' + signature
  });
};
