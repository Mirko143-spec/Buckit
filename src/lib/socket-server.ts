import { Server } from 'socket.io';
import { createServer } from 'http';
import type { Socket } from 'socket.io';

const PORT = Number(process.env.PORT || 3001);
const APP_INTERNAL_URL = (
	process.env.APP_INTERNAL_URL || 'http://localhost:3000'
).replace(/\/$/, '');
const corsOrigin = process.env.SOCKET_CORS_ORIGIN || '*';

const httpServer = createServer();
const io = new Server(httpServer, {
	cors: { origin: corsOrigin },
});

// En enkel Socket.io-server som lyssnar på inkommande
// "emit"-förfrågningar och skickar vidare till rätt rum.
httpServer.on('request', (req, res) => {
	if (req.method === 'POST' && req.url === '/emit') {
		let body = '';
		req.on('data', (chunk) => (body += chunk));
		req.on('end', () => {
			try {
				const { roomId, event, data } = JSON.parse(body);
				io.to(roomId).emit(event, data);
				res.writeHead(200, { 'Content-Type': 'application/json' });
				res.end(JSON.stringify({ success: true }));
			} catch {
				res.writeHead(400, { 'Content-Type': 'application/json' });
				res.end(JSON.stringify({ error: 'Invalid request' }));
			}
		});
		return;
	}
	if (req.url === '/metrics') {
		const metrics = [
			'# HELP grupp5_socket_uptime_seconds Socket server uptime in seconds',
			'# TYPE grupp5_socket_uptime_seconds gauge',
			`grupp5_socket_uptime_seconds ${process.uptime().toFixed(3)}`,
			'# HELP grupp5_socket_resident_memory_bytes Resident memory used by the socket server',
			'# TYPE grupp5_socket_resident_memory_bytes gauge',
			`grupp5_socket_resident_memory_bytes ${process.memoryUsage().rss}`,
			'# HELP grupp5_socket_connections Current Socket.io connections',
			'# TYPE grupp5_socket_connections gauge',
			`grupp5_socket_connections ${io.engine.clientsCount}`,
			'# HELP grupp5_socket_build_info Build metadata for the socket server',
			'# TYPE grupp5_socket_build_info gauge',
			`grupp5_socket_build_info{commit="${process.env.GIT_COMMIT || 'unknown'}"} 1`,
		].join('\n');

		res.writeHead(200, {
			'Content-Type': 'text/plain; version=0.0.4; charset=utf-8',
			'Cache-Control': 'no-store',
		});
		res.end(`${metrics}\n`);
		return;
	}
	if (req.url === '/health') {
		res.writeHead(200, { 'Content-Type': 'text/plain' });
		res.end('ok');
		return;
	}
});

// Hantera Socket.io-anslutningar och händelser
io.on('connection', (socket: Socket) => {
	socket.on('join_room', ({ roomId, userId }) => {
		socket.join(roomId);
		socket.data.roomId = roomId;
		socket.data.userId = userId;
	});

	// Ansluter användaren till ett personligt rum för notisuppdateringar
	socket.on('join_notifications', ({ userId }: { userId: string }) => {
		socket.join(`user:${userId}`);
	});

	socket.on('send_message', async ({ message }: { message: string }) => {
		const roomId = socket.data.roomId;
		const userId = socket.data.userId;

		if (!roomId) {
			socket.emit('error', { message: 'Inget rum' });
			return;
		}

		if (!userId || userId === 'anonymous') {
			socket.emit('error', { message: 'Ingen användare - logga in först' });
			return;
		}

		const res = await fetch(
			`${APP_INTERNAL_URL}/api/chatrooms/${roomId}/messages`,
			{
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'X-User-Id': userId,
				},
				body: JSON.stringify({ message, userId }),
			},
		);

		if (!res.ok) {
			const error = await res.json();
			socket.emit('error', {
				message: error.error || 'Kunde inte skicka meddelande',
			});
			return;
		}

		const msg = await res.json();
		io.to(roomId).emit('receive_message', msg);
	});
});

httpServer.listen(PORT, '0.0.0.0', () => {
	console.log(`Socket.io server running on port ${PORT}`);
});
