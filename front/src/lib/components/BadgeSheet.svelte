<script>
	import { createEventDispatcher, tick } from 'svelte';
	import Avatar from './Avatar.svelte';
	import Badge from './Badge.svelte';
	import {
		badgeDetail,
		badgeRarity,
		badgeTier,
		isTiered,
		nextThreshold,
		progressFor,
		progressView
	} from '$lib/badges';
	import { fullName } from '$lib/players';
	import { modal } from '$lib/modal';
	import { disciplineName, useLocale, useT } from '$lib/i18n';

	/** A slot from badgeCollection: { code, entries, count, earned, medal }, or null. */
	export let slot = null;
	export let open = false;
	/** The profile's `badge_stats` ({ players, holders, tiers }), or null (an older API). */
	export let badgeStats = null;
	/** The profile's `progress` entries, [] from an older API: the bar under the status line. */
	export let progress = [];

	const t = useT();
	const locale = useLocale();
	const dispatch = createEventDispatcher();

	/** The sheet itself, focused when it opens, like ScoreSheet. */
	let sheetEl = null;
	$: if (open && sheetEl) tick().then(() => sheetEl?.focus());

	const close = () => dispatch('close');

	$: tiered = slot ? isTiered(slot.code) : false;
	$: titleId = slot ? `badge-sheet-title-${slot.code}` : null;
	/** The first tier's threshold for a locked tiered slot (slot.medal.tier is 0). */
	$: firstGoal = slot && tiered && !slot.earned ? nextThreshold(slot.code, 0) : null;

	/** The progress block's bar or out-of-reach line (progressView), or null: without an
	    entry for the slot's code the sheet keeps its own goal lines. */
	$: view = slot ? progressView(progressFor(progress, slot.code)) : null;
	/** The bar's fraction, or null out of reach and at the top tier, where the count stands alone. */
	$: fraction = view && !view.outOfReach && !view.topTier ? { n: view.count, target: view.target } : null;
	/** The count line's phrase as seen (« 7 / 10 éditions ») and as read out (« 7 sur 10 éditions »). */
	$: shownCount =
		view && !view.outOfReach
			? t(`badge.count.${view.code}`, { fraction: fraction ? t('badge.fraction', fraction) : view.count })
			: '';
	$: spokenCount = fraction ? t(`badge.count.${view.code}`, { fraction: t('badge.fractionSpoken', fraction) }) : shownCount;
	/** The parts a dot sets apart after the count: the discipline, then « Niveau maximum ». */
	$: dotted = [
		view?.discipline ? disciplineName(locale, view.discipline) : null,
		view?.topTier ? t('badge.topTier') : null
	].filter(Boolean);
	/** An earned tiered badge's entry lines say the next goal, unless the bar says it: all but
	    specialist's, one line per discipline while the bar follows one of them. */
	$: entryGoals = tiered && (view === null || slot.code === 'specialist');

	/** The badge's overall share of players, or null without badge_stats. */
	$: rarity = slot ? badgeRarity(badgeStats, slot.code) : null;
	/** A second share at the profile owner's own tier, only for an earned tiered badge. */
	$: tierRarity = slot && tiered && slot.earned ? badgeRarity(badgeStats, slot.code, badgeTier(slot.medal)) : null;
</script>

