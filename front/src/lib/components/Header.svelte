<script>
	import { page } from '$app/stores';
	import { afterNavigate, goto } from '$app/navigation';
	import logo from '$lib/img/logo.svg';
	import { switchYearPath } from '$lib/edition';
	import { useLocale, useT } from '$lib/i18n';
	import { useOrganiser } from '$lib/session';
	import Avatar from './Avatar.svelte';

	/**
	 * Who is logged in, the root layout's `data.me`, or null. A prop rather than a Svelte
	 * context: `invalidateAll()` (after a new photo) re-runs the root load without remounting
	 * the header, and only a prop follows it. An organiser keeps the ORGA logout pill, with the
	 * account link beside it; anyone else logged in gets the account pill. Every logged-in
	 * account has /account, if only for the motion setting.
	 */
	export let me = null;

	const locale = useLocale();
	const t = useT();
	const organiser = useOrganiser();

	$: canRegister = Boolean(me?.can_register);
	$: hasAccount = Boolean(me);
	$: smallPhoto = me?.photo?.small ?? null;
	// The accessible name starts with the visible first name (WCAG 2.5.3).
	$: accountName = me?.first_name ? `${me.first_name} · ${t('account.title')}` : t('account.title');

	$: editions = $page.data.editions ?? [];
	// On an error page the year in the URL may be one with no edition, so fall back to the latest.
	$: year = Number(($page.error ? null : $page.params.year) ?? $page.data.latestYear);
	$: edition = editions.find((e) => e.year === year);
	$: tabs = year
		? [
				// A team page is reached from the ranking, so it lights that tab.
				{ name: t('nav.ranking'), url: `/${year}/ranking`, also: `/${year}/teams` },
				{ name: t('nav.disciplines'), url: `/${year}/disciplines` },
				// Spans every edition, so it points outside the year segment.
				{ name: t('nav.players'), url: '/players' },
				...(edition?.photos_url
					? [{ name: t('nav.photos'), url: edition.photos_url, external: true }]
					: [])
			]
		: [];

	const switchYear = (event) => goto(switchYearPath($page.url.pathname, event.target.value));

	// Where the header's forms (logout, language) come back to.
	$: here = $page.url.pathname + $page.url.search;

	// Below 600px the account and language controls fold behind a menu button.
	let open = false;
	let header;
	let toggle;

	// The login link navigates client-side and the header stays: close the menu with it.
	afterNavigate(() => (open = false));

	const onKeydown = (event) => {
		if (open && event.key === 'Escape') {
			open = false;
			toggle.focus();
		}
	};

	// The path, not `header.contains(target)`: the toggle's own click re-renders its icon before
	// this listener runs, detaching the clicked <path>, which would read as a click outside.
	const onClick = (event) => {
		if (open && !event.composedPath().includes(header)) open = false;
	};
</script>

<svelte:window on:keydown={onKeydown} on:click={onClick} />

