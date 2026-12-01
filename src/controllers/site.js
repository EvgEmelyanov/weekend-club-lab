import { getContent, saveMessage } from '../models/files.js';
import { getWeather } from '../services/weather.js';

export async function home(req, res) {
  const content = await getContent();
  const initialData = JSON.stringify(content).replaceAll('<', '\\u003c');
  res.render('home', { initialData });
}

export async function feedback(req, res) {
  const { name, email, message, rating } = req.body ?? {};
  const validText = (value, limit) => typeof value === 'string' && value.trim() && value.length <= limit;
  if (!validText(name, 80) || !validText(email, 160) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      !validText(message, 1500) || ![1, 2, 3, 4, 5].includes(rating)) {
    return res.status(400).json({ error: 'Проверьте имя, email, текст и оценку от 1 до 5.' });
  }
  await saveMessage({ name: name.trim(), email: email.trim(), message: message.trim(), rating });
  res.status(201).json({ ok: true });
}

export async function weather(req, res) {
  try {
    res.json(await getWeather());
  } catch {
    res.status(503).json({ error: 'Погода сейчас недоступна.' });
  }
}
