import { describe, expect, it } from 'vitest';
import { buildSlug, isReservedSlug, RESERVED_SLUGS } from './slug.ts';

describe('buildSlug', () => {
	it('turns a Vietnamese company name into a lowercase slug', () => {
		expect(buildSlug('Công ty Đại Phát')).toBe('cong-ty-dai-phat');
	});

	it('collapses separators and trims the ends', () => {
		expect(buildSlug('  Acme---HQ!!  ')).toBe('acme-hq');
	});

	it('returns an empty string when nothing usable is left', () => {
		expect(buildSlug('!?✓')).toBe('');
	});

	it('caps the slug at 40 characters without a trailing dash', () => {
		const slug = buildSlug(`${'a'.repeat(39)} b`);
		expect(slug).toBe('a'.repeat(39));
		expect(slug.length).toBeLessThanOrEqual(40);
	});
});

describe('isReservedSlug', () => {
	it('rejects the first segments reserved by the sitemap', () => {
		expect(isReservedSlug('login')).toBe(true);
		expect(isReservedSlug('workspaces')).toBe(true);
		expect(isReservedSlug('admin')).toBe(true);
		expect(isReservedSlug('LOGIN')).toBe(true);
	});

	it('allows an ordinary workspace slug', () => {
		expect(isReservedSlug('acme')).toBe(false);
	});

	it('keeps every reserved segment from the sitemap rule', () => {
		expect(RESERVED_SLUGS).toContain('favicon.ico');
		expect(RESERVED_SLUGS).toContain('_app');
	});
});
