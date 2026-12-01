<script>
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import Avatar from '$lib/components/Avatar.svelte';
	import BadgeCollection from '$lib/components/BadgeCollection.svelte';
	import Breadcrumb from '$lib/components/Breadcrumb.svelte';
	import PhotoEditor from '$lib/components/PhotoEditor.svelte';
	import ToolSwitch from '$lib/components/builder/ToolSwitch.svelte';
	import { badgeCollection } from '$lib/badges';
	import { fullName } from '$lib/players';
	import { parisToday, registrationLink } from '$lib/registration';
	import { useT } from '$lib/i18n';

	export let data;
	export let form;

	const t = useT();

	$: account = data.account;
	$: profile = data.profile;
	$: name = profile ? fullName(profile) : '';
	$: collection = profile ? badgeCollection(profile.badges ?? []) : null;
	$: registration = registrationLink({ me: data.me, editions: data.editions ?? [], today: parisToday() });

	/** The result of `action` when the last post was that action's, else null. */
	$: resultOf = (action) => (form?.action === action ? form : null);
	$: emailResult = resultOf('email');
	$: passwordResult = resultOf('password');
	$: deleteResult = resultOf('deactivate');
	$: passwordErrors = passwordResult?.errors ?? [];

	/** Each form's message element, by action: what its blamed field reads out, and what gets
	 * focus when no field is to blame. */
	const MESSAGE = {
		email: 'email-message',
		password: 'password-message',
		deactivate: 'danger-message',
		motion: 'motion-message'
	};

	// The motion action redirects to `?saved=motion#motion`: its reload is what carries the new
	// <html data-motion>, so it confirms through the URL rather than `form`.
	$: motionSaved = $page.url.searchParams.get('saved') === 'motion';

	// The field each refusal blames, so it carries aria-invalid and reads the message out.
	$: emailError = emailResult?.error;
	$: passwordError = passwordResult?.error;
	$: deleteError = deleteResult?.error;
	$: blamed = {
		emailAddress: emailError === 'account.error.invalid_email',
		emailPassword: emailError === 'account.error.wrong_password',
		currentPassword: passwordError === 'account.error.wrong_password',
		newPassword: passwordErrors.length > 0,
		confirmation: passwordError === 'account.error.mismatch',
		word: deleteError === 'account.error.confirmation',
		deletePassword: deleteError === 'account.error.wrong_password'
	};
	/** The attributes of a field: invalid and described by its form's message when blamed. */
	const fieldState = (isBlamed, action) =>
		isBlamed ? { 'aria-invalid': 'true', 'aria-describedby': MESSAGE[action] } : {};

	/** Each action's section, where its posted result shows. */
	const sections = {};

	// Every form here is a plain POST, so a submit reloads the page with focus at the top and
	// a message screen readers do not reliably announce: focus the field the message blames,
	// else the message itself, as the claim and reset pages do.
	onMount(() => {
		const action = form?.action ?? (motionSaved ? 'motion' : null);
		const section = sections[action];
		if (!section) return;
		const target =
			section.querySelector('[aria-invalid="true"]') ?? document.getElementById(MESSAGE[action]);
		if (!target) return;
		target.focus();
		target.scrollIntoView?.({ block: 'center' });
	});

	/** The photo editor is open. */
	let editing = false;
	/** The photo button, given focus back when the editor closes. */
	let camera = null;
</script>

<svelte:head>
	<title>{t('account.title')}</title>
</svelte:head>

