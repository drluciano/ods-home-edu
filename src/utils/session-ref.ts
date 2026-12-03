import { createHash } from 'crypto';

/**
 * A short, one-way reference to a session token for log lines.
 *
 * Session tokens are bearer credentials, and once a session can hold admin roles a leaked
 * token is a leaked admin login. Logs carry this reference instead: the same token always
 * gives the same reference, so an auditor can follow one session across log lines, but the
 * token cannot be recovered from it.
 *
 * @stig V-222444 | The application must not write sensitive data into the application logs.
 */
export function sessionRef(token: string | undefined | null): string {
	if (!token) {
		return 'not-set';
	}
	return `sess_${createHash('sha256').update(token).digest('hex').slice(0, 16)}`;
}
