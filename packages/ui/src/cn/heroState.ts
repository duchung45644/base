// State bridge between bits-ui and HeroUI's CSS. HeroUI's stylesheet is written for React Aria,
// which marks states as data-<state>="true"; bits-ui marks the same states as an empty attribute
// (data-disabled="") or a data-state value, so HeroUI's `[data-disabled="true"]` never matches.
// Each part spreads these after bits-ui's own props, so the mapping is explicit, one attribute at
// a time, rather than guessed by a global selector.

type Attributes = Record<string, unknown>;

/** `data-disabled=""` → `data-disabled="true"`. */
export function mapDisabledState(props: Attributes): { 'data-disabled'?: 'true' } {
	return props['data-disabled'] === '' ? { 'data-disabled': 'true' } : {};
}

/** `aria-invalid` (true or "true") → `data-invalid="true"`, which HeroUI's fields read. */
export function mapInvalidState(ariaInvalid: unknown): { 'data-invalid'?: 'true' } {
	return ariaInvalid === true || ariaInvalid === 'true' ? { 'data-invalid': 'true' } : {};
}
