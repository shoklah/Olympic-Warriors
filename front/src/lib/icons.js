import fallback from './img/icons/default.svg?url';

/**
 * Discipline name to icon URL. Every SVG in ./img/icons is bundled; the file stem is
 * the slug of the discipline name ("Hide and Seek" -> hideandseek.svg).
 */
const files = import.meta.glob('./img/icons/*.svg', { eager: true, query: '?url', import: 'default' });

/** A glob of `<folder><stem>.svg` paths to URLs, keyed by the stem. */
export const byStem = (files, folder) =>
	Object.fromEntries(Object.entries(files).map(([path, url]) => [path.slice(folder.length, -'.svg'.length), url]));

const icons = byStem(files, './img/icons/');

export function iconSlug(name) {
	return name.toLowerCase().replace(/[\s'’]/g, '');
}

export function iconFor(name) {
	return icons[iconSlug(name)] ?? fallback;
}
