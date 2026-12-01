import { describe, expect, it } from 'vitest';
import { MOTION_COOKIE, motionFrom } from './motion.js';

describe('motionFrom', () => {
	it('is off only for the stored off', () => {
		expect(motionFrom('off')).toBe('off');
	});

	it('is on for anything else, a missing cookie included', () => {
		for (const value of [undefined, 'on', 'OFF']) expect(motionFrom(value)).toBe('on');
	});

	it('names its cookie motion', () => {
		expect(MOTION_COOKIE).toBe('motion');
	});
});
