<script>
	import { onMount } from 'svelte';
	import title from '$lib/img/title.svg';
	import { iconFor } from '$lib/icons';
	import { countdownParts, editionPhase, formatDateRange } from '$lib/edition';
	import { disciplineName, useLocale, useT } from '$lib/i18n';
	import { useOrganiser } from '$lib/session';
	import { parisToday, registrationLink } from '$lib/registration';

	export let summary;
	export let editions;
	export let me = null;

	const locale = useLocale();
	const t = useT();
	const organiser = useOrganiser();

	$: edition = summary.edition;
	$: half = Math.ceil(summary.disciplines.length / 2);
	$: columns = [summary.disciplines.slice(0, half), summary.disciplines.slice(half)];

	let now = new Date();
	// An explicit false only: a server that predates the flag sends none.
	$: confirmed = edition.dates_confirmed !== false;
	$: phase = confirmed ? editionPhase(edition, now) : 'upcoming';
	$: parts = countdownParts(edition, now);
	// The latest edition only: registration targets it (the API's latest_edition()).
	$: isLatest = editions[0]?.year === edition.year;
	// An organiser's way into the team builder, until the edition has teams (the ranking page's rule).
	$: builder = organiser && isLatest && summary.teams.length === 0;
	$: registration =
		isLatest
			? registrationLink({ me, editions, today: parisToday(now) })
			: null;

	onMount(() => {
		const interval = setInterval(() => (now = new Date()), 1000);
		return () => clearInterval(interval);
	});
</script>

