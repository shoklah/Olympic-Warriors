<script>
	import { onMount, tick } from 'svelte';
	import { longestWord } from '$lib/edition';
	import { useT } from '$lib/i18n';

	/**
	 * The page of a password link, a claim or a reset: its load's `data` (`state`, and
	 * `first_name` and `username` when ready) and its action's `form`. `action` is the form
	 * action's name, `prefix` the start of every element id, and the four keys word the title,
	 * the greeting (`{name}`), the submit button and the dead link.
	 */
	export let data;
	export let form;
	export let action;
	export let prefix;
	export let titleKey;
	export let greetingKey;
	export let submitKey;
	export let invalidKey;

	const t = useT();

	// The action's 404 (the link was used or expired since the page loaded) wins over the load.
	$: invalid = data.state === 'invalid' || Boolean(form?.invalid);
	$: greeting = t(greetingKey, { name: data.first_name || data.username });
	$: passwordErrors = form?.password ?? [];
	$: confirmationErrors = form?.confirmation ?? [];
	// The password field also reads the line above the form (throttled, failed), since that
	// is where focus goes when there is nothing wrong with the fields themselves.
	$: passwordDescription =
		[form?.error ? `${prefix}-form-error` : null, passwordErrors.length > 0 ? `${prefix}-password-errors` : null]
			.filter(Boolean)
			.join(' ') || undefined;

	let usernameElement;
	let passwordInput;
	let confirmationInput;
	let copyStatus = null;

	// A failed submit reloads the page (a plain POST), leaving focus at the top and an alert
	// that was there from the start, which screen readers do not reliably announce. Focus the
	// first field in error instead, or the password field for an error of the whole form, so
	// its description reads the message out.
	onMount(() => {
		if (!form || invalid) return;
		const target =
			[passwordInput, confirmationInput].find((input) => input?.getAttribute('aria-invalid') === 'true') ??
			(form.error ? passwordInput : null);
		target?.focus();
	});

	async function copyUsername() {
		// Empty the status first: the same text set again would not change the live region,
		// so a second copy would go unannounced.
		copyStatus = null;
		await tick();
		try {
			await navigator.clipboard.writeText(data.username);
			copyStatus = 'claim.copied';
		} catch {
			// No Clipboard API (an insecure origin, an older browser) or a refused permission:
			// select the username instead, so it can be copied by hand.
			window.getSelection()?.selectAllChildren(usernameElement);
			copyStatus = 'claim.copyFailed';
		}
	}
</script>

<svelte:head>
	<!-- The link is a live credential until used: keep it out of other sites' Referer. -->
	<meta name="referrer" content="same-origin" />
</svelte:head>

