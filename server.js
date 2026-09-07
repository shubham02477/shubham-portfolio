const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const port = Number(process.env.PORT) || 8000;
const messagesDir = path.join(root, 'data');
const messagesFile = path.join(messagesDir, 'messages.json');
const mimeTypes = {'.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.pdf': 'application/pdf'};

function send(response, status, body, type = 'application/json; charset=utf-8') {
  response.writeHead(status, {'Content-Type': type, 'Cache-Control': 'no-store'});
  response.end(body);
}

function collectBody(request) {
  return new Promise((resolve, reject) => {
    let body = '';
    request.on('data', chunk => { body += chunk; if (body.length > 100000) reject(new Error('Payload too large')); });
    request.on('end', () => resolve(body));
    request.on('error', reject);
  });
}

const server = http.createServer(async (request, response) => {
  if (request.method === 'POST' && request.url === '/api/contact') {
    try {
      const payload = JSON.parse(await collectBody(request));
      if (!payload.name || !payload.email || !payload.message) return send(response, 400, JSON.stringify({error: 'Name, email and message are required.'}));
      fs.mkdirSync(messagesDir, {recursive: true});
      const messages = fs.existsSync(messagesFile) ? JSON.parse(fs.readFileSync(messagesFile, 'utf8')) : [];
      messages.push({name: String(payload.name).slice(0, 120), email: String(payload.email).slice(0, 200), message: String(payload.message).slice(0, 5000), receivedAt: new Date().toISOString()});
      fs.writeFileSync(messagesFile, JSON.stringify(messages, null, 2));
      return send(response, 201, JSON.stringify({ok: true}));
    } catch { return send(response, 400, JSON.stringify({error: 'Invalid request.'})); }
  }

  let requested;
  try {
    requested = decodeURIComponent((request.url || '/').split('?')[0]);
  } catch {
    return send(response, 400, JSON.stringify({error: 'Bad request'}));
  }
  const relative = requested === '/' ? '/index.html' : requested;
  const filePath = path.resolve(root, `.${relative}`);
  const relativeToRoot = path.relative(root, filePath);
  if (relativeToRoot.startsWith('..') || path.isAbsolute(relativeToRoot) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    return send(response, 404, JSON.stringify({error: 'Not found'}));
  }
  response.writeHead(200, {'Content-Type': mimeTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream'});
  fs.createReadStream(filePath).pipe(response);
});

server.listen(port, () => console.log(`Portfolio running at http://localhost:${port}`));