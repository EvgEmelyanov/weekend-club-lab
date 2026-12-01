export async function getWeather() {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.search = new URLSearchParams({
    latitude: '55.75',
    longitude: '37.62',
    current: 'temperature_2m'
  });
  const response = await fetch(url, { signal: AbortSignal.timeout(4500) });
  if (!response.ok) throw new Error('Open-Meteo: ' + response.status);
  const data = await response.json();
  const temperature = data.current?.temperature_2m;
  if (!Number.isFinite(temperature)) throw new Error('Температура отсутствует в ответе');
  return { temperature };
}
