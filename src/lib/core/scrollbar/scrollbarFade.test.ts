// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SCROLLBAR_IDLE_MS, startScrollbarFade } from './scrollbarFade.ts';

describe('startScrollbarFade', () => {
	afterEach(() => {
		vi.useRealTimers();
		document.body.innerHTML = '';
	});

	it('marks the box that scrolls, and clears the mark once it has stopped', () => {
		vi.useFakeTimers();
		document.body.innerHTML = '<div id="box"></div>';
		const stop = startScrollbarFade();
		const box = document.getElementById('box') as HTMLElement;

		box.dispatchEvent(new Event('scroll'));
		expect(box.classList.contains('is-scrolling')).toBe(true);

		vi.advanceTimersByTime(SCROLLBAR_IDLE_MS + 1);
		expect(box.classList.contains('is-scrolling')).toBe(false);
		stop();
	});

	it('keeps the mark while the scrolling goes on', () => {
		vi.useFakeTimers();
		document.body.innerHTML = '<div id="box"></div>';
		const stop = startScrollbarFade();
		const box = document.getElementById('box') as HTMLElement;

		box.dispatchEvent(new Event('scroll'));
		vi.advanceTimersByTime(SCROLLBAR_IDLE_MS - 100);
		box.dispatchEvent(new Event('scroll'));
		vi.advanceTimersByTime(SCROLLBAR_IDLE_MS - 100);
		expect(box.classList.contains('is-scrolling')).toBe(true);
		stop();
	});

	it('puts the mark on <html> when the page itself scrolls', () => {
		const stop = startScrollbarFade();
		document.dispatchEvent(new Event('scroll'));
		expect(document.documentElement.classList.contains('is-scrolling')).toBe(true);
		stop();
		document.documentElement.classList.remove('is-scrolling');
	});
});
