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
