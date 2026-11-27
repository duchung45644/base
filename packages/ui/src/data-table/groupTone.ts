// Colours of a group's label pill, from the theme tokens only. tokens.css has no success or
// warning colour yet, so those two fall back to neutral until it gets them.
import type { GroupTone } from './flattenRows.ts';

const NEUTRAL = 'bg-foreground/10 text-foreground';

export const GROUP_TONE_CLASSES: Record<GroupTone, string> = {
	neutral: NEUTRAL,
	info: 'bg-primary/15 text-primary',
	success: NEUTRAL,
	warning: NEUTRAL,
	danger: 'bg-destructive/15 text-destructive'
};
