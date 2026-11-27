// Colours of a group's label pill, from the theme tokens only: the tone's colour as text on a
// light tint of itself.
import type { GroupTone } from '../body/flattenRows.ts';

export const GROUP_TONE_CLASSES: Record<GroupTone, string> = {
	neutral: 'bg-foreground/10 text-foreground',
	info: 'bg-info/15 text-info',
	success: 'bg-success/15 text-success',
	warning: 'bg-warning/15 text-warning',
	danger: 'bg-destructive/15 text-destructive'
};
