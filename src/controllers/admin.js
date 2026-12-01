import { createHash, timingSafeEqual } from 'node:crypto';
import { getMessages } from '../models/files.js';

const hash = value => createHash('sha256').update(value).digest();

export function requireAdmin(req, res, next) {
  res.set('Cache-Control', 'no-store');
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || expected.length < 10) {
    return res.status(503).send('Укажите ADMIN_PASSWORD длиной от 10 символов в файле .env.');
  }
  const header = req.get('Authorization') ?? '';
  const match = header.match(/^Basic ([A-Za-z0-9+/=]+)$/i);
  const credentials = match ? Buffer.from(match[1], 'base64').toString('utf8') : '';
  if (!timingSafeEqual(hash(credentials), hash('admin:' + expected))) {
    res.set('WWW-Authenticate', 'Basic realm="Lab Admin", charset="UTF-8"');
    return res.status(401).send('Требуется вход администратора.');
  }
  next();
}

export async function inbox(req, res) {
  res.render('admin', { messages: await getMessages() });
}
