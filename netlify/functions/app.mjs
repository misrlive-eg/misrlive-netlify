import { Readable } from 'node:stream';
import handler from '../../server.js';

export default async (request, context) => {
  const url = new URL(request.url);
  const headers = {};
  request.headers.forEach((v, k) => { headers[k.toLowerCase()] = v; });
  headers.host = url.host;
  const ip = headers['x-nf-client-connection-ip'] || (context && context.ip) || '';
  headers['x-forwarded-for'] = ip;
  const body = ['GET', 'HEAD'].includes(request.method) ? Buffer.alloc(0) : Buffer.from(await request.arrayBuffer());
  const req = Readable.from(body.length ? [body] : []);
  Object.assign(req, { method: request.method, url: url.pathname + url.search, headers, socket: { remoteAddress: ip } });
  return await new Promise((resolve, reject) => {
    const out = { status: 200, headers: new Headers() };
    const res = {
      statusCode: 200,
      setHeader(k, v) { out.headers.set(k, String(v)); },
      getHeader(k) { return out.headers.get(k); },
      writeHead(code, h = {}) { out.status = code; for (const [k, v] of Object.entries(h)) out.headers.set(k, String(v)); return res; },
      on() { return res; },
      end(data) {
        const b = data == null ? null : typeof data === 'string' ? Buffer.from(data) : data;
        const nobody = out.status === 204 || out.status === 304 || request.method === 'HEAD';
        resolve(new Response(nobody || !b || !b.length ? null : b, { status: out.status, headers: out.headers }));
      },
    };
    Promise.resolve(handler(req, res)).catch(reject);
  });
};

export const config = { path: '/*', preferStatic: true };
