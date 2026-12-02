// Conversations of the fake Chat API. Times are relative to "now" so the list always shows
// minutes, hours and dates, as a real one does. Every text is invented: nothing here is copied
// from a real chat.
import type { Conversation } from '../../lib/api/generated/chat/model/index.ts';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

interface SeedSender {
	id: string;
	displayName: string;
}
const ME: SeedSender = { id: 'user-1', displayName: 'Bạn' };
const sender = (id: string, displayName: string): SeedSender => ({ id, displayName });

type Last = Conversation['lastMessage'];
const text = (from: SeedSender, body: string, agoMs: number, now: number): Last => ({
	kind: 'text',
	text: body,
	sender: from,
	sentAt: new Date(now - agoMs).toISOString()
});
const media = (kind: 'image' | 'file', from: SeedSender, agoMs: number, now: number): Last => ({
	kind,
	sender: from,
	sentAt: new Date(now - agoMs).toISOString()
});

const special = (
	kind: 'voice' | 'call' | 'system',
	from: SeedSender,
	agoMs: number,
	now: number,
	extra: Partial<NonNullable<Last>> = {}
): Last => ({ kind, sender: from, sentAt: new Date(now - agoMs).toISOString(), ...extra });

// Tiny inline pictures so the group mosaic has something to draw without any file.
const swatch = (colour: string): string =>
	`data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="${colour}"/></svg>`)}`;
const MOSAIC = ['royalblue', 'seagreen', 'goldenrod', 'firebrick'].map(swatch);

interface Seed {
	id: string;
	name: string;
	kind: Conversation['kind'];
	agoMs: number;
	last: (now: number) => Last;
	isAi?: boolean;
	isPinned?: boolean;
	isArchived?: boolean;
	unreadCount?: number;
	extra?: Partial<Conversation>;
}

const SEEDS: Seed[] = [
	{
		id: 'c-hr',
		name: 'Nhân Sự',
		kind: 'direct',
		isAi: true,
		isPinned: true,
		agoMs: 4 * HOUR,
		last: (n) =>
			text(
				sender('ai-hr', 'Nhân Sự'),
				'Đơn nghỉ phép ngày 05/12 của anh/chị đã được duyệt',
				4 * HOUR,
				n
			)
	},
	{
		id: 'c-legal',
		name: 'Pháp Chế',
		kind: 'direct',
		isAi: true,
		isPinned: true,
		agoMs: 3 * DAY,
		last: (n) =>
			text(sender('ai-legal', 'Pháp Chế'), 'Tôi có thể giúp gì cho hợp đồng này?', 3 * DAY, n)
	},
	{
		id: 'c-plan',
		name: 'Kế Hoạch',
		kind: 'direct',
		isAi: true,
		isPinned: true,
		agoMs: 52 * DAY,
		last: (n) =>
			text(sender('ai-plan', 'Kế Hoạch'), 'Kế hoạch tuần này đang thiếu ngày bắt đầu', 52 * DAY, n)
	},
	{
		id: 'c-eiol',
		name: 'Nhóm sản phẩm',
		kind: 'group',
		agoMs: MINUTE,
		last: (n) => text(sender('u-thai', 'Thái'), 'Bản web chưa đồng bộ với bản mới', MINUTE, n)
	},
	{
		id: 'c-work',
		name: 'Công việc chung',
		kind: 'group',
		unreadCount: 2,
		agoMs: 9 * MINUTE,
		last: (n) => media('image', sender('u-phong', 'Phong'), 9 * MINUTE, n),
		extra: { unreadMentionCount: 1, activeCall: { kind: 'video', participantCount: 3 } }
	},
	{
		id: 'c-feedback',
		name: 'Góp ý tính năng',
		kind: 'group',
		agoMs: 19 * MINUTE,
		last: (n) =>
			text(sender('u-minh', 'Minh'), 'Mọi người xem giúp mình mục góp ý số 12', 19 * MINUTE, n),
		extra: { isMuted: true, memberAvatarUrls: MOSAIC }
	},
	{
		id: 'c-docs',
		name: 'Tài liệu',
		kind: 'direct',
		agoMs: 2 * HOUR,
		last: (n) => text(ME, 'Mình đã tải bản mới lên rồi nhé', 2 * HOUR, n),
		extra: { isExternal: true, isOnline: true }
	},
	{
		id: 'c-abc',
		name: 'Nhóm thử',
		kind: 'group',
		agoMs: 2 * HOUR + MINUTE,
		last: (n) =>
			text(
				ME,
				'Thử gửi một tin nhắn dài hơn chiều rộng của dòng để xem phần bị cắt hiển thị ra sao',
				2 * HOUR + MINUTE,
				n
			)
	},
	{
		id: 'c-onepaper',
		name: 'Góp ý tài liệu',
		kind: 'group',
		unreadCount: 5,
		agoMs: 5 * HOUR,
		last: (n) => media('file', sender('u-phong', 'Phong'), 5 * HOUR, n),
		extra: { unreadMentionCount: 2 }
	},
	{
		id: 'c-report',
		name: 'Báo cáo kế hoạch',
		kind: 'group',
		agoMs: 5 * HOUR + 10 * MINUTE,
		last: (n) =>
			special('system', sender('u-phuong', 'Phương'), 5 * HOUR + 10 * MINUTE, n, {
				systemEvent: { type: 'memberAdded', target: sender('u-nien', 'Niên') }
			})
	},
	{
		id: 'c-test',
		name: 'Nhóm kiểm thử',
		kind: 'group',
		agoMs: 14 * HOUR,
		last: (n) =>
			special('call', sender('u-nien', 'Niên'), 14 * HOUR, n, {
				call: { kind: 'video', isMissed: true }
			})
	},
	{
		id: 'c-archived',
		name: 'Dự án đã xong',
		kind: 'group',
		isArchived: true,
		agoMs: 20 * DAY,
		last: (n) => text(sender('u-older', 'Hà'), 'Đã bàn giao, cảm ơn cả nhóm', 20 * DAY, n)
	}
];

/** Older group conversations so the list has more than one page (the page size is 30). */
const OLDER_GROUPS = 34;
const OLDER_SEEDS: Seed[] = Array.from({ length: OLDER_GROUPS }, (_, index): Seed => {
	const number = index + 1;
	const agoMs = (6 + number) * DAY;
	return {
		id: `c-older-${number}`,
		name: `Nhóm dự án ${String(number).padStart(2, '0')}`,
		kind: 'group',
		agoMs,
		last: (n) =>
			number === 1
				? special('voice', sender('u-older', 'Hà'), agoMs, n)
				: text(sender('u-older', 'Hà'), `Cập nhật số ${number}`, agoMs, n)
	};
});

export function buildConversations(now: number): Conversation[] {
	return [...SEEDS, ...OLDER_SEEDS].map((seed) => ({
		id: seed.id,
		kind: seed.kind,
		name: seed.name,
		isAi: seed.isAi ?? false,
		roleLabel: seed.isAi ? 'Chuyên viên' : undefined,
		isPinned: seed.isPinned ?? false,
		isArchived: seed.isArchived ?? false,
		unreadCount: seed.unreadCount ?? 0,
		lastMessage: seed.last(now),
		updatedAt: new Date(now - seed.agoMs).toISOString(),
		memberCount: seed.kind === 'group' ? 8 : undefined,
		...seed.extra
	}));
}
