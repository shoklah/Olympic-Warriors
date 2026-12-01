<script>
	import { afterUpdate, onMount } from 'svelte';
	import { t as translate, useT } from '$lib/i18n';
	import { formatDateRange } from '$lib/edition';
	import Breadcrumb from '$lib/components/Breadcrumb.svelte';
	import logo from '$lib/img/logo.svg';
	import title from '$lib/img/title.svg';
	import { cardLayout, posterLayout } from '$lib/announce/layout.js';
	import { drawLayout } from '$lib/announce/draw.js';
	import { fontsReady, loadImages } from '$lib/announce/images.js';
	import { cardFileName, download, downloadZip, posterFileName, toPng } from '$lib/announce/export.js';

	export let data;

	const t = useT();
	const PHOTOS_KEY = 'announce.photos';
	const LANG_KEY = 'announce.lang';

	$: edition = data.summary.edition;
	$: year = edition.year;
	$: teams = [...data.summary.teams].sort((a, b) => a.id - b.id);
	$: photoUrls = teams.flatMap((team) => team.players.map((p) => p.photo)).filter(Boolean);

	// Photos start off (players agreed to the site only) and the images start in French, whatever
	// the site's language: what an organiser chose is remembered, nothing else is.
	let photos = false;
	let lang = 'fr';
	let ready = false;
	let photosLoading = false;
	let images = new Map();
	let failed = false;
	let posterCanvas;
	let cardCanvases = [];

	onMount(async () => {
		try {
			photos = localStorage.getItem(PHOTOS_KEY) === 'on';
			const saved = localStorage.getItem(LANG_KEY);
			if (saved === 'fr' || saved === 'en') lang = saved;
		} catch {
			// storage blocked: the defaults stand
		}
		await fontsReady();
		// `loadImages` keys the images by url; the painter looks the logo and the title up by role.
		const brand = await loadImages([logo, title]);
		addImages(new Map([['logo', brand.get(logo)], ['title', brand.get(title)]].filter(([, image]) => image)));
		ready = true;
	});

	// A new map each time, so the canvases repaint when images arrive.
	function addImages(more) {
		if (more.size > 0) images = new Map([...images, ...more]);
	}
	// Photos are fetched the first time they are wanted, and each url once.
	const requested = new Set();
	async function loadPhotos(urls) {
		const missing = [...new Set(urls)].filter((url) => !requested.has(url));
		if (missing.length === 0) return;
		// Only what loaded stays in `requested`, so a failed or timed-out url is retried later.
		photosLoading = true;
		try {
			const loaded = await loadImages(missing);
			[...loaded.keys()].forEach((url) => requested.add(url));
			addImages(loaded);
		} finally {
			photosLoading = false;
		}
	}
	$: if (ready && photos) loadPhotos(photoUrls);
	$: waiting = !ready || photosLoading;

	const measurer = () => {
		const ctx = document.createElement('canvas').getContext('2d');
		return (text, font) => {
			ctx.font = font;
			return ctx.measureText(text).width;
		};
	};

	function paint(canvas, layout) {
		if (!canvas) return;
		canvas.width = layout.width;
		canvas.height = layout.height;
		drawLayout(canvas.getContext('2d'), layout, { images });
	}

	// The text of the images, in the language chosen on the page (not the site's).
	$: labels = {
		title: translate(lang, 'announce.draw.title', { year }),
		subtitle: [edition.host, formatDateRange(edition.start_date, edition.end_date, lang)].filter(Boolean).join(' · '),
		event: translate(lang, 'announce.draw.event', { year })
	};
	// What the canvases should show: a new object whenever the teams, the switch, the language or
	// the images change, so `afterUpdate` repaints exactly then (and not on a failed-flag flip).
	$: wanted = ready && teams.length > 0 ? { teams, photos, labels, images } : null;
	let drawn = null;
	// After the DOM update, so the canvases of a changed team list are bound.
	afterUpdate(() => {
		if (!wanted || wanted === drawn) return;
		drawn = wanted;
		const measure = measurer();
		const { teams: list, photos: withPhotos, labels: text } = wanted;
		paint(posterCanvas, posterLayout(list, { photos: withPhotos, measure, labels: text }));
		list.forEach((team, i) => paint(cardCanvases[i], cardLayout(team, { photos: withPhotos, measure, labels: text })));
	});

	function setPhotos(event) {
		photos = event.currentTarget.checked;
		try {
			localStorage.setItem(PHOTOS_KEY, photos ? 'on' : 'off');
		} catch {
			// not remembered, still applied
		}
	}
	function setLang(event) {
		lang = event.currentTarget.value;
		try {
			localStorage.setItem(LANG_KEY, lang);
		} catch {
			// not remembered, still applied
		}
	}

	let busy = false;
	async function attempt(action) {
		if (busy || waiting) return;
		busy = true;
		failed = false;
		try {
			await action();
		} catch {
			failed = true;
		} finally {
			busy = false;
		}
	}
	const downloadPoster = () => attempt(async () => download(await toPng(posterCanvas), posterFileName(year)));
	const downloadCard = (i) => attempt(async () => download(await toPng(cardCanvases[i]), cardFileName(i + 1, teams[i].name)));
	const downloadAll = () =>
		attempt(async () => {
			const entries = [{ name: posterFileName(year), blob: await toPng(posterCanvas) }];
			for (let i = 0; i < teams.length; i++) entries.push({ name: cardFileName(i + 1, teams[i].name), blob: await toPng(cardCanvases[i]) });
			await downloadZip(entries, `equipes-${year}.zip`);
		});
</script>

