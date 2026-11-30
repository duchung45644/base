// tweakcn exports shadcn's token names; our tokens are HeroUI's (tokens.css). This maps one to the
// other, so scripts/theme-add.mjs imports a tweakcn theme without hand edits. Same map as the
// HeroUI rename commit (ed4dd5d). shadcn has three neutral fills (muted, secondary,
// accent-as-hover) where HeroUI has one, `default`: muted becomes it, because muted text is read
// on it in both systems; text on it is the theme's foreground (secondary's text belonged to
// secondary's fill, which is dropped).
const RENAMED: Record<string, string> = {
	primary: 'accent',
	'primary-foreground': 'accent-foreground',
	card: 'surface',
	'card-foreground': 'surface-foreground',
	popover: 'overlay',
	'popover-foreground': 'overlay-foreground',
	muted: 'default',
	'muted-foreground': 'muted',
	destructive: 'danger',
	'destructive-foreground': 'danger-foreground',
	input: 'field-border',
	ring: 'focus',
	success: 'status-success',
	warning: 'status-warning',
	info: 'status-info'
};

/** Dropped: the extra neutral fills, the sidebar set (no part uses it), and what tweakcn derives. */
const DROPPED =
	/^(secondary(-foreground)?|accent|accent-foreground|sidebar(-.*)?|shadow-(color|opacity|blur|spread|offset-x|offset-y)|letter-spacing|spacing|tracking-(tighter|tight|wide|wider|widest))$/;

/** A tweakcn variable name in our vocabulary, or undefined when the app has no use for it. */
export function mapTweakcnToken(name: string): string | undefined {
	if (DROPPED.test(name)) return undefined;
	return RENAMED[name] ?? name;
}

export function mapTweakcnTokens(vars: Record<string, string>): Record<string, string> {
	const mapped: Record<string, string> = {};
	for (const [name, value] of Object.entries(vars)) {
		const target = mapTweakcnToken(name);
		if (target) mapped[target] = value;
	}
	// shadcn paints brand text with primary; ours is --link, starting from the same colour
	// (theme-add's --fix may then darken it apart from the button fill).
	if (mapped.accent && !mapped.link) mapped.link = mapped.accent;
	// shadcn's input is both the field edge and the switch's off track; ours splits them, and the
	// off state of a toggle control keeps 3:1 even where fields go borderless.
	if (mapped['field-border'] && !mapped['control-off'])
		mapped['control-off'] = mapped['field-border'];
	if (mapped.foreground && !mapped['default-foreground'])
		mapped['default-foreground'] = mapped.foreground;
	return mapped;
}
