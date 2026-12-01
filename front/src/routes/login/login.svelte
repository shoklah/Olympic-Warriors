<script>
    export let form;
    // Where to go after logging in (a local path, validated again by the action).
    export let next = '';
    import { longestWord } from '$lib/edition';
    import { useT } from '$lib/i18n';

    const t = useT();
</script>

<!-- A plain POST: the redirect reloads the page so the root layout resolves the organiser and me from the new cookie. -->
<form method="POST" action="?/login">

    <h1><span class="title" style="--chars: {longestWord(t('login.title'))}">{t('login.title')}</span></h1>

    {#if next === '/register'}<p class="note">{t('login.registerNote')}</p>{/if}

    <!-- The action's message is English by construction (API and server code); the visitor gets the dictionary line. -->
    {#if form?.error }<p class="error">
        {t(form.throttled ? 'login.throttled' : 'login.failed')}
    </p>{/if}

    {#if form?.missing && form?.missing.username}<p class="error" id="username-error">
        {t('login.missing')}
    </p>{/if}
    <input name="username" placeholder={t('login.username')} value={form?.username ?? ''}
           class:missing={form?.missing?.username}
           aria-invalid={form?.missing?.username ? 'true' : undefined}
           aria-describedby={form?.missing?.username ? 'username-error' : undefined} autofocus>

    {#if form?.missing && form?.missing.password}<p class="error" id="password-error">
        {t('login.missing')}
    </p>{/if}
    <input type="password" name="password" placeholder={t('login.password')}
           class:missing={form?.missing?.password}
           aria-invalid={form?.missing?.password ? 'true' : undefined}
           aria-describedby={form?.missing?.password ? 'password-error' : undefined}>

    <input type="hidden" name="next" value={next}>

    <button>{t('login.submit')}</button>
    <a class="quiet-link" href="/forgot">{t('login.forgot')}</a>
</form>

<style>
    .error {
        color: var(--loss);
        font-size: 1rem;
        font-weight: 600;
        margin: 0;
    }

    /* The title shrinks until its longest word (--chars) fits the panel, as the discipline page's
       does: Orbitron 900 takes up to about 0.85em a letter. */
    h1 {
        width: 100%;
        margin: 0;
        text-align: center;
        container-type: inline-size;
    }

    .title {
        /* A block of its own: its lines then take its own size, not the h1's taller strut. */
        display: block;
        font-size: min(1em, 100cqi / var(--chars) / 0.85);
    }

    .note {
        color: var(--muted);
        font-size: .9rem;
        margin: 0;
        text-align: center;
    }

    /* A panel over the scene (DESIGN.md: every form). */
    form {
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

    input {
        background: transparent;
        color: var(--text);
        border: 0;
        border-bottom: 2px solid var(--line-strong);
        width: 100%;
        padding: .5rem 1rem;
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

    input.missing,
    input.missing:focus-visible {
        border-bottom-color: var(--loss);
    }

    /* The filled amber control: DESIGN.md's label type, dims on hover. */
    button {
        background: var(--primary);
        color: var(--on-primary);
        font-family: var(--font-display);
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: .12em;
        min-height: 44px;
        padding: 0 2rem;
        border: none;
        border-radius: var(--radius);
        font-size: .85rem;
        cursor: pointer;
        transition: opacity 0.2s;
    }

    button:hover {
        opacity: .8;
    }

    button:focus-visible {
        outline: 2px solid var(--accent);
        outline-offset: 2px;
    }

    @media (max-width: 599.98px) {
        form {
            padding: 1.5rem 1rem;
        }
    }
</style>
