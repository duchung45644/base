// Colours of a group's label pill, from the theme tokens only: the tone's colour as text on a
// light tint of itself.
import type { GroupTone } from '../body/flattenRows.ts';

export const GROUP_TONE_CLASSES: Record<GroupTone, string> = {
	neutral: 'bg-foreground/10 text-foreground',
	info: 'bg-status-info/15 text-status-info',
	success: 'bg-status-success/15 text-status-success',
	warning: 'bg-status-warning/15 text-status-warning',
	danger: 'bg-danger/15 text-danger'
};
