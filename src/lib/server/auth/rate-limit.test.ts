import { describe, expect, it } from 'vitest';
import { LoginLimiter } from './rate-limit.ts';

describe('LoginLimiter', () => {
	it('locks after max failures and unlocks once they age out', () => {
		let now = 0;
		const l = new LoginLimiter(2, 1000, () => now);
		l.fail('a');
		expect(l.locked('a')).toBe(false);
		l.fail('a');
		expect(l.locked('a')).toBe(true);
		expect(l.locked('b')).toBe(false);
		now = 1001;
		expect(l.locked('a')).toBe(false);
	});
	it('forgets expired keys instead of growing without bound', () => {
		let now = 0;
		const l = new LoginLimiter(2, 1000, () => now);
		for (let i = 0; i < 10_000; i++) l.fail(`user${i}`);
		now = 2000;
		l.fail('next');
		expect((l as unknown as { failures: Map<string, number[]> }).failures.size).toBe(1);
	});
});