<header bind:this={header}>
	<div class="logo">
		<a href="/">
			<img src={logo} alt="OW" />
		</a>
		{#if editions.length > 0}
			<select aria-label={t('header.edition')} value={year} on:change={switchYear}>
				{#each editions as e}
					<!-- Svelte 4 SSR ignores `value` on the select, so mark the option itself. -->
					<option value={e.year} selected={e.year === year}>{e.year}</option>
				{/each}
			</select>
		{/if}
		<button
			bind:this={toggle}
			class="round menu-toggle"
			type="button"
			aria-label={t('header.menu')}
			aria-expanded={open}
			aria-controls="header-settings"
			on:click={() => (open = !open)}
		>
			<svg viewBox="0 0 24 24" aria-hidden="true">
				{#if open}
					<path d="M6 6l12 12M18 6L6 18" />
				{:else}
					<path d="M4 7h16M4 12h16M4 17h16" />
				{/if}
			</svg>
		</button>
		<!-- One set of controls for both layouts: inline in the bar from 600px up
		     (`display: contents`), a panel under the bar behind the menu button below. -->
		<div id="header-settings" class="settings" class:open>
			{#if organiser}
				{#if hasAccount}
					<!-- An organiser has an account page like any player: the same link, beside the
					     ORGA pill (its own row in the phone menu), never inside it. -->
					<div class="account">
						{#if canRegister}<a class="register" href="/register">{t('nav.register')}</a>{/if}
						<a class="who" href="/account" aria-label={accountName}>
							<Avatar photo={smallPhoto} name={me} size="1.5rem" />
							<span class="name">{me.first_name || t('account.title')}</span>
						</a>
					</div>
				{/if}
				<!-- A plain POST like the language switch: the redirect reloads the page as a visitor. -->
				<form method="POST" action="/logout" class="orga">
					<input type="hidden" name="redirectTo" value={here} />
					<!-- The accessible name must contain the visible text (WCAG 2.5.3). -->
					<button aria-label="{t('orga.pill')} · {t('orga.logout')}">
						<span class="who">
							<span class="pill">{t('orga.pill')}</span>
						</span>
						<span class="menu-text">{t('orga.logout')}</span>
					</button>
				</form>
			{:else if me}
				<!-- A logged-in player: the way to their account page, and the way out beside it. -->
				<div class="account">
					{#if canRegister}<a class="register" href="/register">{t('nav.register')}</a>{/if}
					<a class="who" href="/account" aria-label={accountName}>
						<Avatar photo={smallPhoto} name={me} size="1.5rem" />
						<span class="name">{me.first_name || t('account.title')}</span>
					</a>
					<!-- The same plain POST as the ORGA pill. -->
					<form method="POST" action="/logout">
						<input type="hidden" name="redirectTo" value={here} />
						<!-- An icon alone from 600px up: the title gives a pointer the words too. -->
						<button class="round logout" aria-label={t('account.logout')} title={t('account.logout')}>
							<svg viewBox="0 0 24 24" aria-hidden="true">
								<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
							</svg>
							<span class="menu-text">{t('account.logout')}</span>
						</button>
					</form>
				</div>
			{:else}
				<!-- Same slot as the pills: a visitor gets the way in, anyone logged in the way out. -->
				<a class="login" href="/login">{t('header.login')}</a>
			{/if}
			<!-- A plain POST (no use:enhance): the redirect reloads the page in the new language. -->
			<form method="POST" action="/lang" class="lang" aria-label={t('header.language')}>
				<input type="hidden" name="redirectTo" value={here} />
				<!-- The menu's row label; the form already carries the name. -->
				<span class="menu-label" aria-hidden="true">{t('header.language')}</span>
				<span class="pill">
					<button name="lang" value="fr" aria-current={locale === 'fr' ? 'true' : undefined}>FR</button>
					<button name="lang" value="en" aria-current={locale === 'en' ? 'true' : undefined}>EN</button>
				</span>
			</form>
		</div>
	</div>

	<nav aria-label={t('nav.sections')}>
		<ul>
			{#if year}
				{#each tabs as tab}
					<li>
						{#if tab.external}
							<a href={tab.url} target="_blank" rel="noopener" data-slot="tab">{tab.name}</a>
						{:else}
							<a
								href={tab.url}
								data-slot="tab"
								aria-current={[tab.url, tab.also].some((u) => u && $page.url.pathname.startsWith(u))
									? 'page'
									: undefined}
							>
								{tab.name}
							</a>
						{/if}
					</li>
				{/each}
			{/if}
		</ul>
	</nav>
</header>

<style>
	header {
		display: flex;
		z-index: 10;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 12px 18px;
		border-bottom: 1px solid var(--line);
	}

	.logo {
		display: flex;
		align-items: center;
		gap: 0.8rem;
		/* Lets a long first name in the account pill shrink to an ellipsis rather than overflow
		   the bar (at 600px, or at 1000px beside the tabs): every other control keeps its width. */
		min-width: 0;
	}

	.logo a {
		display: flex;
		align-items: center;
	}

	.logo img {
		height: 2.2rem;
		object-fit: contain;
	}

	/* The header's controls (DESIGN.md's labels): Orbitron 500, uppercase and tracked, on a
	   line-strong hairline; hover lights them amber. Each sets its own box. */
	select,
	.lang button,
	.orga button,
	.account a.register,
	.login,
	.menu-label,
	.account .logout {
		font-family: var(--font-display);
		font-weight: 500;
		font-size: 0.8rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}

	select {
		background: transparent;
		color: var(--accent);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius-pill);
		/* Stays in the phone top bar beside the menu button: keep a 44px touch target. */
		min-height: 44px;
		padding: 0.15em 0.9em;
		cursor: pointer;
	}

	select:hover {
		border-color: var(--primary);
	}

	/* The option list is the browser's own popup: its system colours follow the theme's color-scheme. */
	select option {
		color: CanvasText;
		background-color: Canvas;
	}

	/* Only below 600px, where the menu button folds the settings into a panel. */
	.menu-toggle,
	.menu-label,
	.menu-text {
		display: none;
	}

	/* Inline in the bar: the controls lay out as if the wrapper were not there. */
	.settings {
		display: contents;
	}

	.lang {
		display: flex;
		margin: 0;
	}

	.lang .pill {
		display: flex;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius-pill);
		overflow: hidden;
		/* Same height as the year select beside it, border included. */
		min-height: 44px;
	}

	.lang button {
		background: transparent;
		border: 0;
		color: var(--muted);
		padding: 0 1em;
		cursor: pointer;
	}

	.lang button:hover {
		color: var(--primary);
	}

	/* The language on screen: the active state, in amber. */
	.lang button[aria-current='true'] {
		color: var(--primary);
		background: var(--bg-raised);
		cursor: default;
	}

	/* Round the outer ends so the focus ring follows the pill instead of being clipped. */
	.lang button:first-child {
		border-radius: var(--radius-pill) 0 0 var(--radius-pill);
	}

	.lang button:last-child {
		border-radius: 0 var(--radius-pill) var(--radius-pill) 0;
	}

	.lang button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -3px;
	}

	.orga {
		margin: 0;
	}

	/* The organiser's mode, on: the one filled control of the bar. */
	.orga button {
		min-height: 44px;
		padding: 0 1em;
		background: var(--primary);
		color: var(--on-primary);
		border: 1px solid var(--primary);
		border-radius: var(--radius-pill);
		cursor: pointer;
	}

	.orga button:hover {
		border-color: var(--gold);
	}

	.orga button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.who {
		display: inline-flex;
		align-items: center;
		gap: 0.45em;
	}

	/* A logged-in player (an organiser who plays too): avatar and first name, quiet like the
	   login pill, then the round logout button (the ORGA pill for an organiser). */
	.account {
		display: flex;
		align-items: center;
		gap: 0.8rem;
		min-width: 0;
	}

	.account form {
		margin: 0;
	}

	/* A name, so the body face in its own case (DESIGN.md: Jost for names). */
	.account .who {
		min-width: 0;
		min-height: 44px;
		color: var(--text);
		font-family: var(--font-body);
		font-weight: 500;
		font-size: 1rem;
	}

	/* The account link, drawn as a pill like the login link. */
	.account a.who {
		padding: 0 0.9em 0 9px;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius-pill);
		text-decoration: none;
	}

	.account a.who:hover {
		color: var(--primary);
		border-color: var(--primary);
		text-decoration: none;
	}

	.account a.who:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.account a.register {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: 0 1em;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius-pill);
		color: var(--muted);
		text-decoration: none;
		white-space: nowrap;
	}

	.account a.register:hover {
		color: var(--primary);
		border-color: var(--primary);
		text-decoration: none;
	}

	.account a.register:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.name {
		min-width: 0;
		max-width: 10em;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.logout {
		display: flex;
	}

	.login {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: 0 1em;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius-pill);
		color: var(--muted);
		text-decoration: none;
	}

	.login:hover {
		color: var(--primary);
		border-color: var(--primary);
		text-decoration: none;
	}

	.login:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	/* The header's round icon buttons, menu and logout: quiet like the login pill. Neither
	   sets `display` here: each has its own. */
	.round {
		align-items: center;
		justify-content: center;
		flex: none;
		gap: 0.5em;
		width: 44px;
		height: 44px;
		padding: 0;
		background: transparent;
		color: var(--muted);
		border: 1px solid var(--line-strong);
		border-radius: 50%;
		cursor: pointer;
	}

	.round:hover,
	.menu-toggle[aria-expanded='true'] {
		color: var(--primary);
		border-color: var(--primary);
	}

	.round:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.round svg {
		width: 20px;
		height: 20px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	nav {
		display: flex;
		justify-content: center;
		view-transition-name: navbar;
	}

	ul {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0;
		margin: 0;
	}

	/* The tabs (DESIGN.md): Orbitron labels; the current one gold, underlined and glowing. The
	   underline is an inset shadow, so it takes no room and the tab slot can fade it in. */
	nav a {
		display: block;
		padding: 0.9em 1.1em;
		color: var(--muted);
		font-family: var(--font-display);
		font-weight: 500;
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.12em;
		text-decoration: none;
	}

	nav a:hover {
		color: var(--primary);
		text-decoration: none;
	}

	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -2px;
	}

	select:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	nav a[aria-current='page'] {
		color: var(--gold);
		box-shadow: inset 0 -2px 0 var(--gold);
		text-shadow: 0 0 10px rgba(255, 180, 60, 0.7);
	}

	/* The tab bar takes over on phones: hide the whole landmark, not just its list. */
	@media (max-width: 999.98px) {
		nav {
			display: none;
		}
	}

	/* Phones: the bar keeps the logo, the year and the menu button; the account and
	   language controls open as a panel under it, one labelled row each. */
	@media (max-width: 599.98px) {
		header {
			position: relative;
			padding: 10px 12px;
		}

		/* The left cluster spans the bar, so the menu button sits at its right end. */
		.logo {
			flex: 1;
			gap: 0.5rem;
		}

		.menu-toggle {
			display: flex;
			margin-left: auto;
		}

		.settings {
			display: none;
		}

		/* A panel (DESIGN.md): the panel fill, an amber hairline and the soft glow. It opens over
		   the page's own text rather than the grid, so the fill sits on the page colour: the
		   heading under it would otherwise show through the panel's 14%. */
		.settings.open {
			display: flex;
			flex-direction: column;
			position: absolute;
			top: 100%;
			left: 0;
			right: 0;
			padding: 0 16px;
			background: linear-gradient(var(--panel), var(--panel)), var(--bg);
			border-bottom: 1px solid var(--line-strong);
			box-shadow: 0 0 0 1px rgba(255, 123, 28, 0.25), 0 0 40px rgba(255, 123, 28, 0.18);
		}

		.settings > * {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 1rem;
			min-height: 60px;
		}

		.settings > * + * {
			border-top: 1px solid var(--line);
		}

		.menu-label {
			display: inline;
			font-size: 0.75rem;
			color: var(--muted);
		}

		.menu-text {
			display: inline;
		}

		/* The whole row is the link. */
		.login {
			padding: 0;
			border: 0;
			border-radius: 0;
			color: var(--primary);
		}

		/* The whole row is the button: the ORGA pill on the left, the action on the right. */
		.orga button {
			flex: 1;
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 0;
			background: transparent;
			color: var(--primary);
			border: 0;
			border-radius: 0;
		}

		/* The account row: the profile link on the left, like the login row, the logout
		   button on the right. */
		.account a.who,
		.account a.register {
			padding: 0;
			border: 0;
			border-radius: 0;
			color: var(--primary);
		}

		.orga .pill {
			padding: 0.35em 0.9em;
			background: var(--primary);
			color: var(--on-primary);
			border-radius: var(--radius-pill);
		}

		/* With the register link the row is too narrow for all three: the logout drops to a
		   line of its own rather than squeezing the name away or wrapping its words. */
		.account {
			flex-wrap: wrap;
			padding-block: 8px;
		}

		.account form {
			margin-left: auto;
		}

		/* A pill naming the logout beside its icon. */
		.account .logout {
			width: auto;
			padding: 0 1em;
			border-radius: var(--radius-pill);
			white-space: nowrap;
		}
	}
</style>
