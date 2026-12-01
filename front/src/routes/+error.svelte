<script>
	import { page } from '$app/stores';
	import { useT } from '$lib/i18n';

	const t = useT();

	// Thrown messages (loaders, api.js, the framework) are English by construction, so
	// the visitor gets the dictionary line; the raw message shows only in dev.
	$: message =
		$page.status === 404
			? t('error.notFound')
			: import.meta.env.DEV && $page.error?.message
				? $page.error.message
				: t('error.generic');
</script>

<section>
	<h1>{$page.status}</h1>
	<p>{message}</p>
	<a href="/">{t('error.back')}</a>
</section>

<style>
	/* DESIGN.md's error state: the panel, the message in text, the way back in amber. */
	section {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
		width: min(100% - 2rem, 32rem);
		margin: 6rem auto;
		padding: 2rem 18px;
		background: var(--panel);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		box-shadow: 0 0 0 1px rgba(255, 123, 28, 0.25), 0 0 40px rgba(255, 123, 28, 0.18);
		color: var(--text);
		text-align: center;
	}

	h1 {
		margin: 0;
	}

	p {
		margin: 0;
	}

	/* The way back, a filled amber button in the controls' label type. */
	a {
		background: var(--primary);
		color: var(--on-primary);
		font-family: var(--font-display);
		font-weight: 500;
		font-size: 0.85rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		padding: 0.9rem 2rem;
		border-radius: var(--radius);
		text-decoration: none;
		transition: opacity 0.2s;
	}

	a:hover,
	a:focus-visible {
		opacity: 0.8;
		text-decoration: none;
	}

	a:focus-visible {
		outline: 2px solid var(--ink);
		outline-offset: 2px;
	}
</style>
