import Badge from './avatar-badge.svelte';
import Fallback from './avatar-fallback.svelte';
import GroupCount from './avatar-group-count.svelte';
import Group from './avatar-group.svelte';
import Image from './avatar-image.svelte';
import Root from './avatar.svelte';

export {
	Root,
	Image,
	Fallback,
	Badge,
	Group,
	GroupCount,
	//
	Root as Avatar,
	Image as AvatarImage,
	Fallback as AvatarFallback,
	Badge as AvatarBadge,
	Group as AvatarGroup,
	GroupCount as AvatarGroupCount
};

/** Overlapping avatars with a "+N" whose names show in a tooltip. */
export { default as AvatarStack, type AvatarStackPerson } from './AvatarStack.svelte';
