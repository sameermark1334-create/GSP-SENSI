
const crypto = require('crypto');

// GSP ROLEX PASSWORD CONFIG
const ADMIN_PASSWORD = 'adminsam';

const USER_PASSWORDS = [
  'GSP Rolex',
  'GSP ROLEX',
  'GSPROLEX',
  '777',
  '999'
];

// Private session signing key
const SESSION_SECRET =
  'GSP_ROLEX_SESSION_KEY_2026_X9pL7vQ4mN8zR2kW';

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
  } else if (
    USER_PASSWORDS.some(p => safeCompare(password, p))
  ) {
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
