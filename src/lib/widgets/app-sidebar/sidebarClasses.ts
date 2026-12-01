// Class strings the sidebar parts share. `group-data-[collapsible=icon]` is the mini state.

// The old app's rows: 22 px icons, a wide pill that is a blue gradient when current (a 40 px
// circle in mini), and the same row height whether or not the label shows.
export const NAV_BUTTON_CLASS =
	'transition-[width,height,margin,padding,gap,border-radius,box-shadow,background-color] duration-300 ease-in-out h-11 gap-3 rounded-[18px] px-3 text-[15px] font-normal [&_svg]:size-[22px] group-data-[collapsible=icon]:ms-[3.5px] group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:px-[9px]! group-data-[collapsible=icon]:rounded-full data-active:bg-linear-to-r data-active:from-accent data-active:to-[color-mix(in_oklab,var(--accent),black_35%)] data-active:text-accent-foreground data-active:shadow-lg data-active:shadow-accent/30';

// The label folds away (width and opacity) instead of switching off, and stays in the page for
// screen readers: a link keeps its name while the sidebar is mini.
export const NAV_LABEL_CLASS =
	'max-w-40 overflow-hidden whitespace-nowrap opacity-100 transition-[max-width,opacity] duration-300 ease-in-out group-data-[collapsible=icon]:max-w-0 group-data-[collapsible=icon]:opacity-0';

// The rows at the foot keep their height and do not animate; in mini each is a box centred on
// the axis of the menu circles above (the column is 64 px, the circles 40 px at a 3.5 px offset).
export const FOOTER_BUTTON_CLASS =
	'transition-none group-data-[collapsible=icon]:ms-[3.5px] group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!';

// The menus that open from the foot of the sidebar: roomy rows, a soft card for who or where you
// are, a clear shadow so the panel lifts off the photo behind it.
export const POPUP_CONTENT_CLASS =
	'w-72 min-w-72 rounded-2xl p-2 shadow-2xl ring-1 ring-foreground/10';
export const POPUP_HEADER_CLASS = 'mb-1.5 flex items-center gap-3 rounded-xl bg-default/70 p-3';
export const POPUP_ITEM_CLASS =
	'h-10 gap-3 rounded-xl px-3 text-[13px] font-medium [&_svg]:text-muted data-[variant=destructive]:[&_svg]:text-danger data-[variant=destructive]:data-highlighted:bg-danger/10';
export const POPUP_LABEL_CLASS =
	'px-3 pt-2 pb-1 text-[11px] font-semibold tracking-wider text-muted uppercase';
