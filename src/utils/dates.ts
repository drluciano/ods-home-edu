/** "02 Dec 2026", the military date style, in UTC so server and client agree. */
export function formatDate(date: Date | string): string {
	return new Date(date).toLocaleDateString('en-GB', {
		day: '2-digit',
		month: 'short',
		year: 'numeric',
		timeZone: 'UTC'
	});
}

/** "02 Dec 2026 14:05Z" for history entries. */
export function formatDateTime(date: Date | string): string {
	const d = new Date(date);
	const time = d.toISOString().slice(11, 16);
	return `${formatDate(d)} ${time}Z`;
}
