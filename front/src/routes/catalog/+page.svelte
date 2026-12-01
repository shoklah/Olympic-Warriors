<script>
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { badgeCollection } from '$lib/badges';
	import { disciplineSchedule } from '$lib/edition';
	import { features, makeScorer } from '$lib/builder/score.js';
	import { emptyDraft, swapBlock } from '$lib/builder/plan.js';
	import { swapPreview } from '$lib/builder/compare.js';
	import { fullName } from '$lib/players';
	import AllTimeTable from '$lib/components/AllTimeTable.svelte';
	import Avatar from '$lib/components/Avatar.svelte';
	import Badge from '$lib/components/Badge.svelte';
	import BadgeCollection from '$lib/components/BadgeCollection.svelte';
	import BadgeSheet from '$lib/components/BadgeSheet.svelte';
	import Breadcrumb from '$lib/components/Breadcrumb.svelte';
	import DisciplineCard from '$lib/components/DisciplineCard.svelte';
	import DisciplineRail from '$lib/components/DisciplineRail.svelte';
	import EditionHub from '$lib/components/EditionHub.svelte';
	import GameRow from '$lib/components/GameRow.svelte';
	import Header from '$lib/components/Header.svelte';
	import MedalRank from '$lib/components/MedalRank.svelte';
	import PasswordLinkForm from '$lib/components/PasswordLinkForm.svelte';
	import PhotoEditor from '$lib/components/PhotoEditor.svelte';
	import PlaceList from '$lib/components/PlaceList.svelte';
	import RegistrationForm from '$lib/components/RegistrationForm.svelte';
	import Scene from '$lib/components/Scene.svelte';
	import ScoreSheet from '$lib/components/ScoreSheet.svelte';
	import SectionTabs from '$lib/components/SectionTabs.svelte';
	import Showcase from '$lib/components/Showcase.svelte';
	import StaffBar from '$lib/components/StaffBar.svelte';
	import StepProgress from '$lib/components/StepProgress.svelte';
	import TabBar from '$lib/components/TabBar.svelte';
	import BuilderApply from '$lib/components/builder/BuilderApply.svelte';
	import BuilderRequests from '$lib/components/builder/BuilderRequests.svelte';
	import BuilderTeams from '$lib/components/builder/BuilderTeams.svelte';
	import HistoryButtons from '$lib/components/builder/HistoryButtons.svelte';
	import PlayerCard from '$lib/components/builder/PlayerCard.svelte';
	import PlayerSheet from '$lib/components/builder/PlayerSheet.svelte';
	import RequestIcon from '$lib/components/builder/RequestIcon.svelte';
	import ToolSwitch from '$lib/components/builder/ToolSwitch.svelte';
	import OrganiserContext from './OrganiserContext.svelte';

	export let data;

	// The dev-only catalog of the shared components, for the UI checks' screenshots: its
	// labels are plain English, outside the dictionaries. `?open=<Component>` opens that
	// dialog (or renders the hub) on load, `?open=<Component>-<state>` a dialog in another
	// state, `?open=menu` the Header section's phone menu.
	let open = $page.url.searchParams.get('open');
	const show = (name) => () => (open = name);
	const hide = () => (open = null);

	// After a macrotask: SvelteKit runs the afterNavigate callbacks once the page is mounted,
	// and Header's closes its menu there.
	let headerSection;
	onMount(() => {
		if (open !== 'menu') return;
		const timer = setTimeout(() => headerSection.querySelector('[aria-controls="header-settings"]').click());
		return () => clearTimeout(timer);
	});

	const { summary, summaryStaff, leaderboard, profile, allTime, held, builderPayload, registrationPayload } = data;
	const collection = badgeCollection(profile.badges);
	const slotOf = (code) => collection.families.flatMap((f) => f.slots).find((s) => s.code === code);
	// One sheet, its slot by state: earned and tiered, not earned with progress, out of reach.
	const badgeSheets = { BadgeSheet: slotOf('veteran'), 'BadgeSheet-locked': slotOf('podium-regular'), 'BadgeSheet-out-of-reach': slotOf('lucky-charm') };
	const game = disciplineSchedule(summary, 10)[0].games[0];
	const editions = [summary.edition, { ...summary.edition, id: 2, year: 2025 }];
	const player = { id: 34, first_name: profile.first_name, last_name: profile.last_name, photo: profile.photo, is_person: true, can_register: true };
	// The fake API's organiser who never played.
	const nonPlayingOrganiser = { id: 1, first_name: 'Hugo', last_name: 'Baby', photo: null, is_staff: true, is_person: false, can_register: false };
	const headers = [
		['visitor', null, false],
		['player', player, false],
		['organiser', nonPlayingOrganiser, true],
		['organiser who plays', player, true]
	];

	const { players, skills } = builderPayload;
	const teams = [{ players: [1, 2, 3] }, { players: [4, 5] }];
	const result = makeScorer(players, [], skills)(teams.map((tm) => tm.players));
	const incomplete = new Set(players.filter((p) => features(p, skills).incomplete).map((p) => p.id));
	// The compare view: Léa (team 1) against Inès (team 2), as the builder page derives it.
	const draft = { ...emptyDraft(), teams };
	const candidates = players
		.filter((p) => p.id !== 1)
		.map((p) => ({ id: p.id, name: fullName(p), teamIndex: teams.findIndex((tm) => tm.players.includes(p.id)), rating: p.rating }));
	const steps = [1, 2, 3].map((n) => ({ n, label: `Step ${n}` }));
	const apply = { teamCount: 2, placedCount: 5, unplacedCount: 0, registrationOpen: false, nameOf: (id) => `Player ${id}` };