{#if open && slot}
	<div class="backdrop" data-testid="backdrop" on:click={close} aria-hidden="true"></div>
	<div
		class="sheet"
		role="dialog"
		aria-modal="true"
		aria-labelledby={titleId}
		tabindex="-1"
		bind:this={sheetEl}
		use:modal={{ onClose: close }}
	>
		<div class="medallion" style="--badge-size: 4rem">
			<Badge badge={slot.medal} locked={!slot.earned} />
		</div>
		<h2 id={titleId}>{t(`badge.${slot.code}.name`)}</h2>
		<p class="status">
			{t(slot.earned ? 'badge.statusEarned' : 'badge.statusLocked')}
			{#if slot.earned && slot.count > 1}
				<!-- In words, for everyone: « Badge obtenu 2 fois », not a state joined to a count. -->
				<span> {t('badge.timesSpoken', { n: slot.count })}</span>
			{/if}
		</p>

		{#if view}
			<div class="progress" data-testid="badge-progress">
				{#if view.outOfReach}
					<p class="out-of-reach">{t(`badge.outOfReach.${view.code}`)}</p>
				{:else}
					<!-- Purely visual: the count line under it says the same in words. -->
					<div class="track" aria-hidden="true" data-testid="badge-progress-track">
						<span
							class="fill {view.fill}"
							style:--share={view.share}
							data-metal={view.fill}
							data-testid="badge-progress-fill"
							data-slot="grow"
						></span>
						{#each view.ticks as mark}
							<span
								class="tick {mark.metal}"
								class:lit={mark.lit}
								style:--at={mark.share}
								data-lit={String(mark.lit)}
								data-metal={mark.metal}
								data-testid="badge-progress-tick"
							></span>
						{/each}
					</div>
					<p class="count" data-testid="badge-progress-count">
						<!-- Seen: "7 / 10", which reads as a fraction or a date to a screen reader, and
						     dots, which it skips, running the parts together. Read out: a hidden copy
						     with "7 of 10" and commas, « 7 sur 10 victoires, Relais ». -->
						<span aria-hidden="true"
							>{shownCount}{#each dotted as part}{' '}<span class="sep">·</span>{' '}{part}{/each}</span
						>
						<span class="visually-hidden">{[spokenCount, ...dotted].join(', ')}</span>
						<!-- The candidate the bar follows by name, outside both copies: the partner's
						     link is never hidden. -->
						{#if view.partner}
							{' '}{t('badge.with')}
							<span class="partner-avatar"
								><Avatar photo={view.partner.photo ?? null} name={view.partner} size="1.5rem" /></span
							>
							<a class="quiet-link" href="/players/{view.partner.id}">{fullName(view.partner)}</a>
						{/if}
						{#if view.year}
							{' '}{t('badge.inYear', { year: view.year })}
						{/if}
					</p>
					{#if view.best !== null}
						<p class="best">{t('badge.bestRun', { n: view.best })}</p>
					{/if}
				{/if}
			</div>
		{/if}

		<p class="rule">{t(`badge.${slot.code}.rule`)}</p>

		{#if rarity}
			<p class="rarity">
				{#if rarity.holders === 0}
					{t('badge.rarityNone')}
				{:else if rarity.percent === 0}
					{t('badge.rarityUnder1', { holders: rarity.holders, players: rarity.players })}
				{:else}
					{t('badge.rarity', { percent: rarity.percent, holders: rarity.holders, players: rarity.players })}
				{/if}
			</p>
			{#if tierRarity && tierRarity.holders > 0}
				<p class="rarity">
					{#if tierRarity.percent === 0}
						{t('badge.rarityTierUnder1', {
							tier: badgeTier(slot.medal),
							holders: tierRarity.holders,
							players: tierRarity.players
						})}
					{:else}
						{t('badge.rarityTier', {
							percent: tierRarity.percent,
							tier: badgeTier(slot.medal),
							holders: tierRarity.holders,
							players: tierRarity.players
						})}
					{/if}
				</p>
			{/if}
		{/if}

		{#if slot.earned}
			<ul class="entries" role="list">
				{#each slot.entries as entry}
					{@const parts = badgeDetail(entry, t, locale)}
					{@const next = tiered ? nextThreshold(entry.code, badgeTier(entry)) : null}
					<li class="entry">
						{#if entry.partner || parts.length}
							<span class="detail" data-testid="badge-sheet-detail">
								{#if entry.partner}
									{t('badge.with')}
									<!-- Beside the link, not in it: the link keeps its underline on the name alone. -->
									<span class="partner-avatar"
										><Avatar photo={entry.partner.photo ?? null} name={entry.partner} size="1.5rem" /></span
									>
									<a class="quiet-link" href="/players/{entry.partner.id}">{fullName(entry.partner)}</a>
								{/if}
								{#each parts as part, i}{#if i > 0 || entry.partner}{' '}<span class="sep" aria-hidden="true"
											>·</span
										>{' '}{/if}<span>{part}</span>{/each}
							</span>
						{/if}
						{#if entryGoals}
							<span class="goal">{next !== null ? t(`badge.next.${entry.code}`, { n: next }) : t('badge.topTier')}</span>
						{/if}
					</li>
				{/each}
			</ul>
		{:else if tiered && view === null}
			<p class="goal">{t(`badge.first.${slot.code}`, { n: firstGoal })}</p>
		{/if}

		<div class="actions">
			<button type="button" on:click={close}>{t('badge.close')}</button>
		</div>
	</div>
{/if}

<style>
	.backdrop {
		position: fixed;
		inset: 0;
		background: var(--scrim);
		z-index: 30;
	}

	.sheet {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 31;
		/* A panel over the page's own text: layered on the page colour, so nothing shows through. */
		background: linear-gradient(var(--panel), var(--panel)), var(--bg);
		border: 1px solid var(--line-strong);
		box-shadow: var(--glow-panel);
		border-radius: var(--radius-lg) var(--radius-lg) 0 0;
		padding: 1rem 1rem calc(1rem + env(safe-area-inset-bottom));
		max-height: 90vh;
		max-height: 90dvh;
		overflow-y: auto;
		overscroll-behavior: contain;
	}

	.medallion {
		display: flex;
		justify-content: center;
		margin-bottom: 0.6rem;
	}

	/* The neon face at its 1.8rem floor: a badge name is longer than a page's section. */
	h2 {
		margin: 0 0 0.2rem;
		font-size: 1.8rem;
		text-align: center;
	}

	.status {
		margin: 0 0 0.8rem;
		text-align: center;
		color: var(--muted);
	}

	.rule {
		margin: 0 0 1rem;
		font-size: 0.9rem;
		line-height: 1.4;
		text-align: center;
		color: var(--muted);
	}

	/* As wide as the sheet's text, up to 20rem, centred like the rest of the sheet. */
	.progress {
		max-width: 20rem;
		margin: 0 auto 1rem;
		text-align: center;
	}

	.gold {
		--tint: var(--gold);
	}

	.silver {
		--tint: var(--silver);
	}

	.bronze {
		--tint: var(--bronze);
	}

	/* DESIGN.md's chart colours: series A amber below a medal threshold. */
	.accent {
		--tint: var(--primary);
	}

	.muted {
		--tint: var(--muted);
	}

	/* The ticks, taller than the track and ringed, overhang it: its margins keep them clear
	   of the lines around, and inset it by half a tick and its ring on both sides, so the
	   last tick ends where the text column does and the track stays centred in it. */
	.track {
		position: relative;
		height: 0.375rem;
		margin: 0.25rem calc(0.3125rem + 2px) 0.6rem;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: var(--bg-sunken);
	}

	/* Grows from 0 as the sheet opens: the theme's grow slot, behind the motion gate. */
	.fill {
		position: absolute;
		top: 0;
		bottom: 0;
		left: 0;
		width: calc(var(--share) * 100%);
		border-radius: inherit;
		background: var(--tint);
	}

	/* Ringed in the sheet's own surface, so a tick reads over the fill as over the track. */
	.tick {
		position: absolute;
		top: 50%;
		left: calc(var(--at) * 100%);
		width: 0.625rem;
		height: 0.625rem;
		border-radius: 50%;
		background: var(--line-strong);
		box-shadow: 0 0 0 2px var(--bg);
		transform: translate(-50%, -50%);
	}

	.tick.lit {
		background: var(--tint);
	}

	.count {
		margin: 0;
		font-size: 0.9rem;
		line-height: 1.4;
		color: var(--text);
		overflow-wrap: anywhere;
	}

	.best,
	.out-of-reach {
		margin: 0;
		font-size: 0.85rem;
		line-height: 1.4;
		color: var(--muted);
	}

	.best {
		margin-top: 0.15rem;
	}

	.rarity {
		margin: -0.4rem 0 0.8rem;
		font-size: 0.85rem;
		text-align: center;
		color: var(--muted);
	}

	.rarity + .rarity {
		margin-top: -0.6rem;
	}

	.entries {
		margin: 0 0 1rem;
		padding: 0;
		text-align: center;
		list-style: none;
	}

	.entry {
		padding: 0.5rem 0;
		border-top: 1px solid var(--line);
	}

	.entry:first-child {
		border-top: none;
	}

	.detail {
		font-size: 0.9rem;
		color: var(--text);
		overflow-wrap: anywhere;
	}

	.detail a,
	.count a {
		color: var(--accent);
	}

	.detail a:focus-visible,
	.count a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
		border-radius: 2px;
	}

	/* Centred on the line of text rather than sitting on its baseline. */
	.partner-avatar {
		display: inline-flex;
		vertical-align: middle;
	}

	.sep {
		color: var(--ghost);
	}

	.goal {
		display: block;
		margin-top: 0.15rem;
		font-size: 0.85rem;
		text-align: center;
		color: var(--muted);
	}

	.actions {
		display: flex;
		justify-content: center;
	}

	/* A control in the label type, filled amber and dimmed on hover. */
	.actions button {
		min-height: 44px;
		padding: 0 1.25rem;
		border-radius: var(--radius-pill);
		font-family: var(--font-display);
		font-weight: 500;
		font-size: 0.8rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		background: var(--primary);
		color: var(--on-primary);
		border: 1px solid var(--primary);
		cursor: pointer;
	}

	.actions button:hover {
		opacity: 0.8;
	}

	.actions button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	@media (min-width: 1000px) {
		.sheet {
			left: 50%;
			right: auto;
			bottom: auto;
			top: 50%;
			width: 420px;
			transform: translate(-50%, -50%);
			border-radius: var(--radius-lg);
		}
	}
</style>
