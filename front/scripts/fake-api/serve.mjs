// The front on fixtures: the fake API on 127.0.0.1:<port + 1> and `vite dev` on <port>.
// Run from front/ (SvelteKit takes the working directory as its root).
// `?as=player` or `?as=organiser` on any page logs that request in with a fake token.
// The API cannot share the dev server's origin: SvelteKit's server fetch routes a
// same-origin URL to its own router and never reaches a Vite middleware.
import { createServer as createHttpServer } from 'node:http';
import { parseArgs } from 'node:util';
import { createServer } from 'vite';
import { respond, tokenFor } from './routes.js';
import { TOKEN_COOKIE } from '../../src/lib/session.js';

const { values } = parseArgs({
	options: { port: { type: 'string', default: '4173' }, host: { type: 'boolean', default: false } }
});
const port = Number(values.port);
const apiPort = port + 1;

const api = createHttpServer((req, res) => {
	const url = new URL(req.url, 'http://localhost');
	const token = req.headers.authorization?.replace(/^Token /, '') ?? null;
	const { status, body, type } = respond({ method: req.method, path: url.pathname, token });
	res.writeHead(status, { 'content-type': type ?? 'application/json' });
	res.end(type ? body : JSON.stringify(body));
});
await new Promise((resolve) => api.listen(apiPort, '127.0.0.1', resolve));

// Read by $env/static/private and by vite.config.js's /media proxy.
process.env.API_URL = `http://localhost:${apiPort}`;

const asCookie = {
	name: 'fake-api-as',
	configureServer(server) {
		server.middlewares.use((req, res, next) => {
			const token = tokenFor(new URL(req.url, 'http://localhost'));
			if (token) {
				// Replace any token cookie: the parser keeps the first of two.
				const cookie = `${TOKEN_COOKIE}=${token}`;
				const others = (req.headers.cookie ?? '').split('; ').filter((c) => c && !c.startsWith(`${TOKEN_COOKIE}=`));
				req.headers.cookie = [...others, cookie].join('; ');
				res.setHeader('Set-Cookie', `${cookie}; Path=/; SameSite=Lax`);
			}
			next();
		});
	}
};

const vite = await createServer({
	server: { port, strictPort: true, host: values.host },
	plugins: [asCookie]
});
await vite.listen();
vite.printUrls();

const close = async () => {
	await vite.close();
	api.close();
	process.exit(0);
};
process.on('SIGINT', close);
process.on('SIGTERM', close);