<div class="page" class:wide={teams.length > 0} data-no-ambient>
	<Breadcrumb items={[{ label: String(year), href: `/${year}` }, { label: t('announce.title') }]} />
	<h1>{t('announce.title')}</h1>

	{#if teams.length === 0}
		<p class="notice empty">{t('announce.empty')}</p>
		<a class="pill-link" href="/{year}/builder">{t('builder.link')}</a>
	{:else}
		<div class="controls">
			<label class="check" for="announce-photos">
				<input id="announce-photos" type="checkbox" checked={photos} on:change={setPhotos} />
				{t('announce.photos')}
			</label>
			<label class="check">
				{t('announce.lang')}
				<select value={lang} on:change={setLang}>
					<option value="fr">Français</option>
					<option value="en">English</option>
				</select>
			</label>
			<button type="button" class="submit" disabled={waiting} aria-disabled={busy ? 'true' : undefined} on:click={downloadAll}>{t('announce.all')}</button>
		</div>
		{#if photos}<p class="hint" role="note">{t('announce.photos.notice')}</p>{/if}
		{#if failed}<p class="error" role="alert">{t('announce.failed')}</p>{/if}
		{#if waiting}<p class="hint" role="status">{t('announce.loading')}</p>{/if}

		<section aria-labelledby="poster-title">
			<h2 id="poster-title">{t('announce.poster.heading')}</h2>
			<!-- svelte-ignore a11y-no-interactive-element-to-noninteractive-role -->
			<canvas class="preview poster" width="1600" height="1100" bind:this={posterCanvas} role="img" aria-label={t('announce.poster.alt')}></canvas>
			<button type="button" class="pill" disabled={waiting} aria-disabled={busy ? 'true' : undefined} on:click={downloadPoster}>{t('announce.poster.download')}</button>
		</section>

		<section aria-labelledby="cards-title">
			<h2 id="cards-title">{t('announce.cards.heading')}</h2>
			<ul class="cards">
				{#each teams as team, i (team.id)}
					<li>
						<!-- svelte-ignore a11y-no-interactive-element-to-noninteractive-role -->
						<canvas class="preview card" width="1080" height="1080" bind:this={cardCanvases[i]} role="img" aria-label={t('announce.card.alt', { name: team.name })}></canvas>
						<button type="button" class="pill" disabled={waiting} aria-disabled={busy ? 'true' : undefined} on:click={() => downloadCard(i)}>{t('announce.card.download', { name: team.name })}</button>
					</li>
				{/each}
			</ul>
		</section>
	{/if}
</div>

<style>
	.page {
		padding-bottom: 3rem;
	}
	/* The previews want the whole width; without teams the page keeps the site's column. */
	.page.wide {
		--page: min(100% - 2rem, 110rem);
	}
	h1 {
		margin: 0.2rem 0 1rem;
		overflow-wrap: anywhere;
	}
	/* The sections' headings in the theme's neon face (h2), still in a working area. */
	h2 {
		margin: 1.5rem 0 0.75rem;
	}
	/* The controls are a panel over the scene (DESIGN.md: every form). */
	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem 1.5rem;
		align-items: center;
		margin-bottom: 1rem;
		padding: 0.75rem 1rem;
		background: var(--panel);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		box-shadow: var(--glow-panel);
	}
	.check {
		display: flex;
		gap: 0.5rem;
		align-items: center;
	}
	.check input {
		accent-color: var(--primary);
	}
	/* A field on its panel: a --line-strong edge, amber once focused, inside the cream ring. */
	select {
		padding: 0.375rem 0.5rem;
		background: var(--bg-sunken);
		color: var(--ink);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		font: inherit;
	}
	select:hover {
		border-color: var(--primary);
	}
	select:focus-visible {
		border-color: var(--primary);
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}
	/* Each preview keeps its canvas's own proportions (the poster's height follows its teams). */
	.preview {
		display: block;
		width: 100%;
		height: auto;
		margin-bottom: 0.75rem;
		background: var(--bg-sunken);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
	}
	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(18rem, 100%), 1fr));
		gap: 1.25rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* One sentence: the reading column's width, not the previews'. */
	.notice.empty {
		max-width: 40rem;
	}
	/* Notices and errors are panels over the scene. */
	.notice,
	.error {
		margin: 0 0 1rem;
		padding: 0.75rem 1rem;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		background: var(--panel);
	}
	.error {
		color: var(--loss);
		border-color: var(--loss);
	}
	/* Over the scene, outside any panel: the scene's dark halo keeps it readable. */
	.hint {
		color: var(--muted);
		font-size: 0.875rem;
		margin: 0 0 1rem;
		text-shadow: var(--shadow-on-scene);
	}
	/* Controls in DESIGN.md's label type: the outlined pills (on a panel's fill, over the scene)
	   turn amber on hover, the filled amber button dims. */
	.submit,
	.pill,
	.pill-link {
		justify-self: start;
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: 0 1.25rem;
		border-radius: var(--radius-pill);
		border: 1px solid var(--line-strong);
		background: var(--panel);
		color: var(--text);
		font-family: var(--font-display);
		font-weight: 500;
		font-size: 0.8rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		cursor: pointer;
	}
	.submit {
		border-color: var(--primary);
		background: var(--primary);
		color: var(--on-primary);
	}
	.submit:hover:not(:disabled):not([aria-disabled='true']) {
		opacity: 0.8;
	}
	:is(.pill, .pill-link):hover:not(:disabled):not([aria-disabled='true']) {
		color: var(--primary);
		border-color: var(--primary);
		text-decoration: none;
	}
	:is(.submit, .pill, .pill-link):focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	button:disabled,
	button[aria-disabled='true'] {
		opacity: 0.4;
		cursor: not-allowed;
	}
</style>
