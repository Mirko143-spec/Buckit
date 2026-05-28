export const dynamic = 'force-dynamic';

function buildMetrics() {
	const commit = process.env.GIT_COMMIT || 'unknown';
	const uptime = process.uptime().toFixed(3);
	const memory = process.memoryUsage();

	return [
		'# HELP grupp5_app_uptime_seconds App uptime in seconds',
		'# TYPE grupp5_app_uptime_seconds gauge',
		`grupp5_app_uptime_seconds ${uptime}`,
		'# HELP grupp5_app_resident_memory_bytes Resident memory used by the app',
		'# TYPE grupp5_app_resident_memory_bytes gauge',
		`grupp5_app_resident_memory_bytes ${memory.rss}`,
		'# HELP grupp5_app_heap_used_bytes Heap used by the app',
		'# TYPE grupp5_app_heap_used_bytes gauge',
		`grupp5_app_heap_used_bytes ${memory.heapUsed}`,
		'# HELP grupp5_app_build_info Build metadata for the app',
		'# TYPE grupp5_app_build_info gauge',
		`grupp5_app_build_info{commit="${commit}"} 1`,
	].join('\n');
}

export async function GET() {
	return new Response(`${buildMetrics()}\n`, {
		headers: {
			'Content-Type': 'text/plain; version=0.0.4; charset=utf-8',
			'Cache-Control': 'no-store',
		},
	});
}
