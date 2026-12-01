/**
 * The 2027 edition for the fake API only (owner, 2026-11-30): upcoming, six disciplines
 * named after sample icons, four teams of 6, 8, 9 and 11 players with French names (two
 * with accents, one name 30 characters long (Marie-Charlotte Delacroix-Brun), about half with a photo), and no results,
 * rounds or games. `summary2027Staff` is what an organiser gets: Relay with one round of
 * a played and an unplayed game and a result per team, Petanque with stored points for two
 * teams, both hidden.
 */
export const edition2027 = {
	id: 2,
	year: 2027,
	host: 'Domaine des Chênes',
	start_date: '2027-10-02',
	end_date: '2027-10-03',
	dates_confirmed: true,
	photos_url: null,
	registration_opens: '2026-11-01',
	registration_closes: '2027-09-30'
};

const NAMES = [
	['Élodie', 'Garnier'], ['Lucas', 'Bernard'], ['Camille', 'Petit'], ['Hugo', 'Durand'],
	['Manon', 'Leroy'], ['Théo', 'Moreau'], ['Jade', 'Simon'], ['Louis', 'Laurent'],
	['Chloé', 'Lefebvre'], ['Nathan', 'Michel'], ['Emma', 'Garcia'], ['Jules', 'David'],
	['Léna', 'Bertrand'], ['Gabriel', 'Roux'], ['Inès', 'Vincent'], ['Arthur', 'Fournier'],
	['Sarah', 'Morel'], ['Raphaël', 'Girard'], ['Zoé', 'André'], ['Adam', 'Mercier'],
	['Alice', 'Dupont'], ['Paul', 'Lambert'], ['Lina', 'Bonnet'], ['Maël', 'François'],
	['Rose', 'Martinez'], ['Tom', 'Legrand'], ['Anna', 'Gauthier'], ['Noah', 'Perrin'],
	['Marie-Charlotte', 'Delacroix-Brun'], ['Victor', 'Robin'], ['Eva', 'Clément'],
	['Sacha', 'Morin'], ['Nina', 'Nicolas'], ['Léo', 'Henry']
];

let next = 0;
const roster = (size) =>
	Array.from({ length: size }, () => {
		const i = next++;
		const [first_name, last_name] = NAMES[i];
		const photo = i % 2 === 0 ? '/media/avatars/fake-sm.webp' : null;
		return { id: 500 + i, user: 200 + i, first_name, last_name, photo };
	});

const team = (id, name, size) => ({ id, name, ranking: null, total_points: null, players: roster(size) });

const discipline = (id, name, result_type, pairing_system, reveal_score = true) =>
	({ id, name, result_type, reveal_score, pairing_system });

export const summary2027 = {
	edition: edition2027,
	disciplines: [
		discipline(20, 'Relay', 'PTS', 'RR', false),
		discipline(21, 'Petanque', 'PTS', 'NO', false),
		discipline(22, 'Rugby', 'PTS', 'RR'),
		discipline(23, 'Volleyball', 'PTS', 'RR'),
		discipline(24, 'Blindtest', 'PTS', 'NO'),
		discipline(25, 'Crossfit', 'TIM', 'NO')
	],
	teams: [team(1, 'Aigles', 6), team(2, 'Bisons', 8), team(3, 'Cerfs', 9), team(4, 'Dauphins', 11)],
	results: [],
	rounds: [],
	games: []
};

const result = (id, team, discipline, points) => ({
	id, team, discipline, result_type: 'PTS', ranking: null, points, time: null,
	points_difference: null, global_points: null
});

export const summary2027Staff = {
	...summary2027,
	results: [
		result(300, 1, 20, 3), result(301, 2, 20, 0), result(302, 3, 20, 0), result(303, 4, 20, 0),
		result(304, 1, 21, 14), result(305, 2, 21, null), result(306, 3, 21, 9), result(307, 4, 21, null)
	],
	rounds: [{ id: 40, discipline: 20, order: 0, is_over: false }],
	games: [
		{ id: 400, discipline: 20, round: 40, team1: 1, team2: 2, referees: 3, is_played: true, score1: 12, score2: 8 },
		{ id: 401, discipline: 20, round: 40, team1: 3, team2: 4, referees: 1, is_played: false, score1: 0, score2: 0 }
	]
};
