import { describe, expect, it } from 'vitest';
import { isNavItemActive, type NavItem } from './navItems.ts';

const icon = (() => null) as unknown as NavItem['icon'];
const home: NavItem = {
	key: 'home',
	label: () => '',
	icon,
	route: '/(app)/[workspace]',
	exact: true
};
const chat: NavItem = { key: 'chat', label: () => '', icon, route: '/(app)/[workspace]/chat' };
const soon: NavItem = { key: 'email', label: () => '', icon, route: null };

describe('isNavItemActive', () => {
	it('matches a screen and the pages under it', () => {
		expect(isNavItemActive(chat, 'acme', '/acme/chat')).toBe(true);
		expect(isNavItemActive(chat, 'acme', '/acme/chat/c-abc')).toBe(true);
	});

	it('does not match a sibling that shares the start of the name', () => {
		expect(isNavItemActive(chat, 'acme', '/acme/chatter')).toBe(false);
	});

	it('keeps Home exact, since its address is the start of every other', () => {
		expect(isNavItemActive(home, 'acme', '/acme')).toBe(true);
		expect(isNavItemActive(home, 'acme', '/acme/chat')).toBe(false);
	});

	it('never marks a row that has no screen yet', () => {
		expect(isNavItemActive(soon, 'acme', '/acme/email')).toBe(false);
	});
});
