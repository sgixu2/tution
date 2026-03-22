const https = require('https');

function httpsPost(hostname, path, headers, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const opts = {
      hostname, path, method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }
    };
    const req = https.request(opts, res => {
      let raw = '';
      res.on('data', c => raw += c);
      res.on('end', () => {
        if (res.statusCode >= 400) return reject(new Error('HTTP ' + res.statusCode + ': ' + raw.slice(0, 400)));
        resolve(raw);
      });
    });
    req.on('error', reject);
    req.write(data); req.end();
  });
}

async function callNvidia(apiKey, prompt, maxTokens) {
  const raw = await httpsPost('integrate.api.nvidia.com', '/v1/chat/completions',
    { 'Authorization': 'Bearer ' + apiKey },
    { model: 'meta/llama-3.3-70b-instruct', max_tokens: maxTokens, messages: [{ role: 'user', content: prompt }] }
  );
  return JSON.parse(raw).choices[0].message.content;
}

async function callOpenAI(apiKey, prompt, maxTokens) {
  const raw = await httpsPost('api.openai.com', '/v1/chat/completions',
    { 'Authorization': 'Bearer ' + apiKey },
    { model: 'gpt-4o-mini', max_tokens: maxTokens, messages: [{ role: 'user', content: prompt }] }
  );
  return JSON.parse(raw).choices[0].message.content;
}

exports.handler = async (event) => {
  const cors = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: cors, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };

  try {
    const { prompt, maxTokens } = JSON.parse(event.body);
    if (!prompt) throw new Error('Missing prompt');

    const nvidiaKey = process.env.NVIDIA_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    let text = null;
    let lastError = '';

    // Try NVIDIA first
    if (nvidiaKey) {
      try {
        text = await callNvidia(nvidiaKey, prompt, maxTokens || 9000);
      } catch(e) {
        lastError = 'NVIDIA failed: ' + e.message;
        console.error(lastError);
      }
    }

    // Fallback to OpenAI
    if (!text && openaiKey) {
      try {
        text = await callOpenAI(openaiKey, prompt, maxTokens || 9000);
      } catch(e) {
        lastError = 'OpenAI failed: ' + e.message;
        console.error(lastError);
      }
    }

    if (!text) {
      throw new Error(
        'All providers failed. ' + lastError +
        ' Make sure NVIDIA_API_KEY and/or OPENAI_API_KEY are set in Netlify environment variables.'
      );
    }

    return {
      statusCode: 200,
      headers: { ...cors, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { ...cors, 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: err.message })
    };
  }
};
