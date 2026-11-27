// Search text the way people type it: any case, with or without Vietnamese marks.

/** Case and accent insensitive, so "binh" finds "Bình". */
export function foldText(text: string): string {
	return text
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.replace(/đ/g, 'd')
		.replace(/Đ/g, 'D')
		.toLowerCase();
}
