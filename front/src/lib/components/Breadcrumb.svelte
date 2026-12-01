<script>
	import { useT } from '$lib/i18n';

	/**
	 * Trail of the current page, root first. The last item is the current page
	 * and is never a link, whether or not it carries a href.
	 * @type {{label: string, href?: string}[]}
	 */
	export let items = [];

	const t = useT();
</script>

<nav class="breadcrumb label" aria-label={t('breadcrumb.label')}>
	{#each items as item, i}
		{#if i > 0}
			<span class="separator" aria-hidden="true">{' › '}</span>
		{/if}
		{#if item.href && i < items.length - 1}
			<a href={item.href}>{item.label}</a>
		{:else}
			<span class="current">{item.label}</span>
		{/if}
	{/each}
</nav>

<style>
	.breadcrumb {
		letter-spacing: 0.15em;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
		margin: 1.4rem 0 0.6rem;
	}

	a {
		color: var(--muted);
		text-decoration: none;
	}

	a:hover {
		color: var(--primary);
		text-decoration: none;
	}

	a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
		border-radius: 2px;
	}

	.separator {
		color: var(--ghost);
	}

	.current {
		color: var(--accent);
	}
</style>
