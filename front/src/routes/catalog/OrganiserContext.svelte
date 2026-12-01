<script>
	import { setContext } from 'svelte';
	import { ORGANISER } from '$lib/session';

	/** The organiser flag its slot sees, as the root layout sets it: the catalog's organiser variants. */
	export let organiser;
	setContext(ORGANISER, organiser);
</script>

<slot />
