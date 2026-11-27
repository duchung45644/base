// Which picked or dropped files a FileUpload keeps. Pure: the browser's own `accept` is only a
// hint to its dialog and does nothing for a drop, so every file is checked here.

export type FileRejectionReason = 'type' | 'size' | 'count';

export interface FileRejection {
	file: File;
	reason: FileRejectionReason;
}

export interface FileRules {
	/** As the input's accept: '.pdf,image/*,application/zip'. Empty accepts everything. */
	accept?: string;
	/** Bytes. */
	maxSize?: number;
	/** Files held at most, counting those already chosen. */
	maxFiles?: number;
}

/** True when the file's extension or MIME type is in the accept list. */
export function isAcceptedType(file: File, accept: string | undefined): boolean {
	const patterns = (accept ?? '')
		.split(',')
		.map((pattern) => pattern.trim().toLowerCase())
		.filter(Boolean);
	if (patterns.length === 0) return true;
	const name = file.name.toLowerCase();
	const type = file.type.toLowerCase();
	return patterns.some((pattern) => {
		if (pattern.startsWith('.')) return name.endsWith(pattern);
		if (pattern.endsWith('/*')) return type.startsWith(pattern.slice(0, -1));
		return type === pattern;
	});
}

const sameFile = (a: File, b: File) =>
	a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

/**
 * Splits incoming files into those added to `current` and those refused, with the reason.
 * A file already held is skipped silently (picking it twice is not an error).
 */
export function buildFileSelection(
	current: readonly File[],
	incoming: readonly File[],
	rules: FileRules
): { files: File[]; rejected: FileRejection[] } {
	const files = [...current];
	const rejected: FileRejection[] = [];
	for (const file of incoming) {
		if (files.some((held) => sameFile(held, file))) continue;
		if (!isAcceptedType(file, rules.accept)) rejected.push({ file, reason: 'type' });
		else if (rules.maxSize !== undefined && file.size > rules.maxSize)
			rejected.push({ file, reason: 'size' });
		else if (rules.maxFiles !== undefined && files.length >= rules.maxFiles)
			rejected.push({ file, reason: 'count' });
		else files.push(file);
	}
	return { files, rejected };
}
