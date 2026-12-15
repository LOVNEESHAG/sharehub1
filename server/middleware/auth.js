import jwt from 'jsonwebtoken';

export const JWT_SECRET = process.env.JWT_SECRET || 'sharehub_secret_key_2024';

export function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name, is_verified: user.is_verified },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
}

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. Please provide a valid token.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = { id: decoded.id, email: decoded.email, name: decoded.name, is_verified: decoded.is_verified };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

export function requireVerified(req, res, next) {
  requireAuth(req, res, (err) => {
    if (err) return;
    if (res.headersSent) return;
    if (req.user.is_verified !== 1) {
      return res.status(403).json({ error: 'Email verification required. Please verify your email before performing this action.' });
    }
    next();
  });
}
