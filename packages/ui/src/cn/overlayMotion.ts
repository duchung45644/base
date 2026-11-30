// HeroUI's overlay motion (base/overlay-motion.css keyframes) on bits-ui's floating parts.
// Durations and curves are ours (tokens.css --motion-*, --ease-*), so reduced motion and the
// motion standard apply; HeroUI supplies the keyframes only.
// HeroUI animates on React Aria's data-entering / data-exiting with data-placement; bits-ui marks
// the same moments as data-state open / closed with data-side, and waits for the exit animation
// before unmounting. Bottom-placed content enters from slightly above (-ny), and so on.
export const OVERLAY_MOTION =
	'data-open:[animation:heroui-overlay-enter-95_var(--motion-fast)_var(--ease-enter)] data-[side=bottom]:data-open:[animation-name:heroui-overlay-enter-95-ny] data-[side=top]:data-open:[animation-name:heroui-overlay-enter-95-y] data-[side=left]:data-open:[animation-name:heroui-overlay-enter-95-x] data-[side=right]:data-open:[animation-name:heroui-overlay-enter-95-nx] data-closed:pointer-events-none data-closed:[animation:heroui-overlay-exit_var(--motion-fast)_var(--ease-exit)]';

// HeroUI's menu item (components/menu-item.css). bits-ui marks the pointer and the keyboard item
// alike as data-highlighted, so both take HeroUI's hover fill; bits-ui also moves real focus to
// the item, so the keyboard item gets HeroUI's :focus-visible ring on top (the pointer does not).
// Disabled is the empty attribute, so HeroUI's status-disabled is applied on presence.
export const MENU_ITEM =
	'menu-item text-sm select-none data-highlighted:bg-default data-disabled:status-disabled data-inset:ps-8 [&_svg]:pointer-events-none [&_svg]:shrink-0';
