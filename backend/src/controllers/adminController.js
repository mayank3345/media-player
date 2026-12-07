import jwt from 'jsonwebtoken';

export function login(req, res) {
  const { email, password } = req.body ?? {};
  if (!email || email !== process.env.ADMIN_EMAIL || !password || password !== process.env.ADMIN_PASSWORD || !process.env.JWT_SECRET) {
    return res.status(401).json({ error: 'Email or password is incorrect.' });
  }
  res.json({ token: jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: '12h' }) });
}
