import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { fileURLToPath } from 'node:url';
import { home, feedback, weather } from './controllers/site.js';
import { inbox, requireAdmin } from './controllers/admin.js';

const app = express();
const local = relative => fileURLToPath(new URL(relative, import.meta.url));

app.disable('x-powered-by');
app.set('view engine', 'ejs');
app.set('views', local('./views/'));
app.use(express.static(local('../public/')));
app.get('/', home);
app.get('/api/weather', weather);
app.post('/api/feedback',
  rateLimit({ windowMs: 60_000, limit: 10, message: { error: 'Слишком много попыток. Повторите через минуту.' } }),
  express.json({ limit: '16kb' }), feedback);
app.get('/admin', rateLimit({
  windowMs: 15 * 60_000,
  limit: 15,
  skipSuccessfulRequests: true
}), requireAdmin, inbox);
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = error.status === 413 ? 413 : error.status === 400 ? 400 : 500;
  if (status === 500) console.error(error);
  res.status(status).json({ error: 'Не удалось обработать запрос.' });
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port));
