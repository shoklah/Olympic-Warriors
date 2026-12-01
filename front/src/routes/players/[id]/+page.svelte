<script>
	import { page } from '$app/stores';
	import Avatar from '$lib/components/Avatar.svelte';
	import BadgeCollection from '$lib/components/BadgeCollection.svelte';
	import Breadcrumb from '$lib/components/Breadcrumb.svelte';
	import MedalRank from '$lib/components/MedalRank.svelte';
	import PhotoEditor from '$lib/components/PhotoEditor.svelte';
	import PlaceList from '$lib/components/PlaceList.svelte';
	import Showcase from '$lib/components/Showcase.svelte';
	import { badgeCollection } from '$lib/badges';
	import { disciplinePath } from '$lib/edition';
	import { iconFor } from '$lib/icons';
	import { bestDisciplines, byDisplayedName, editionStatus, formatAverage, fullName } from '$lib/players';
	import { disciplineName, useLocale, useT } from '$lib/i18n';
	import { parisToday } from '$lib/registration';

	export let data;

	const locale = useLocale();
	const t = useT();

	$: profile = data.profile;
	// The root layout's editions carry the start dates the profile payload does not: an edition
	// still ahead is « À venir », not « En cours ».
	const today = parisToday();
	$: startOf = (year) => data.editions?.find((e) => e.year === year)?.start_date ?? null;
	$: name = fullName(profile);
	// Defensive: a front deployed ahead of a server that doesn't carry `disciplines` yet.
	// Ties (equal position) are re-sorted by the name as displayed in this locale, so the
	// server's English database-name order doesn't leak into the French page.
	$: disciplines = byDisplayedName(profile.disciplines ?? [], locale);
	$: best = bestDisciplines(disciplines);
	$: collection = badgeCollection(profile.badges ?? []);
	$: showcaseBadges = profile.showcase?.badges ?? [];
	$: tab = $page.url.searchParams.get('tab') === 'badges' ? 'badges' : 'profile';

	// Whether this is the viewer's own profile, from `data` (the root layout's `me` is merged
	// into it), reactively: this component stays mounted from one profile to the next, and
	// `me` follows invalidateAll() after a new photo.
	$: owner = Boolean(data.me) && data.me.id === profile.id;
	/** The photo editor is open; it closes itself when the page stops being the owner's. */
	let editing = false;
	$: if (!owner) editing = false;
	/** The camera button, given focus back when the editor closes. */
	let camera = null;
</script>

