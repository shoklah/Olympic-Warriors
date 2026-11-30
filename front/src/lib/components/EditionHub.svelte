<script>
	import { onMount } from 'svelte';
	import eclipse from '$lib/img/eclipse.png';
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

	/**
	 * How far an icon bends towards the centre on a narrow screen, 0 (the column's middle,
	 * level with the eclipse) to 1 (its ends, above and below it): the columns then curve
	 * round the corona instead of running through it, however many disciplines there are.
	 */
	const bend = (index, count) => (((index + 0.5) / count - 0.5) * 2) ** 2;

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

<!-- The eclipse is a photograph on black: this marker keeps the whole hub, header
     included, on the dark tokens whatever the theme (see styles.css). -->
<div class="fullscreen" data-always-dark>
	<!-- The title is anchored to the moon, not to the hero box: `.moon` is the rendered
	     image (its aspect ratio, contained in the hero), and the disc sits at 49.3% / 53% of it. -->
	<div class="moon">
		<img id="eclipse" src={eclipse} alt="" />
		<img id="title" src={title} alt="OLYMPIC WARRIORS" />
	</div>

	{#each columns.filter((c) => c.length > 0) as column, i}
		<!-- Explicit sides: the .moon div would otherwise be the columns' "first of type". -->
		<div class="sportcolumn" class:left={i === 0} class:right={i === 1} style="--count: {column.length}">
			{#each column as discipline, j}
				<img
					src={iconFor(discipline.name)}
					alt={disciplineName(locale, discipline.name)}
					style="--bend: {bend(j, column.length).toFixed(3)}"
				/>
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
				class:current={other.year === edition.year}
				aria-current={other.year === edition.year ? 'page' : undefined}
			>
				{other.year}
			</a>
		{/each}
	</nav>
{/if}

<style>
	.sportcolumn {
		position: absolute;
		top: 0;
		bottom: 0;
		display: flex;
		flex-direction: column;
		justify-content: space-around;
		opacity: 0.3;
		/* Even icons zig-zag out by 80px, less on phones: never more than the columns'
		   inset minus the 1rem page gutter, so they never widen the page. */
		--inset: 20vw;
		--zigzag: min(80px, var(--inset) - 1rem);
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
		width: min(100px, 10vw);
	}

	.where {
		text-align: center;
		font-family: var(--font-display);
		font-size: 1.1rem;
		letter-spacing: 0.1em;
		color: var(--accent);
		margin: 0 1rem 1rem;
	}

	#countdown,
	.actions {
		display: flex;
		justify-content: center;
		margin: 1rem 0;
	}

	#countdown {
		gap: 2rem;
	}

	.actions {
		flex-wrap: wrap;
		gap: 1rem;
	}

	.actions a {
		background: var(--accent);
		color: var(--bg);
		font-family: var(--font-display);
		font-size: 1.6rem;
		letter-spacing: 0.15em;
		padding: 0.7rem 3rem;
		border-radius: var(--radius);
		transition: opacity 0.2s;
		text-decoration: none;
	}

	.actions a:hover,
	.actions a:focus-visible {
		opacity: 0.8;
	}

	/* Same shape as the other button, outlined: shown only when the ranking button is also
	   present, so there is always exactly one filled, main call to action. */
	.actions a.secondary {
		background: transparent;
		color: var(--accent);
		box-shadow: inset 0 0 0 2px var(--accent);
	}

	#countdown .label {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 75px;
	}

	#countdown .num {
		font-size: 3rem;
		margin-bottom: 0.25rem;
		color: var(--ink);
		font-weight: 400;
		letter-spacing: 0.02em;
	}

	.editions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.8rem 1rem;
		margin: 2rem 1rem;
	}

	.editions a {
		font-family: var(--font-display);
		letter-spacing: 0.1em;
		color: var(--accent);
		border: 2px solid var(--faint);
		border-radius: var(--radius-pill);
		padding: 0.4rem 1.2rem;
		text-decoration: none;
		transition: color 0.2s, background-color 0.2s;
	}

	.editions a:hover,
	.editions a:focus-visible {
		color: var(--bg);
		background-color: var(--accent);
	}

	.editions a.current {
		color: var(--bg);
		background-color: var(--accent);
		border-color: var(--accent);
	}

	/* The eclipse image is 1664 x 1108: as tall as the hero, or as wide as the viewport. */
	.moon {
		position: relative;
		width: calc(65vh * 1664 / 1108);
		max-width: 100%;
		aspect-ratio: 1664 / 1108;
	}

	#eclipse {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		z-index: -1;
	}

	/* Everything after the hero paints above it, whatever the hero overflows. */
	.where,
	#countdown,
	.actions,
	.editions {
		position: relative;
		z-index: 1;
	}

	/* Centred on the dark disc (31% of the image wide), well inside it. */
	#title {
		position: absolute;
		left: 49.3%;
		top: 53%;
		width: 24%;
		transform: translate(-50%, -50%);
	}

	.fullscreen {
		position: relative;
		isolation: isolate;
		height: 65vh;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
	}

	@media (max-width: 999.98px) {
		/* The columns hug the screen edges and curve round the eclipse: an icon level with
		   the disc stays at the edge, the ones above and below bend in (--bend). Their size
		   also follows their number, so a long column never runs past the hero into the
		   venue line and the buttons. */
		.sportcolumn {
			--inset: 1rem;
			--arc: 15vw;
		}

		.sportcolumn img {
			width: min(100px, 18vw, 60vh / (var(--count) + 0.5));
		}

		.sportcolumn.left img,
		.sportcolumn.left :nth-child(even) {
			transform: translate(calc(var(--bend) * var(--arc)), 0);
		}

		.sportcolumn.right img,
		.sportcolumn.right :nth-child(even) {
			transform: translate(calc(-1 * var(--bend) * var(--arc)), 0);
		}

		.fullscreen {
			height: 60vh;
		}

		.moon {
			width: calc(60vh * 1664 / 1108);
		}

		.actions {
			padding: 0 1rem;
		}

		.actions a {
			padding: 0.6rem 2rem;
			font-size: 1.2rem;
		}

		#countdown {
			gap: 1rem;
			padding: 0 1rem;
		}
	}
</style>
