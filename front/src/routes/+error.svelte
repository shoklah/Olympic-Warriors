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
	section {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
		margin: 6rem 1rem;
		color: var(--text);
		text-align: center;
	}

	h1 {
		font-size: 4rem;
		margin: 0;
	}

	a {
		background: var(--accent);
		color: var(--bg);
		font-family: var(--font-display);
		letter-spacing: 0.15em;
		/* The filled button of the login and forgot pages, at their size. */
		padding: 0.7rem 3rem;
		font-size: 1.2rem;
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