<div class="page">
	<Breadcrumb
		items={profile
			? [
					{ label: t('players.title'), href: '/players' },
					{ label: name, href: `/players/${profile.id}` },
					{ label: t('account.title') }
				]
			: [{ label: t('players.title'), href: '/players' }, { label: t('account.title') }]}
	/>
	<h1>{t('account.title')}</h1>
	<p class="username">{t('account.username', { name: account.username })}</p>

	{#if registration}
		<section aria-labelledby="account-registration">
			<h2 id="account-registration">{t('account.section.registration')}</h2>
			<a class="pill action" href={registration.href}>{t('account.registrationLink', { year: registration.year })}</a>
		</section>
	{/if}

	{#if profile}
	<section aria-labelledby="account-photo">
		<h2 id="account-photo">{t('account.section.photo')}</h2>
		<div class="photo">
			<Avatar photo={profile.photo?.large ?? null} name={profile} />
			<button
				type="button"
				class="pill"
				aria-haspopup="dialog"
				bind:this={camera}
				on:click={() => (editing = true)}>{t('account.photoEdit')}</button
			>
		</div>
		<PhotoEditor
			open={editing}
			photo={profile.photo ?? null}
			locked={Boolean(data.me?.photo_locked)}
			name={profile}
			opener={camera}
			on:close={() => (editing = false)}
		/>
	</section>

	<section aria-labelledby="account-showcase">
		<h2 id="account-showcase">{t('account.section.showcase')}</h2>
		<BadgeCollection
			{collection}
			badgeStats={profile.badge_stats ?? null}
			progress={profile.progress ?? []}
			editable
			showcase={profile.showcase ?? null}
			heading={false}
		/>
	</section>
	{/if}

	<!-- Plain POSTs, never use:enhance: a password change stores a new token cookie, and a
	     deletion clears it, so the whole page reloads as after /login. An account that can
	     neither play nor register (an organiser who never played) gets the motion setting alone. -->
	{#if account.can_register}
	<section aria-labelledby="account-email" bind:this={sections.email}>
		<h2 id="account-email">{t('account.email')}</h2>
		<form method="POST" action="?/email">
			<input type="text" name="username" autocomplete="username" value={account.username} readonly hidden />
			<div class="field">
				<label for="email-address">{t('account.email')}</label>
				<input
					id="email-address"
					type="email"
					name="email"
					autocomplete="email"
					value={emailResult?.email ?? account.email}
					class:invalid={blamed.emailAddress}
					{...fieldState(blamed.emailAddress, 'email')}
				/>
			</div>
			<div class="field">
				<label for="email-password">{t('account.currentPassword')}</label>
				<input
					id="email-password"
					type="password"
					name="password"
					autocomplete="current-password"
					class:invalid={blamed.emailPassword}
					{...fieldState(blamed.emailPassword, 'email')}
				/>
			</div>
			{#if emailResult?.error}
				<p class="error" id="email-message" tabindex="-1" role="alert">{t(emailResult.error)}</p>
			{:else if emailResult?.ok}
				<p class="saved" id="email-message" tabindex="-1" role="status">{t('account.saved')}</p>
			{/if}
			<button class="submit">{t('account.saveEmail')}</button>
		</form>
	</section>

	<section aria-labelledby="account-password" bind:this={sections.password}>
		<h2 id="account-password">{t('account.section.password')}</h2>
		<form method="POST" action="?/password">
			<!-- Tells a password manager which account the new password belongs to. -->
			<input type="text" name="username" autocomplete="username" value={account.username} readonly hidden />
			<div class="field">
				<label for="password-current">{t('account.currentPassword')}</label>
				<input
					id="password-current"
					type="password"
					name="current"
					autocomplete="current-password"
					class:invalid={blamed.currentPassword}
					{...fieldState(blamed.currentPassword, 'password')}
				/>
			</div>
			<div class="field">
				<label for="password-new">{t('account.newPassword')}</label>
				<input
					id="password-new"
					type="password"
					name="new"
					autocomplete="new-password"
					class:invalid={blamed.newPassword}
					{...fieldState(blamed.newPassword, 'password')}
				/>
			</div>
			<div class="field">
				<label for="password-confirmation">{t('account.newPasswordConfirmation')}</label>
				<input
					id="password-confirmation"
					type="password"
					name="confirmation"
					autocomplete="new-password"
					class:invalid={blamed.confirmation}
					{...fieldState(blamed.confirmation, 'password')}
				/>
			</div>
			{#if passwordErrors.length > 0}
				<div class="error" id="password-message" tabindex="-1" role="alert">
					{#each passwordErrors as key}<p>{t(key)}</p>{/each}
				</div>
			{:else if passwordResult?.error}
				<p class="error" id="password-message" tabindex="-1" role="alert">{t(passwordResult.error)}</p>
			{:else if passwordResult?.ok}
				<p class="saved" id="password-message" tabindex="-1" role="status">{t('account.saved')}</p>
			{/if}
			<button class="submit">{t('account.savePassword')}</button>
		</form>
	</section>
	{/if}

	<!-- A device setting, for every account; the reload carries the new <html data-motion>. -->
	<section id="motion" aria-labelledby="account-motion" bind:this={sections.motion}>
		<h2 id="account-motion">{t('account.motion.title')}</h2>
		<form method="POST" action="?/motion">
			<ToolSwitch name="motion" checked={data.motion === 'on'} describedby="motion-hint"
				>{t('account.motion.label')}</ToolSwitch
			>
			<p class="text hint" id="motion-hint">{t('account.motion.hint')}</p>
			{#if motionSaved}
				<p class="saved" id="motion-message" tabindex="-1" role="status">{t('account.saved')}</p>
			{/if}
			<button class="submit">{t('account.motion.save')}</button>
		</form>
	</section>

	{#if account.can_register}
	<section aria-labelledby="account-session">
		<h2 id="account-session">{t('account.section.session')}</h2>
		<form method="POST" action="/logout">
			<input type="hidden" name="redirectTo" value="/" />
			<button class="pill">{t('account.logout')}</button>
		</form>
	</section>
	{/if}

	<!-- An organiser's account is never deleted from here (the API refuses it too): an
	     organiser who plays gets every section above, not this one. -->
	{#if account.can_register && !account.is_staff}
		<section class="danger-zone" aria-labelledby="account-danger" bind:this={sections.deactivate}>
			<h2 id="account-danger">{t('account.delete')}</h2>
			<form method="POST" action="?/deactivate">
				<p class="text">{t('account.dangerText')}</p>
				<input type="text" name="username" autocomplete="username" value={account.username} readonly hidden />
				<div class="field">
					<label for="danger-confirmation">{t('account.confirmWord', { word: t('account.confirmWordValue') })}</label>
					<input
						id="danger-confirmation"
						type="text"
						name="confirmation"
						autocomplete="off"
						spellcheck="false"
						placeholder={t('account.confirmWordValue')}
						class:invalid={blamed.word}
						{...fieldState(blamed.word, 'deactivate')}
					/>
				</div>
				<div class="field">
					<label for="danger-password">{t('account.currentPassword')}</label>
					<input
						id="danger-password"
						type="password"
						name="password"
						autocomplete="current-password"
						class:invalid={blamed.deletePassword}
						{...fieldState(blamed.deletePassword, 'deactivate')}
					/>
				</div>
				{#if deleteResult?.error}
					<p class="error" id="danger-message" tabindex="-1" role="alert">{t(deleteResult.error)}</p>
				{/if}
				<button class="danger">{t('account.delete')}</button>
			</form>
		</section>
	{/if}
</div>

<style>
	h1 {
		margin: 0.2rem 0 0.4rem;
		overflow-wrap: anywhere;
	}

	.username {
		margin: 0 0 1.4rem;
		color: var(--muted);
		overflow-wrap: anywhere;
	}

	/* Each section is a panel over the scene (DESIGN.md: every form). */
	section {
		margin: 0 0 1rem;
		padding: 16px 18px;
		background: var(--panel);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		box-shadow: var(--glow-panel);
	}

	h2 {
		margin: 0 0 1rem;
	}

	/* A picture, so px, as on the profile header. */
	.photo {
		--avatar-size: 96px;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 16px;
	}

	form {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 1rem;
		max-width: 30rem;
	}

	.field {
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}

	label {
		color: var(--muted);
		font-size: 0.9rem;
		font-weight: 600;
	}

	/* The claim page's underlined fields. */
	input {
		background: transparent;
		color: var(--text);
		border: 0;
		border-bottom: 2px solid var(--line-strong);
		width: 100%;
		padding: 0.5rem 0.25rem;
		font-family: inherit;
		font-size: 1.1rem;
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

	.error,
	.saved {
		margin: 0;
		font-weight: 600;
	}

	.error {
		color: var(--loss);
	}

	/* Messages take focus only from the script, after a submit: no ring around a sentence. */
	.error:focus,
	.saved:focus {
		outline: none;
	}

	.error p {
		margin: 0;
	}

	.saved {
		color: var(--win);
	}

	.text {
		margin: 0;
		color: var(--text);
	}

	.hint {
		color: var(--muted);
		font-size: 0.9rem;
	}

	/* Controls in DESIGN.md's label type. */
	button,
	.pill {
		min-height: 44px;
		font-family: var(--font-display);
		font-weight: 500;
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.12em;
		cursor: pointer;
	}

	button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	/* The filled amber control, dimmed on hover. */
	.submit {
		padding: 0 2rem;
		background: var(--primary);
		color: var(--on-primary);
		border: none;
		border-radius: var(--radius);
	}

	.submit:hover {
		opacity: 0.8;
	}

	/* Outlined like the header's pills: amber on hover. */
	.pill {
		display: inline-flex;
		align-items: center;
		text-decoration: none;
		padding: 0 1.1em;
		background: transparent;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius-pill);
		color: var(--muted);
	}

	/* A way somewhere, not a status tag: in the text colour, so it reads as the section's action. */
	.pill.action {
		color: var(--text);
	}

	.pill:hover {
		color: var(--primary);
		border-color: var(--primary);
	}

	.pill:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.danger-zone {
		border-color: var(--loss);
	}

	.danger {
		padding: 0 2rem;
		background: transparent;
		border: 1px solid var(--loss);
		border-radius: var(--radius);
		color: var(--loss);
	}

	/* A loss never turns amber: it fills in its own colour. */
	.danger:hover {
		background: var(--loss);
		color: var(--on-primary);
	}

	.danger:focus-visible {
		outline-color: var(--loss);
	}
	@media (max-width: 599.98px) {
		section {
			padding: 12px;
		}
	}
</style>
