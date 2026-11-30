import { describe, expect, it } from 'vitest';
import { buildLandingPath } from './landing.ts';

const acme = { slug: 'acme', name: 'Acme' };
const globex = { slug: 'globex', name: 'Globex' };

describe('buildLandingPath', () => {
	it('keeps a given next path', () => {
		expect(buildLandingPath('/acme/tasks', { items: [], lastUsed: null })).toBe('/acme/tasks');
	});

	it('sends a user with no workspace to create one', () => {
		expect(buildLandingPath('/', { items: [], lastUsed: null })).toBe('/new');
	});

	it('opens the last used workspace', () => {
		expect(buildLandingPath('/', { items: [acme, globex], lastUsed: 'globex' })).toBe('/globex');
	});

	it('opens the only workspace', () => {
		expect(buildLandingPath('/', { items: [acme], lastUsed: null })).toBe('/acme');
	});

	it('asks which one when there are several and the last used is gone', () => {
		expect(buildLandingPath('/', { items: [acme, globex], lastUsed: 'left' })).toBe('/workspaces');
	});
});