</script>

<div class="page">
	<h1>Component catalog</h1>

	<section>
		<h2>AllTimeTable</h2>
		<div class="variants column">
			<div class="variant"><p class="label">filled</p><AllTimeTable table={allTime} /></div>
			<div class="variant"><p class="label">empty</p><AllTimeTable table={{ ...allTime, years: [], players: [] }} /></div>
		</div>
	</section>

	<section>
		<h2>Avatar</h2>
		<div class="variants">
			<div class="variant"><p class="label">photo</p><Avatar photo={leaderboard[0].photo} name={leaderboard[0]} size="2rem" /></div>
			<div class="variant"><p class="label">initials</p><Avatar name={leaderboard[1]} size="2rem" /></div>
			<div class="variant"><p class="label">no name</p><Avatar size="2rem" /></div>
			<div class="variant"><p class="label">large</p><Avatar photo={profile.photo.large} name={profile} size="6rem" /></div>
		</div>
	</section>

	<section>
		<h2>Badge</h2>
		<div class="variants">
			{#each [['gold', 'champion', 0], ['silver', 'runner-up', 0], ['bronze', 'bronze', 0], ['plain', 'chocolate', 0], ['tier 1', 'veteran', 1], ['tier 2', 'veteran', 2], ['tier 3', 'veteran', 3]] as [label, code, tier]}
				<div class="variant"><p class="label">{label}</p><Badge badge={{ code, tier, discipline: null }} /></div>
			{/each}
			<div class="variant"><p class="label">specialist</p><Badge badge={{ code: 'specialist', tier: 1, discipline: 'Relay' }} /></div>
			<div class="variant"><p class="label">locked</p><Badge badge={{ code: 'champion', tier: 0, discipline: null }} locked /></div>
		</div>
	</section>

	<section>
		<h2>BadgeCollection</h2>
		<div class="variants column">
			<div class="variant"><p class="label">visitor</p><BadgeCollection {collection} badgeStats={profile.badge_stats} progress={profile.progress} /></div>
			<div class="variant"><p class="label">owner</p><BadgeCollection {collection} badgeStats={profile.badge_stats} progress={profile.progress} editable showcase={profile.showcase} /></div>
		</div>
	</section>

	<section>
		<h2>BadgeSheet</h2>
		<div class="variants">
			<button type="button" class="pill" on:click={show('BadgeSheet')}>Earned, tiered</button>
			<button type="button" class="pill" on:click={show('BadgeSheet-locked')}>Not earned, with progress</button>
			<button type="button" class="pill" on:click={show('BadgeSheet-out-of-reach')}>Out of reach</button>
		</div>
		<BadgeSheet slot={badgeSheets[open] ?? badgeSheets.BadgeSheet} open={open in badgeSheets} badgeStats={profile.badge_stats} progress={profile.progress} on:close={hide} />
	</section>

	<section>
		<h2>Breadcrumb</h2>
		<Breadcrumb items={[{ label: '2026', href: '/2026' }, { label: 'Relay' }]} />
	</section>

	<section>
		<h2>DisciplineCard</h2>
		<div class="variants">
			<div class="variant"><p class="label">revealed</p><DisciplineCard href="/2026/disciplines/10" discipline="Relay" name="Relay" subtitle="2 rounds" /></div>
			<div class="variant"><p class="label">unrevealed</p><DisciplineCard href="/2026/disciplines/11" discipline="Orienteering" name="Orienteering" subtitle="1 round" unrevealed /></div>
			<div class="variant"><p class="label">all time</p><DisciplineCard href="/2026/disciplines/10?tab=all-time" discipline={held[3].name} name={held[3].name} subtitle="3 editions" label="Relay, all time" /></div>
		</div>
	</section>

	<section>
		<h2>DisciplineRail</h2>
		<div class="variants column">
			<div class="variant"><p class="label">current</p><DisciplineRail year={2026} disciplines={summaryStaff.disciplines} currentId={10} /></div>
			<div class="variant"><p class="label">all time</p><DisciplineRail year={2026} disciplines={summaryStaff.disciplines} allTime /></div>
		</div>
	</section>

	<section>
		<h2>EditionHub</h2>
		<!-- On demand: the hub is a whole screen, over the large scene it is drawn on (the frame
		     holds the fixed title and icons as it holds the scene). -->
		<button type="button" class="pill" on:click={show('EditionHub')}>Show</button>
		{#if open === 'EditionHub'}<div class="scene-frame hub"><Scene variant="large" /><EditionHub {summary} {editions} /></div>{/if}
	</section>

	<section>
		<h2>GameRow</h2>
		<!-- On a panel, as on the pages: the rows are its hairline-split lines. -->
		<div class="variants column panel">
			<div class="variant"><p class="label">played</p><GameRow team1Name="Bisons" team2Name="Aigles" score1={12} score2={9} isPlayed refereeName="Cerfs" team1Href="/2026/teams/2" team2Href="/2026/teams/1" /></div>
			<div class="variant"><p class="label">draw</p><GameRow team1Name="Aigles" team2Name="Cerfs" score1={7} score2={7} isPlayed refereeName="Bisons" /></div>
			<div class="variant"><p class="label">to play</p><GameRow team1Name="Cerfs" team2Name="Bisons" score1={0} score2={0} refereeName="Aigles" /></div>
			<div class="variant"><p class="label">unknown team</p><GameRow team1Name={null} team2Name="Bisons" /></div>
			<div class="variant"><p class="label">team page</p><GameRow team1Name="Bisons" team2Name="Aigles" score1={12} score2={9} isPlayed roundLabel="R1" team1Id={2} team2Id={1} highlightId={2} /></div>
			<div class="variant"><p class="label">organiser</p><GameRow team1Name="Cerfs" team2Name="Bisons" score1={0} score2={0} refereeName="Aigles" onEdit={show('ScoreSheet')} /></div>
		</div>
	</section>

</div>

<!-- Outside the page column: the header is a full-width bar on the site. Each variant is a
     layer above the next, so an open phone menu is drawn over the variants below it. -->
<section bind:this={headerSection}>
	<h2 class="page">Header</h2>
	{#each headers as [label, me, organiser], i}
		<div class="header-frame" style:z-index={headers.length - i}>
			<p class="label page">{label}</p>
			<OrganiserContext {organiser}><Header {me} /></OrganiserContext>
		</div>
	{/each}
</section>

<div class="page">
	<section>
		<h2>MedalRank</h2>
		<div class="variants">
			{#each [1, 2, 3, 4, null] as rank}
				<div class="variant"><p class="label">rank {rank ?? 'none'}</p><MedalRank {rank} /></div>
			{/each}
			<div class="variant"><p class="label">ordinal</p><MedalRank rank={1} ordinal /></div>
			<div class="variant">
				<p class="label">in the winner slot (pulses with motion on)</p>
				<span data-slot="winner"><MedalRank rank={1} /></span>
			</div>
		</div>
	</section>

	<section>
		<h2>PasswordLinkForm</h2>
		<div class="variants">
			{#each [['ready', 'ready'], ['invalid link', 'invalid'], ['throttled', 'throttled']] as [label, state]}
				<div class="variant">
					<p class="label">{label}</p>
					<PasswordLinkForm
						data={{ state, first_name: 'Léa', username: 'leamartin' }}
						form={null}
						action="claim"
						prefix="catalog-{state}"
						titleKey="claim.title"
						greetingKey="claim.greeting"
						submitKey="claim.submit"
						invalidKey="claim.invalidLink"
					/>
				</div>
			{/each}
			<!-- On demand, like the dialogs: a refused form focuses its first field on mount, which
			     would open the catalog scrolled down to it. -->
			<div class="variant">
				<p class="label">refused</p>
				<button type="button" class="pill" on:click={show('PasswordLinkForm-refused')}>Refused</button>
				{#if open === 'PasswordLinkForm-refused'}<PasswordLinkForm
					data={{ state: 'ready', first_name: 'Léa', username: 'leamartin' }}
					form={{ password: ['claim.error.password_too_short'], confirmation: ['claim.error.mismatch'] }}
					action="claim"
					prefix="catalog-refused"
					titleKey="claim.title"
					greetingKey="claim.greeting"
					submitKey="claim.submit"
					invalidKey="claim.invalidLink"
				/>{/if}
			</div>
		</div>
	</section>

	<section>
		<h2>PhotoEditor</h2>
		<div class="variants">
			<button type="button" class="pill" on:click={show('PhotoEditor')}>Open</button>
			<button type="button" class="pill" on:click={show('PhotoEditor-locked')}>Locked by an organiser</button>
		</div>
		<PhotoEditor open={open === 'PhotoEditor' || open === 'PhotoEditor-locked'} locked={open === 'PhotoEditor-locked'} photo={profile.photo} name={profile} on:close={hide} />
	</section>

	<section>
		<h2>PlaceList</h2>
		<PlaceList places={profile.disciplines[0].places} />
	</section>

	<section>
		<h2>RegistrationForm</h2>
		<RegistrationForm registration={registrationPayload} />
	</section>

	<section>
		<h2>Scene</h2>
		<!-- The scene is fixed to the viewport: each frame holds its own copy, clipped to it. -->
		<div class="variants column">
			<div class="variant"><p class="label">standard</p><div class="scene-frame"><Scene variant="standard" /></div></div>
			<div class="variant"><p class="label">large</p><div class="scene-frame"><Scene variant="large" /></div></div>
		</div>
	</section>

	<section>
		<h2>ScoreSheet</h2>
		<div class="variants">
			<button type="button" class="pill" on:click={show('ScoreSheet')}>Open</button>
			<button type="button" class="pill" on:click={show('ScoreSheet-error')}>With an error</button>
		</div>
		<ScoreSheet {game} roundNumber={1} open={open === 'ScoreSheet' || open === 'ScoreSheet-error'} error={open === 'ScoreSheet-error' ? 'orga.error.failed' : null} on:close={hide} />
	</section>

	<section>
		<h2>SectionTabs</h2>
		<div class="variants">
			{#each [['first current', true], ['second current', false]] as [label, first]}
				<div class="variant">
					<p class="label">{label}</p>
					<SectionTabs
						label="Sections ({label})"
						tabs={[
							{ href: '/catalog', label: 'Profile', current: first },
							{ href: '/catalog', label: 'Badges', current: !first }
						]}
					/>
				</div>
			{/each}
		</div>
	</section>

	<section>
		<h2>Showcase</h2>
		<div class="variants">
			<div class="variant"><p class="label">row</p><Showcase badges={leaderboard[0].showcase} /></div>
			<div class="variant"><p class="label">row, large with tips</p><Showcase badges={leaderboard[0].showcase} tips large /></div>
			<div class="variant">
				<p class="label">interactive</p>
				<Showcase mode="interactive" badges={profile.showcase.badges} {collection} badgeStats={profile.badge_stats} progress={profile.progress} autoHint />
			</div>
		</div>
	</section>

	<section>
		<h2>StaffBar</h2>
		<div class="variants column">
			<div class="variant"><p class="label">hidden, results missing</p><StaffBar disciplineId={11} missing="2 teams without a result" /></div>
			<div class="variant"><p class="label">revealed</p><StaffBar disciplineId={10} revealed /></div>
			<div class="variant"><p class="label">error</p><StaffBar disciplineId={11} error="orga.error.failed" /></div>
		</div>
	</section>

	<section>
		<h2>StepProgress</h2>
		<StepProgress {steps} step={2} label="Steps" ofText="Step 2 of 3" canGo={(n) => n <= 2} />
	</section>

	<section>
		<h2>TabBar</h2>
		<!-- The bar is fixed to the viewport on phones and hidden from 1000px: the frame holds it here. -->
		<div class="variants column">
			<div class="variant"><p class="label">ranking</p><div class="tabbar-frame"><TabBar year={2026} pathname="/2026/ranking" /></div></div>
			<div class="variant"><p class="label">with photos</p><div class="tabbar-frame"><TabBar year={2026} pathname="/2026/disciplines" photosUrl="https://photos.example" /></div></div>
		</div>
	</section>

	<section>
		<h2>BuilderApply</h2>
		<div class="variants">
			<div class="variant"><p class="label">ready</p><BuilderApply {...apply} /></div>
			<div class="variant"><p class="label">players to place</p><BuilderApply {...apply} placedCount={4} unplacedCount={1} /></div>
			<div class="variant"><p class="label">registration open</p><BuilderApply {...apply} registrationOpen /></div>
			<div class="variant"><p class="label">unmet requests</p><BuilderApply {...apply} unmet={[{ kind: 'with', player: 1, target: 2, mutual: true }]} /></div>
			<div class="variant"><p class="label">error</p><BuilderApply {...apply} error="builder.error.teams_exist" /></div>
			<div class="variant"><p class="label">done</p><BuilderApply {...apply} year={2029} done={{ teams: [{ id: 1 }], unscheduled: [{ id: 3, name: 'Darts' }] }} /></div>
		</div>
	</section>

	<section>
		<h2>BuilderRequests</h2>
		<BuilderRequests {players} links={[{ player: 1, kind: 'with', target: 2 }]} canUndo />
	</section>

	<section>
		<h2>BuilderTeams</h2>
		<div class="variants column">
			<div class="variant">
				<p class="label">before a proposal</p>
				<BuilderTeams {players} teams={[]} unplaced={players.map((p) => p.id)} result={null} {skills} perTeam={3} locked={[]} {incomplete} notesFor={() => []} />
			</div>
			<div class="variant">
				<p class="label">proposed</p>
				<BuilderTeams {players} {teams} unplaced={[6]} {result} {skills} perTeam={3} locked={[1]} {incomplete} notesFor={() => []} canUndo />
			</div>
			<div class="variant">
				<p class="label">unmet requests</p>
				<BuilderTeams {players} {teams} unplaced={[6]} result={{ ...result, unmet: [{ kind: 'with', player: 1, target: 2, mutual: true }] }} {skills} perTeam={3} locked={[]} {incomplete} notesFor={() => []} />
			</div>
			<div class="variant">
				<p class="label">too few teams</p>
				<BuilderTeams {players} teams={[]} unplaced={players.map((p) => p.id)} result={null} {skills} perTeam={20} locked={[]} {incomplete} notesFor={() => []} tooFew />
			</div>
		</div>
	</section>

	<section>
		<h2>HistoryButtons</h2>
		<div class="variants">
			<div class="variant"><p class="label">both</p><HistoryButtons canUndo canRedo /></div>
			<div class="variant"><p class="label">none</p><HistoryButtons /></div>
		</div>
	</section>

	<section>
		<h2>PlayerCard</h2>
		<!-- At the team board's column width (BuilderTeams `.board`): a placed card's buttons need it.
		     A card is a hairline row of its team's panel, so each variant sits on one. -->
		<div class="variants">
			<div class="variant card panel"><p class="label">not placed</p><ul><PlayerCard player={players[0]} teamCount={0} /></ul></div>
			<div class="variant card panel"><p class="label">placed with notes</p><ul><PlayerCard player={players[0]} teamCount={2} index={0} notes={['+ Paul Durand', '− Zoé']} /></ul></div>
			<div class="variant card panel"><p class="label">locked</p><ul><PlayerCard player={players[1]} teamCount={2} index={1} locked /></ul></div>
			<div class="variant card panel"><p class="label">incomplete, unmet request</p><ul><PlayerCard player={players[4]} teamCount={2} incomplete unmet={['Wanted to be with Léa Martin']} /></ul></div>
		</div>
	</section>

	<section>
		<h2>PlayerSheet</h2>
		<div class="variants">
			<button type="button" class="pill" on:click={show('PlayerSheet')}>Open</button>
			<button type="button" class="pill" on:click={show('PlayerSheet-compare')}>Compared, swap preview</button>
		</div>
		{#if open === 'PlayerSheet-compare'}
			<PlayerSheet
				open
				player={players[0]}
				{skills}
				teamIndex={0}
				{candidates}
				other={players[3]}
				otherTeamIndex={1}
				swapReason={swapBlock(draft, 1, 4)}
				swapView={swapPreview(draft, 1, 4, makeScorer(players, [], skills))}
				on:close={hide}
			/>
		{:else}
			<PlayerSheet open={open === 'PlayerSheet'} player={players[0]} {skills} teamIndex={0} on:close={hide} />
		{/if}
	</section>

	<section>
		<h2>RequestIcon</h2>
		<div class="variants">
			{#each ['question', 'check', 'minus'] as name}
				<div class="variant"><p class="label">{name}</p><RequestIcon {name} /></div>
			{/each}
		</div>
	</section>

	<section>
		<h2>ToolSwitch</h2>
		<div class="variants">
			<div class="variant"><ToolSwitch checked>On</ToolSwitch></div>
			<div class="variant"><ToolSwitch>Off</ToolSwitch></div>
		</div>
	</section>

	<section>
		<h2>Theme rules</h2>
		<div class="variants">
			<div class="variant"><p class="label">.button</p><button type="button" class="button">Outlined</button></div>
			<div class="variant"><p class="label">.button.primary</p><button type="button" class="button primary">Filled</button></div>
			<div class="variant"><p class="label">disabled</p><button type="button" class="button" disabled>Disabled</button></div>
			<div class="variant"><p class="label">.button.primary disabled</p><button type="button" class="button primary" disabled>Disabled</button></div>
			<div class="variant"><p class="label">a.button</p><a class="button" href="/catalog">Link</a></div>
			<div class="variant"><p class="label">.panel</p><div class="panel"><p>DESIGN.md's panel: 6px 18px, 4px 12px below 600px.</p></div></div>
			<div class="variant">
				<p class="label">.meter (0, half, full)</p>
				<div class="meters">
					<div class="meter"><div class="meter-fill" style="width: 0%"></div></div>
					<div class="meter"><div class="meter-fill" style="width: 50%"></div></div>
					<div class="meter"><div class="meter-fill" style="width: 100%"></div></div>
				</div>
			</div>
			<div class="variant">
				<p class="label">.field (rest, refused)</p>
				<input class="field" aria-label="Field at rest" placeholder="Placeholder" />
				<input class="field" aria-label="Refused field" aria-invalid="true" value="Refused" />
			</div>
			<div class="variant">
				<p class="label">.sheet</p>
				<ul data-sveltekit-reload>
					<li><a href="/catalog?open=BadgeSheet">BadgeSheet</a></li>
					<li><a href="/catalog?open=ScoreSheet">ScoreSheet</a></li>
					<li><a href="/catalog?open=PhotoEditor">PhotoEditor</a></li>
					<li><a href="/catalog?open=PlayerSheet">PlayerSheet</a></li>
				</ul>
			</div>
		</div>
	</section>
</div>

<style>
	section {
		margin: 0 0 2.5rem;
	}

	.variants {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 1.25rem;
		margin: 0;
	}

	/* No wrap: a wrapping column sizes each item's height at its content's narrowest width
	   before stretching it, leaving a long blank under a wide item. */
	.column {
		flex-direction: column;
		flex-wrap: nowrap;
		align-items: stretch;
	}

	.variant {
		min-width: 0;
		max-width: 100%;
	}

	.variant > .label {
		margin: 0 0 0.5rem;
	}

	.card {
		width: min(100%, 17rem);
	}

	/* A team column's padding (BuilderTeams `.column`), so the row gets the board's width. */
	.card.panel {
		padding: 0.75rem 1rem;
	}

	/* The GameRow section's panel, roomier than the theme's. */
	.column.panel {
		padding: 18px 22px;
	}

	/* A meter takes its container's width: the examples get a bar's room. */
	.meters {
		display: grid;
		gap: 0.75rem;
		width: 12rem;
	}

	.card ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.header-frame {
		position: relative;
		margin: 0 0 1.25rem;
	}

	.header-frame > .label {
		margin-block: 0 0.5rem;
	}

	/* Paint containment makes the frame the scene's containing block and stacking context. The
	   large scene's horizon follows the viewport's height, so the frame takes it. */
	.scene-frame {
		height: 100vh;
		border: 1px solid var(--line-strong);
		contain: paint;
	}

	.scene-frame.hub {
		height: auto;
		min-height: 100vh;
	}

	.tabbar-frame {
		position: relative;
		transform: translateZ(0);
		height: var(--tabbar);
	}
</style>