{#if invalid}
	<section class="notice">
		<h1><span class="title" style="--chars: {longestWord(t(titleKey))}">{t(titleKey)}</span></h1>
		<p>{t(invalidKey)}</p>
		<!-- Where a new link comes from, when the visitor can get one alone. -->
		<slot name="invalid" />
	</section>
{:else if data.state === 'throttled'}
	<section class="notice">
		<h1><span class="title" style="--chars: {longestWord(t(titleKey))}">{t(titleKey)}</span></h1>
		<p>{t('login.throttled')}</p>
	</section>
{:else}
	<!-- A plain POST, never use:enhance: the redirect after a submit then reloads the whole page,
	     so the root layout resolves the organiser and me from the new cookie, as /login does. -->
	<form method="POST" action="?/{action}">
		<h1><span class="title" style="--chars: {longestWord(greeting)}">{greeting}</span></h1>

		<div class="identity">
			<div class="identifier">
				<p data-testid="username">
					{t('claim.username')} <strong bind:this={usernameElement}>{data.username}</strong>
				</p>
				<button type="button" class="copy" aria-label={t('claim.copyUsername')} on:click={copyUsername}>
					{t('claim.copy')}
				</button>
			</div>
			<p class="copy-status" role="status">{copyStatus ? t(copyStatus) : ''}</p>
		</div>

		{#if form?.error}<p class="error" id="{prefix}-form-error" role="alert">{t(form.error)}</p>{/if}

		<!-- Tells a password manager which account the new password belongs to. -->
		<input type="text" name="username" autocomplete="username" value={data.username} readonly hidden />

		<div class="field">
			<label class="visually-hidden" for="{prefix}-password">{t('claim.password')}</label>
			{#if passwordErrors.length > 0}
				<div class="error" id="{prefix}-password-errors">
					{#each passwordErrors as key}<p>{t(key)}</p>{/each}
				</div>
			{/if}
			<input
				bind:this={passwordInput}
				id="{prefix}-password"
				type="password"
				name="password"
				autocomplete="new-password"
				placeholder={t('claim.password')}
				class:invalid={passwordErrors.length > 0}
				aria-invalid={passwordErrors.length > 0 ? 'true' : undefined}
				aria-describedby={passwordDescription}
			/>
		</div>

		<div class="field">
			<label class="visually-hidden" for="{prefix}-confirmation">{t('claim.confirmation')}</label>
			{#if confirmationErrors.length > 0}
				<div class="error" id="{prefix}-confirmation-errors">
					{#each confirmationErrors as key}<p>{t(key)}</p>{/each}
				</div>
			{/if}
			<input
				bind:this={confirmationInput}
				id="{prefix}-confirmation"
				type="password"
				name="confirmation"
				autocomplete="new-password"
				placeholder={t('claim.confirmation')}
				class:invalid={confirmationErrors.length > 0}
				aria-invalid={confirmationErrors.length > 0 ? 'true' : undefined}
				aria-describedby={confirmationErrors.length > 0 ? `${prefix}-confirmation-errors` : undefined}
			/>
		</div>

		<button class="submit">{t(submitKey)}</button>
	</form>
{/if}

<style>
	/* The login form's look: one centred panel over the scene, underlined fields, the amber button. */
	form,
	.notice {
		width: min(30rem, 100% - 2rem);
		display: flex;
		flex-direction: column;
		align-items: center;
		margin: 5rem auto;
		gap: 2rem;
		padding: 2rem 1.5rem;
		background: var(--panel);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		box-shadow: var(--glow-panel);
	}

	h1,
	p {
		margin: 0;
	}

	h1,
	.notice p,
	.identity,
	.error {
		text-align: center;
	}

	/* The title shrinks until its longest word (--chars) fits the panel, as the discipline page's
	   does: Orbitron 900 takes up to about 0.85em a letter. */
	h1 {
		width: 100%;
		container-type: inline-size;
	}

	.title {
		/* A block of its own: its lines then take its own size, not the h1's taller strut. */
		display: block;
		font-size: min(1em, 100cqi / var(--chars) / 0.85);
	}

	.notice p {
		color: var(--text);
		font-size: 1.1rem;
	}

	.identity {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}

	.identifier {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.5rem 1rem;
		color: var(--text);
		font-size: 1.1rem;
	}

	strong {
		color: var(--ink);
		overflow-wrap: anywhere;
		/* One tap or click selects the whole username, for copying by hand. */
		user-select: all;
		-webkit-user-select: all;
	}

	/* An outlined control, like the header's login pill: amber on hover. */
	.copy {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: 0 1.1em;
		background: transparent;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius-pill);
		color: var(--muted);
		font-family: var(--font-display);
		font-weight: 500;
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.12em;
		cursor: pointer;
	}

	.copy:hover {
		color: var(--primary);
		border-color: var(--primary);
	}

	.copy:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.copy-status {
		min-height: 1.5em;
		color: var(--muted);
		font-size: 0.9rem;
	}

	.error {
		color: var(--loss);
		font-size: 1rem;
		font-weight: 600;
	}

	.field {
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	input {
		background: transparent;
		color: var(--text);
		border: 0;
		border-bottom: 2px solid var(--line-strong);
		width: 100%;
		padding: 0.5rem 1rem;
		font-family: inherit;
		font-size: 1.25rem;
		font-weight: 600;
		transition: border-color 0.2s;
	}

	input::placeholder {
		color: var(--muted);
	}

	input:focus-visible {
		outline: none;
		border-bottom-color: var(--primary);
	}

	input.invalid,
	input.invalid:focus-visible {
		border-bottom-color: var(--loss);
	}

	/* The filled amber control: DESIGN.md's label type, dims on hover. */
	.submit {
		background: var(--primary);
		color: var(--on-primary);
		font-family: var(--font-display);
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.12em;
		min-height: 44px;
		padding: 0 2rem;
		border: none;
		border-radius: var(--radius);
		font-size: 0.85rem;
		cursor: pointer;
		transition: opacity 0.2s;
	}

	.submit:hover {
		opacity: 0.8;
	}

	.submit:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	@media (max-width: 599.98px) {
		form,
		.notice {
			padding: 1.5rem 1rem;
		}
	}
</style>
