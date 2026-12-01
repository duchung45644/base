import BotIcon from '@lucide/svelte/icons/bot';
import CalendarIcon from '@lucide/svelte/icons/calendar';
import CircleCheckBigIcon from '@lucide/svelte/icons/circle-check-big';
import FileTextIcon from '@lucide/svelte/icons/file-text';
import HouseIcon from '@lucide/svelte/icons/house';
import MailIcon from '@lucide/svelte/icons/mail';
import MessageCircleIcon from '@lucide/svelte/icons/message-circle';
import UsersIcon from '@lucide/svelte/icons/users';
import VideoIcon from '@lucide/svelte/icons/video';
import type { Component } from 'svelte';
import { resolve } from '$app/paths';
import { m } from '#lib/core/i18n/locale.ts';

export type NavRoute =
	'/(app)/[workspace]' | '/(app)/[workspace]/chat' | '/(app)/[workspace]/tasks';

export interface NavItem {
	key: string;
	label: () => string;
	icon: Component;
	/** The screen's route id; null while the screen does not exist yet. */
	route: NavRoute | null;
	/** True when only the exact address is "here" (Home is a prefix of every other address). */
	exact?: boolean;
}

// The old app's order (owner, 09/10/2026): Home, Chat, Email, Tasks, Documents, Meetings,
// Calendar, People, then AI employees. A row without an address is drawn but cannot be opened.
export const NAV_ITEMS: NavItem[] = [
	{
		key: 'home',
		label: () => m.shell_nav_home(),
		icon: HouseIcon,
		route: '/(app)/[workspace]',
		exact: true
	},
	{
		key: 'chat',
		label: () => m.shell_nav_chat(),
		icon: MessageCircleIcon,
		route: '/(app)/[workspace]/chat'
	},
	{ key: 'email', label: () => m.shell_nav_email(), icon: MailIcon, route: null },
	{
		key: 'task',
		label: () => m.shell_nav_task(),
		icon: CircleCheckBigIcon,
		route: '/(app)/[workspace]/tasks'
	},
	{ key: 'docs', label: () => m.shell_nav_docs(), icon: FileTextIcon, route: null },
	{ key: 'meeting', label: () => m.shell_nav_meeting(), icon: VideoIcon, route: null },
	{ key: 'calendar', label: () => m.shell_nav_calendar(), icon: CalendarIcon, route: null },
	{ key: 'people', label: () => m.shell_nav_people(), icon: UsersIcon, route: null },
	{ key: 'ai', label: () => m.shell_nav_ai(), icon: BotIcon, route: null }
];

/** Whether the current address belongs to a row. */
export function isNavItemActive(item: NavItem, workspace: string, pathname: string): boolean {
	if (!item.route) return false;
	const href = resolve(item.route, { workspace });
	return item.exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}
