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
	<a class="button primary" href="/">{t('error.back')}</a>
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
		box-shadow: var(--glow-panel);
		color: var(--text);
		text-align: center;
	}

	h1 {
		margin: 0;
	}

	p {
		margin: 0;
	}

	/* The way back, the theme's .button.primary: squarer, taller and wider, with no edge; it
	   dims on keyboard focus as on hover. */
	a {
		font-size: 0.85rem;
		padding: 0.9rem 2rem;
		border: none;
		border-radius: var(--radius);
		transition: opacity 0.2s;
	}

	a:focus-visible {
		opacity: 0.8;
		outline-color: var(--ink);
	}
</style>
