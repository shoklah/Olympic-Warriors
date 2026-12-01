<script>
	import { longestWord } from '$lib/edition';
	import { useT } from '$lib/i18n';

	export let form;

	const t = useT();
</script>

{#if form?.sent}
	<section class="notice">
		<h1><span class="title" style="--chars: {longestWord(t('forgot.title'))}">{t('forgot.title')}</span></h1>
		<p role="status">{t('forgot.sent')}</p>
		<a class="quiet-link" href="/login">{t('forgot.back')}</a>
	</section>
{:else}
	<!-- A plain POST, like the login form. -->
	<form method="POST" action="?/request">
		<h1><span class="title" style="--chars: {longestWord(t('forgot.title'))}">{t('forgot.title')}</span></h1>

		{#if form?.error}<p class="error" id="forgot-error" role="alert">{t(form.error)}</p>{/if}

		<label class="visually-hidden" for="forgot-email">{t('forgot.email')}</label>
		<input
			id="forgot-email"
			type="email"
			name="email"
			autocomplete="email"
			placeholder={t('forgot.email')}
			aria-invalid={form?.error ? 'true' : undefined}
			aria-describedby={form?.error ? 'forgot-error' : undefined}
		/>

		<button class="submit">{t('forgot.submit')}</button>
		<a class="quiet-link" href="/login">{t('forgot.back')}</a>
	</form>
{/if}

<style>
	/* A panel over the scene (DESIGN.md: every form), the confirmation too. */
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

	.error {
		color: var(--loss);
		font-size: 1rem;
		font-weight: 600;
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

	input[aria-invalid='true'],
	input[aria-invalid='true']:focus-visible {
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
