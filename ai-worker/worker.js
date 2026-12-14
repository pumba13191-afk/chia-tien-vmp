// Cloudflare Worker: nhận câu đã ghép sẵn từ trang chia tiền, hỏi AI miễn phí (Gemini, dự phòng Groq), trả lại JSON.
// Khoá API nằm trong "Secrets" của Worker, KHÔNG nằm trong trang web.
//
// Biến cài trong Cloudflare (Settings → Variables and Secrets):
//   GEMINI_API_KEY   (Secret, bắt buộc)  khoá lấy ở https://aistudio.google.com/apikey
//   GROQ_API_KEY     (Secret, tuỳ chọn)  dự phòng khi Gemini hết lượt, lấy ở https://console.groq.com/keys
//   ALLOWED_ORIGINS  (Text, tuỳ chọn)    mặc định: https://pumba13191-afk.github.io
//   GEMINI_MODELS    (Text, tuỳ chọn)    thử lần lượt, cách nhau dấu phẩy
//   GROQ_MODEL       (Text, tuỳ chọn)

const DEFAULT_ORIGINS = 'https://pumba13191-afk.github.io';
const DEFAULT_GEMINI = 'gemini-3.1-flash-lite,gemini-3.5-flash-lite,gemini-2.5-flash-lite';
const DEFAULT_GROQ = 'openai/gpt-oss-20b';
const MAX_PROMPT = 8000;

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || DEFAULT_ORIGINS).split(',').map(s => s.trim()).filter(Boolean);
    const okOrigin = allowed.includes(origin) || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
    const cors = {
      'Access-Control-Allow-Origin': okOrigin ? origin : allowed[0] || '',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    };
    const reply = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' } });

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method === 'GET') return reply({ ok: true, gemini: !!env.GEMINI_API_KEY, groq: !!env.GROQ_API_KEY });
    if (req.method !== 'POST') return reply({ error: 'method' }, 405);
    if (!okOrigin) return reply({ error: 'origin' }, 403);

    let prompt = '';
    try { prompt = String((await req.json()).prompt || ''); } catch (e) {}
    if (!prompt || prompt.length > MAX_PROMPT) return reply({ error: 'prompt' }, 400);

    const errors = [];
    if (env.GEMINI_API_KEY) {
      for (const model of (env.GEMINI_MODELS || DEFAULT_GEMINI).split(',').map(s => s.trim()).filter(Boolean)) {
        try { return reply({ via: 'gemini:' + model, result: await askGemini(env.GEMINI_API_KEY, model, prompt) }); }
        catch (e) { errors.push(model + ': ' + e.message); }
      }
    }
    if (env.GROQ_API_KEY) {
      const model = env.GROQ_MODEL || DEFAULT_GROQ;
      try { return reply({ via: 'groq:' + model, result: await askGroq(env.GROQ_API_KEY, model, prompt) }); }
      catch (e) { errors.push('groq ' + model + ': ' + e.message); }
    }
    return reply({ error: errors.length ? errors.join(' | ') : 'no_key' }, 502);
  },
};

function pickJSON(text) {
  const s = String(text || '');
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b < a) throw new Error('không có JSON');
  return JSON.parse(s.slice(a, b + 1));
}

async function askGemini(key, model, prompt) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0, responseMimeType: 'application/json' },
    }),
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const j = await r.json();
  const text = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
  return pickJSON(text);
}

async function askGroq(key, model, prompt) {
  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
    body: JSON.stringify({ model, temperature: 0, response_format: { type: 'json_object' }, messages: [{ role: 'user', content: prompt }] }),
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const j = await r.json();
  return pickJSON(j.choices?.[0]?.message?.content);
}
