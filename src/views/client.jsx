import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

const links = [
  ['about', 'О клубе'], ['gallery', 'Галерея'], ['news', 'Новости'], ['contact', 'Обратная связь']
];

function Navigation({ label }) {
  return <nav aria-label={label}>{links.map(([id, title]) =>
    <a key={id} href={'#' + id}>{title}</a>
  )}</nav>;
}

function Weather() {
  const [text, setText] = useState('Загружаем погоду…');
  useEffect(() => {
    const request = new AbortController();
    fetch('/api/weather', { signal: request.signal })
      .then(response => {
        if (!response.ok) throw new Error('Погода недоступна');
        return response.json();
      })
      .then(data => setText(new Intl.NumberFormat('ru-RU').format(data.temperature) + ' °C'))
      .catch(error => {
        if (error.name !== 'AbortError') setText('Погода сейчас недоступна');
      });
    return () => request.abort();
  }, []);
  return <p className="weather">Москва · <span role="status">{text}</span> <a href="https://open-meteo.com/">Open-Meteo</a></p>;
}

function Rating({ value, onChange }) {
  return <fieldset>
    <legend>Оценка сайта</legend>
    <div className="rating">{[1, 2, 3, 4, 5].map(number =>
      <label key={number}>
        <input type="radio" name="rating" value={number} checked={value === number}
          onChange={() => onChange(number)} required />
        <span>{number}<span className="visually-hidden"> из 5</span></span>
      </label>
    )}</div>
  </fieldset>;
}

function Feedback() {
  const [rating, setRating] = useState(0);
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);

  async function send(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setSending(true);
    setStatus('');
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, rating })
      });
      if (!response.ok) {
        const result = await response.json();
        setStatus(result.error ?? 'Не удалось отправить сообщение.');
        return;
      }
      form.reset();
      setRating(0);
      setStatus('Сообщение отправлено.');
    } catch {
      setStatus('Не удалось отправить сообщение. Попробуйте ещё раз.');
    } finally {
      setSending(false);
    }
  }

  return <form onSubmit={send} className="feedback">
    <label>Имя<input name="name" autoComplete="name" maxLength="80" required /></label>
    <label>Email<input type="email" name="email" autoComplete="email" maxLength="160" required /></label>
    <label>Сообщение<textarea name="message" rows="4" maxLength="1500" required /></label>
    <Rating value={rating} onChange={setRating} />
    <button disabled={sending}>{sending ? 'Отправляем…' : 'Отправить'}</button>
    <p role="status">{status}</p>
  </form>;
}

function App({ gallery, news }) {
  const formatDate = date => new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
  return <>
    <header><div className="wrap bar"><a className="brand" href="/">Клуб выходного дня</a><Navigation label="Основная навигация" /></div></header>
    <main className="wrap">
      <section id="about">
        <h1>Клуб выходного дня</h1>
        <p>Мы собираемся по выходным, чтобы гулять на природе и открывать новые маршруты. Здесь можно посмотреть галерею, почитать новости и написать нам.</p>
        <Weather />
      </section>
      <section id="gallery">
        <h2>Галерея</h2>
        <div className="gallery">{gallery.map(item =>
          <figure key={item.image}><img src={item.image} alt={item.alt} /><figcaption>{item.title}</figcaption></figure>
        )}</div>
      </section>
      <section id="news">
        <h2>Новости</h2>
        {news.map(item => <article className="news" key={item.title}>
          <time dateTime={item.date}>{formatDate(item.date)}</time>
          <h3>{item.title}</h3><p>{item.text}</p>
        </article>)}
      </section>
      <section id="contact"><h2>Обратная связь</h2><Feedback /></section>
    </main>
    <footer><div className="wrap bar"><Navigation label="Навигация в подвале" /><a href="/admin">Админка</a></div></footer>
  </>;
}

const data = JSON.parse(document.getElementById('site-data').textContent);
createRoot(document.getElementById('root')).render(<App {...data} />);