<div class="page">
	<Breadcrumb items={[{ label: t('players.title'), href: '/players' }, { label: name }]} />
	<!-- The avatar beside the name and the all-time position, then the showcase, on every tab.
	     `photo` and `showcase` are optional: an older API sends neither. -->
	<div class="identity" class:with-shelf={showcaseBadges.length > 0}>
		<span class="portrait" data-testid="portrait">
			<Avatar photo={profile.photo?.large ?? null} name={profile} />
			{#if owner}
				<button
					type="button"
					class="camera"
					aria-label={t('photo.change')}
					aria-haspopup="dialog"
					bind:this={camera}
					on:click={() => (editing = true)}
				>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.3l1.4-2h5.6l1.4 2h2.3A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" />
						<circle cx="12" cy="12.5" r="3.2" />
					</svg>
				</button>
			{/if}
		</span>
		<div class="who">
			<h1>{name}</h1>

			{#if profile.position !== null}
				<!-- A plain number: a French ordinal would have to guess the player's gender. -->
				<a class="position" href="/players" data-testid="position">
					<MedalRank rank={profile.position} />
					<span class="label">{t('profile.allTime')}</span>
					<!-- The accessible name must contain the visible text (WCAG 2.5.3). -->
					<span class="visually-hidden"> · {t('profile.positionHint')}</span>
				</a>
			{/if}
			{#if owner}
				<a class="quiet-link edit-account" href="/account">{t('account.edit')}</a>
			{/if}
		</div>

		{#if showcaseBadges.length > 0}
			<div class="shelf">
				<Showcase
					mode="interactive"
					badges={showcaseBadges}
					{collection}
					badgeStats={profile.badge_stats ?? null}
					progress={profile.progress ?? []}
					autoHint={owner && profile.showcase?.auto === true}
				/>
			</div>
		{/if}
	</div>

	<nav class="tabs" aria-label={t('profile.tabs')}>
		<a
			class="tab"
			data-slot="tab"
			href="?"
			data-sveltekit-noscroll
			data-sveltekit-keepfocus
			aria-current={tab === 'profile' ? 'page' : undefined}>{t('profile.tab.profile')}</a
		>
		<a
			class="tab"
			data-slot="tab"
			href="?tab=badges"
			data-sveltekit-noscroll
			data-sveltekit-keepfocus
			aria-current={tab === 'badges' ? 'page' : undefined}>{t('profile.tab.badges')}</a
		>
	</nav>

	{#if owner}
		<PhotoEditor
			open={editing}
			photo={profile.photo ?? null}
			locked={Boolean(data.me.photo_locked)}
			name={profile}
			opener={camera}
			on:close={() => (editing = false)}
		/>
	{/if}

	<!-- Each tab's content is its own block, pushed sideways with the title on a ?tab switch. -->
	{#if tab === 'badges'}
		<div data-slot="push">
			<BadgeCollection
				{collection}
				badgeStats={profile.badge_stats ?? null}
				progress={profile.progress ?? []}
				editable={owner}
				showcase={profile.showcase ?? null}
			/>
		</div>
	{:else}
		<div data-slot="push">
			<div class="figures">
				<div class="figure" data-testid="average-rank">
					<span class="label">{t('profile.averageRank')}</span>
					<span class="num value">{formatAverage(profile.average_rank, locale)}</span>
				</div>
				<div class="figure" data-testid="best-discipline">
					<span class="label">{t('profile.bestDiscipline', { n: Math.max(best.count, 1) })}</span>
					{#if best.count > 0}
						<ul class="best-list" role="list">
							{#each best.shown as d}
								<li class="best"><img src={iconFor(d.name)} alt="" />{disciplineName(locale, d.name)}</li>
							{/each}
						</ul>
						{#if best.more > 0}
							<span class="num more" aria-hidden="true">{t('players.more', { n: best.more })}</span>
							<span class="visually-hidden">{t('profile.moreDisciplines', { n: best.more })}</span>
						{/if}
					{:else}
						<span class="num value">—</span>
					{/if}
				</div>
				<a class="figure count-card" href="?tab=badges" data-sveltekit-noscroll data-testid="badge-count">
					<span class="label">{t('profile.badges')}</span>
					<span class="value"
						><span class="num">{collection.earned}</span> <span class="num total">/ {collection.total}</span></span
					>
					<span class="bar" aria-hidden="true"
						><span style="width: {(100 * collection.earned) / collection.total}%"></span></span
					>
					<span class="visually-hidden">{t('profile.seeCollection')}</span>
				</a>
			</div>

			<p class="counts">
				<!-- Two counts, two items: joined by a dot they read as one figure. -->
				<span>{t('players.editions', { n: profile.editions.length })}</span>
				<span>{t('profile.counted', { n: profile.counted })}</span>
			</p>
			{#if profile.counted === 0}
				<p class="counts">{t('profile.noRankedEdition')}</p>
			{/if}

			<h2>{t('profile.editions')}</h2>
			<ul class="editions" role="list">
				{#each profile.editions as edition}
					{@const status = editionStatus(edition, startOf(edition.year), today)}
					<li class="edition" data-testid="edition-row">
						<a class="year num quiet-link" href="/{edition.year}">{edition.year}</a>
						{#if edition.team}
							<a class="team quiet-link" href="/{edition.year}/teams/{edition.team.id}">{edition.team.name}</a>
						{:else}
							<span class="team muted">{t('profile.noTeam')}</span>
						{/if}
						{#if status === 'ranked'}
							<span class="rank">
								<MedalRank rank={edition.rank} />
								<span class="num of">/ {edition.teams}</span>
							</span>
						{:else if status === 'inProgress' || status === 'upcoming'}
							<span class="tag label">{t(`profile.${status}`)}</span>
						{:else}
							<span class="rank muted">—</span>
						{/if}
					</li>
				{/each}
			</ul>

			{#if disciplines.length > 0}
				<h2>{t('profile.byDiscipline')}</h2>
				<ul class="disciplines" role="list">
					{#each disciplines as d}
						<!-- The row links to the discipline's all-time table, on the page of the edition
						     where this person last placed in it (a plain row from a server without `latest`). -->
						<li data-testid="discipline-row">
							<svelte:element
								this={d.latest ? 'a' : 'div'}
								class="discipline"
								href={d.latest ? disciplinePath(d.latest.year, d.latest.discipline, true) : undefined}
								data-slot={d.latest ? 'row' : undefined}
							>
								<img src={iconFor(d.name)} alt="" />
								<span class="name">{disciplineName(locale, d.name)}</span>
								<PlaceList places={d.places} />
							</svelte:element>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	{/if}
</div>

<style>
	/* The avatar is 96px on phones and 128px from 600px (`--avatar-size`, read by Avatar),
	   centred on the name and the position beside it. The showcase's five medallions (2.5rem
	   each plus their 6px padding, 254px in all at the default font size) do not fit beside
	   the avatar on a phone (231px at 375px, 176px at 320px), so below 600px they get a line
	   of their own under both, which they wrap on with a large default font size; from 600px
	   they sit beside the avatar, under the position. */
	.identity {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		gap: 14px 16px;
		--avatar-size: 96px;
		margin: 0.2rem 0 1.2rem;
	}

	.shelf {
		grid-column: 1 / -1;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.5rem;
		min-width: 0;
	}

	.portrait {
		position: relative;
		display: flex;
		flex: none;
	}

	/* On the avatar's lower right, ringed in the page colour so it reads over any photo: a
	   filled amber control, dimmed on hover. */
	.camera {
		position: absolute;
		right: -6px;
		bottom: -6px;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 3px solid var(--bg);
		border-radius: 50%;
		background: var(--primary);
		color: var(--on-primary);
		cursor: pointer;
	}

	.camera:hover {
		opacity: 0.8;
	}

	.camera svg {
		width: 20px;
		height: 20px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.camera:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.who {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.5rem;
		min-width: 0;
	}

	@media (min-width: 600px) {
		.identity {
			gap: 0.5rem 24px;
			--avatar-size: 128px;
		}

		.with-shelf .portrait {
			grid-row: span 2;
		}

		.with-shelf .who {
			align-self: end;
		}

		.shelf {
			grid-column: 2;
			align-self: start;
		}
	}

	/* A 24px target at least (WCAG 2.5.8), the text centred in it. */
	.edit-account {
		display: inline-flex;
		align-items: center;
		min-height: 24px;
		font-size: 0.875rem;
	}

	/* `anywhere` is the last resort for a single word wider than the line. */
	h1 {
		margin: 0;
		line-height: 1;
		overflow-wrap: anywhere;
	}

	/* Beside the 96px avatar the name has 231px at 375px and 176px at 320px: the heading
	   scales with the viewport so a long name part (« Rochefoucauld- ») still fits whole on
	   a line. No `hyphens: auto`: a dictionary would cut people's names at syllables. */
	@media (max-width: 599.98px) {
		h1 {
			font-size: clamp(1.6rem, 8vw, 2.75rem);
		}
	}

	h2 {
		margin: 1.6rem 0 0.6rem;
	}

	.position {
		display: inline-flex;
		align-items: baseline;
		gap: 8px;
		--medal-size: 1.6rem;
		color: var(--text);
		text-decoration: none;
	}

	.position:hover .label {
		color: var(--primary);
	}

	.position:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
		border-radius: 2px;
	}

	/* The tabs sit on a panel: on a phone their row crosses the sun's lit bands. */
	.tabs {
		display: flex;
		gap: 2rem;
		margin: 0 0 1.4rem;
		padding: 0 18px;
		background: var(--panel);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		box-shadow: var(--glow-panel);
	}

	/* DESIGN.md's tabs: Orbitron labels; the current one gold, underlined and glowing. */
	.tab {
		padding: 0.9em 0.1em 0.75em;
		border-bottom: 2px solid transparent;
		color: var(--muted);
		font-family: var(--font-display);
		font-weight: 500;
		font-size: 0.85rem;
		text-transform: uppercase;
		letter-spacing: 0.15em;
		text-decoration: none;
	}

	.tab:hover {
		color: var(--primary);
		text-decoration: none;
	}

	.tab[aria-current='page'] {
		color: var(--gold);
		border-bottom-color: var(--gold);
		text-shadow: var(--glow-current);
	}

	.tab:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
		border-radius: 2px;
	}

	.figures {
		display: grid;
		/* The three cards share the column's whole width: capped, they left a blank strip. */
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 8px;
		margin-bottom: 0.6rem;
	}

	/* Two 14rem cards and the badge-count card don't fit below 600px: two columns instead,
	   with the signature-event card (variable height) spanning the second row alone. */
	@media (max-width: 599.98px) {
		.figures {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.figure[data-testid='best-discipline'] {
			grid-column: 1 / -1;
			order: 3;
		}

		/* « Classement moyen » wraps here: both labels keep two lines and the values follow
		   them, so the two figures of the row sit on one line. */
		.figure:not([data-testid='best-discipline']) .label {
			min-height: 2lh;
		}

		.figure .value {
			margin-top: 0;
		}
	}

	/* Each figure on DESIGN.md's panel; the badge count is a link, amber on hover. */
	.figure {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
		padding: 10px 12px;
		background: var(--panel);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		box-shadow: var(--glow-panel);
	}

	.count-card {
		color: inherit;
		text-decoration: none;
	}

	.count-card:hover {
		border-color: var(--primary);
		text-decoration: none;
	}

	.count-card:hover .label {
		color: var(--primary);
	}

	.count-card:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.value {
		margin-top: auto;
		font-size: 2.1rem;
		line-height: 1;
		letter-spacing: 0.04em;
		color: var(--ink);
	}

	.value .total {
		color: var(--muted);
	}

	/* DESIGN.md's chart colours: an amber fill on a sunken track with a hairline edge. */
	.count-card .bar {
		height: 6px;
		border: 1px solid var(--line);
		border-radius: var(--radius-pill);
		background: var(--bg-sunken);
		overflow: hidden;
	}

	.count-card .bar span {
		display: block;
		height: 100%;
		background: var(--primary);
	}

	.best-list {
		display: flex;
		flex-direction: column;
		gap: 4px;
		margin: auto 0 0;
		padding: 0;
		list-style: none;
	}

	.best {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 0.95rem;
		overflow-wrap: break-word;
		hyphens: auto;
		color: var(--ink);
	}

	.best img {
		width: 25px;
		height: 25px;
		flex-shrink: 0;
	}

	.more {
		font-size: 0.95rem;
		line-height: 1.3;
		color: var(--muted);
	}

	.counts {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.25rem;
		margin: 0 0 0.4rem;
		font-size: 0.85rem;
		color: var(--muted);
	}

	.name {
		color: var(--ink);
	}

	/* DESIGN.md's panel: each list is one, its rows split by hairlines. */
	.editions,
	.disciplines {
		margin: 0 0 2rem;
		padding: 6px 18px;
		background: var(--panel);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		box-shadow: var(--glow-panel);
		list-style: none;
	}

	.edition {
		display: grid;
		grid-template-columns: 3.2rem minmax(0, 1fr) auto;
		align-items: center;
		gap: 12px;
		--medal-size: 1.5rem;
		padding: 12px 0;
	}

	.edition + .edition,
	.disciplines li + li {
		border-top: 1px solid var(--line);
	}

	.year {
		font-size: 1.3rem;
		letter-spacing: 0.06em;
		color: var(--accent);
	}

	.year:focus-visible,
	.team:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
		border-radius: 2px;
	}

	.team {
		min-width: 0;
		overflow-wrap: anywhere;
		color: var(--text);
	}

	.muted {
		color: var(--muted);
	}

	.rank {
		display: inline-flex;
		align-items: baseline;
		gap: 4px;
	}

	.of {
		font-size: 1rem;
		color: var(--muted);
	}

	/* A status, not a control: plain label text, never the outlined pill of the header's buttons. */
	.tag {
		color: var(--muted);
		white-space: nowrap;
	}

	.discipline {
		display: grid;
		grid-template-columns: 20px minmax(7rem, 1fr) auto;
		align-items: center;
		gap: 12px;
		padding: 12px 0;
		color: var(--text);
		text-decoration: none;
	}

	/* A linked row: the theme's row slot fades the hover in and nudges it when pressed. */
	a.discipline:hover {
		background: var(--row-hover);
	}

	/* A whole-row link among plain rows: the name takes the quiet-link underline. */
	a.discipline:hover .name,
	a.discipline:focus-visible .name {
		text-decoration: underline;
		text-decoration-color: var(--accent);
		text-decoration-thickness: 1px;
		text-underline-offset: 0.22em;
	}

	a.discipline:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
		border-radius: 2px;
	}

	.discipline img {
		width: 25px;
		height: 25px;
	}

	.discipline .name {
		min-width: 0;
		overflow-wrap: anywhere;
	}

	@media (max-width: 599.98px) {
		.tabs {
			gap: 1.4rem;
			padding: 0 12px;
		}

		.editions,
		.disciplines {
			padding: 4px 12px;
		}
	}

</style>
