import { appendFile, readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

const data = new URL('../../data/', import.meta.url);

function readJson(file) {
  return readFile(new URL(file, data), 'utf8').then(JSON.parse);
}

export async function getContent() {
  const [gallery, news] = await Promise.all([readJson('gallery.json'), readJson('news.json')]);
  return { gallery, news };
}

let writes = Promise.resolve();

export function saveMessage(message) {
  const record = { id: randomUUID(), date: new Date().toISOString(), ...message };
  const next = writes.then(() => appendFile(new URL('messages.jsonl', data), JSON.stringify(record) + '\n'));
  writes = next.catch(() => {});
  return next;
}

export async function getMessages() {
  await writes;
  const text = await readFile(new URL('messages.jsonl', data), 'utf8').catch(error => {
    if (error.code === 'ENOENT') return '';
    throw error;
  });
  return text.split('\n').filter(Boolean).map(line => JSON.parse(line)).reverse();
}