<!-- The hero is the layout's large scene; this box only keeps its height in the flow, so the
     content starts under the horizon and scrolls over the scene. The title and the icons are
     fixed with the scene, the title centred in its disc (the theme's --hub-* geometry). -->
<div class="hero">
	<img class="title" src={title} alt="OLYMPIC WARRIORS" />

	{#each columns.filter((c) => c.length > 0) as column, i}
		<div class="sportcolumn" class:left={i === 0} class:right={i === 1} style="--count: {column.length}">
			{#each column as discipline}
				<img src={iconFor(discipline.name)} alt={disciplineName(locale, discipline.name)} />
			{/each}
		</div>
	{/each}
</div>

<p class="where">
	{edition.host} · {confirmed
		? formatDateRange(edition.start_date, edition.end_date, locale)
		: t('hub.datesTbc')}
</p>

{#if confirmed && phase === 'upcoming'}
	<div id="countdown">
		<div class="label"><span class="num">{parts.days}</span>{t('hub.days')}</div>
		<div class="label"><span class="num">{parts.hours}</span>{t('hub.hours')}</div>
		<div class="label"><span class="num">{parts.minutes}</span>{t('hub.minutes')}</div>
		<div class="label"><span class="num">{parts.seconds}</span>{t('hub.seconds')}</div>
	</div>
{/if}

<!-- The leaderboard covers past editions, so its link shows before the start too; on a
     phone the hub has no tab bar, and this is the way in. -->
<div class="actions">
	{#if registration}
		<a class="register" href={registration.href}>
			{registration.visitor ? t('hub.register') : t('hub.registration', { year: registration.year })}
		</a>
	{/if}
	{#if phase !== 'upcoming'}
		<a class:secondary={registration} href="/{edition.year}/ranking">{t('hub.ranking')}</a>
	{/if}
	{#if builder}
		<a class="secondary" href="/{edition.year}/builder">{t('builder.link')}</a>
	{/if}
	<!-- Outlined only once the ranking button is also shown: before the start it is the
	     sole button, so it stays the filled main call. -->
	<a class:secondary={phase !== 'upcoming' || registration} href="/players">{t('hub.players')}</a>
</div>

{#if editions.length > 1}
	<!-- Same rule as the discipline rail: every edition listed, the current one highlighted. -->
	<nav class="editions" aria-label={t('hub.editions')}>
		{#each editions as other}
			<a
				href="/{other.year}"
				data-slot="tile"
				class:current={other.year === edition.year}
				aria-current={other.year === edition.year ? 'page' : undefined}
			>
				{other.year}
			</a>
		{/each}
	</nav>
{/if}

<style>
	/* The scene's large variant draws the sun and the disc; this box holds their place in the
	   flow: from under the header to just below the horizon (and the phone's icon row). */
	.hero {
		height: calc(var(--hub-horizon) - var(--head) + 20px);
	}

	.title {
		position: fixed;
		z-index: 1;
		left: 50%;
		top: var(--hub-disc-mid);
		width: calc(var(--hub-disc) * 0.62);
		translate: -50% -50%;
		filter: var(--glow-title);
	}

	/* Two columns either side of the sun, from under the header to the horizon, every icon
	   clear of the sun and the disc. --strip runs from the sun's right edge (its centre is 0.16
	   of its size right of the page's, so 0.66 of it) to the screen's; the disc's left edge is
	   nearer the centre, so the left column, mirroring the right one, is clearer still.
	   An icon is today's size times 80/64 (the neon icons keep a margin round their 64-unit
	   drawing for the glow), capped so a long column fits the hero and the icon fits the strip.
	   The columns sit 20vw in, or nearer the edge so the inner side keeps 0.5rem off the sun;
	   even icons zig-zag out by 80px, never more than the inset minus the 1rem page gutter. */
	.sportcolumn {
		position: fixed;
		z-index: 0;
		top: var(--head);
		height: calc(var(--hub-horizon) - var(--head));
		display: flex;
		flex-direction: column;
		justify-content: space-around;
		--strip: calc(50vw - var(--hub-sun) * 0.66);
		--icon: min(
			100px * 80 / 64,
			10vw * 80 / 64,
			(var(--hub-horizon) - var(--head)) / (var(--count) + 0.5),
			var(--strip) - 1.5rem
		);
		--inset: max(0.5rem, min(20vw, var(--strip) - var(--icon) - 0.5rem));
		--zigzag: max(0px, min(80px, var(--inset) - 1rem));
	}

	.sportcolumn.left {
		left: var(--inset);
	}

	.sportcolumn.left :nth-child(even) {
		transform: translate(calc(-1 * var(--zigzag)), 0);
	}

	.sportcolumn.right {
		right: var(--inset);
	}

	.sportcolumn.right :nth-child(even) {
		transform: translate(var(--zigzag), 0);
	}

	.sportcolumn img {
		width: var(--icon);
	}

	/* Below 760px the strip beside the 480px sun is too narrow for an icon (and a phone's sun
	   leaves none): one row of small icons just under the horizon, split in two halves either
	   side of the page's centre, with room kept for it under the horizon. */
	@media (max-width: 759.98px) {
		.hero {
			height: calc(var(--hub-horizon) - var(--head) + 58px);
		}

		.sportcolumn {
			top: calc(var(--hub-horizon) + 8px);
			height: 40px;
			flex-direction: row;
			justify-content: space-evenly;
			align-items: center;
			--zigzag: 0px;
		}

		.sportcolumn.left {
			left: 0.5rem;
			right: calc(50% + 0.25rem);
		}

		.sportcolumn.right {
			right: 0.5rem;
			left: calc(50% + 0.25rem);
		}

		.sportcolumn img {
			width: min(40px, (50vw - 0.75rem) / var(--count));
		}
	}

	/* Everything below scrolls over the fixed scene, title and icons. */
	.where,
	#countdown,
	.actions,
	.editions {
		position: relative;
		z-index: 2;
	}

	.where {
		text-align: center;
		font-family: var(--font-display);
		font-weight: 500;
		font-size: 0.95rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--ink);
		text-shadow: var(--shadow-on-scene);
		margin: 1.4rem 1rem 1rem;
	}

	#countdown,
	.actions {
		display: flex;
		justify-content: center;
		margin: 1rem 0;
	}

	/* A panel; each figure in a fixed-width box, since Orbitron has no tabular figures. */
	#countdown {
		width: fit-content;
		margin: 1rem auto;
		gap: 1.2rem;
		padding: 14px 22px;
		background: var(--panel);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		box-shadow: var(--glow-panel);
	}

	#countdown .label {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 5.2rem;
		font-size: 0.7rem;
		letter-spacing: 0.15em;
		/* As the approved mockup: the units in their own case. */
		text-transform: none;
	}

	#countdown .num {
		font-family: var(--font-display);
		font-weight: 900;
		font-size: 2.6rem;
		line-height: 1.2;
		color: var(--gold);
		text-shadow: var(--glow-figure);
	}

	.actions {
		flex-wrap: wrap;
		gap: 1rem;
		padding: 0 1rem;
	}

	/* The controls' label type (CLAUDE.md), with the spec's exceptions for the hub: the main
	   call filled amber in Orbitron 900 with a glow, the other one on a panel with an amber
	   outline. Hover dims the filled one, as the error page's, and fills the outlined one amber. */
	.actions a {
		font-family: var(--font-display);
		font-weight: 900;
		font-size: 1rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		text-align: center;
		padding: 0.95rem 2.2rem;
		border-radius: var(--radius);
		background: var(--primary);
		color: var(--on-primary);
		box-shadow: var(--glow-button);
		text-decoration: none;
	}

	.actions a:hover,
	.actions a:focus-visible {
		opacity: 0.85;
	}

	.actions a.secondary {
		font-weight: 500;
		background: var(--panel);
		color: var(--primary);
		box-shadow: inset 0 0 0 1px var(--primary), var(--glow-button-outline);
	}

	.actions a.secondary:hover,
	.actions a.secondary:focus-visible {
		opacity: 1;
		background: var(--primary);
		color: var(--on-primary);
	}

	.editions {
		position: relative;
		z-index: 2;
	}

	.where {
		text-align: center;
		font-family: var(--font-display);
		font-weight: 500;
		font-size: 0.95rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--ink);
		text-shadow: var(--shadow-on-scene);
		margin: 1.4rem 1rem 1rem;
	}

	#countdown,
	.actions {
		display: flex;
		justify-content: center;
		margin: 1rem 0;
	}

	/* A panel; each figure in a fixed-width box, since Orbitron has no tabular figures. */
	#countdown {
		width: fit-content;
		margin: 1rem auto;
		gap: 1.2rem;
		padding: 14px 22px;
		background: var(--panel);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		box-shadow: var(--glow-panel);
	}

	#countdown .label {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 5.2rem;
		font-size: 0.7rem;
		letter-spacing: 0.15em;
		/* As the approved mockup: the units in their own case. */
		text-transform: none;
	}

	#countdown .num {
		font-family: var(--font-display);
		font-weight: 900;
		font-size: 2.6rem;
		line-height: 1.2;
		color: var(--gold);
		text-shadow: var(--glow-figure);
	}

	.actions {
		flex-wrap: wrap;
		gap: 1rem;
		padding: 0 1rem;
	}

	/* The filled main call; the outlined one beside it (see the markup). */
	.actions a {
		font-family: var(--font-display);
		font-weight: 900;
		font-size: 1rem;
		letter-spacing: 0.15em;
		text-transform: uppercase;
		text-align: center;
		padding: 0.95rem 2.2rem;
		border-radius: var(--radius);
		background: var(--primary);
		color: var(--on-primary);
		box-shadow: var(--glow-button);
		text-decoration: none;
	}

	.actions a:hover,
	.actions a:focus-visible {
		background: var(--gold);
	}

	.actions a.secondary {
		background: var(--panel);
		color: var(--primary);
		box-shadow: inset 0 0 0 1px var(--primary), var(--glow-button-outline);
	}

	.actions a.secondary:hover,
	.actions a.secondary:focus-visible {
		color: var(--gold);
		box-shadow: inset 0 0 0 1px var(--gold), var(--glow-button-outline);
	}

	.editions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.8rem 1rem;
		margin: 2rem 1rem;
	}

	/* Tiles (DESIGN.md), the current one amber with a gold edge and glow. */
	.editions a {
		font-family: var(--font-display);
		font-weight: 500;
		font-size: 0.85rem;
		letter-spacing: 0.12em;
		color: var(--text);
		background: var(--tile-fill);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius-lg);
		padding: 0.6rem 1.2rem;
		text-decoration: none;
	}

	.editions a:hover,
	.editions a:focus-visible {
		color: var(--primary);
		border-color: var(--primary);
	}

	.editions a.current {
		color: var(--on-primary);
		background: var(--primary);
		border-color: var(--gold);
		box-shadow: var(--glow-tile);
	}

	@media (max-width: 599.98px) {
		.where {
			font-size: 0.75rem;
			letter-spacing: 0.12em;
		}

		/* « 305 » keeps clear of the next box at 375. */
		#countdown {
			gap: 0.4rem;
			padding: 10px 12px;
		}

		#countdown .label {
			width: 4.3rem;
			font-size: 0.6rem;
			letter-spacing: 0.1em;
		}

		#countdown .num {
			font-size: 1.5rem;
		}

		.actions a {
			font-size: 0.75rem;
			padding: 0.8rem 1.2rem;
		}
	}
</style>
