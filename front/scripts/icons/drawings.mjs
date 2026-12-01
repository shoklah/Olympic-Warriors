// One line drawing per discipline icon, on the 64-unit grid, keyed by the file stem of
// src/lib/img/icons (iconSlug of the discipline name). Strokes only: generate.mjs sets the
// stroke colours and widths, so a drawing never carries its own.
export default {
	basketball:
		'<circle cx="32" cy="18" r="14"/><path d="M32 4v28M18 18h28M23 7.5c5 6 5 15 0 21M41 7.5c-5 6-5 15 0 21"/>' +
		'<ellipse cx="32" cy="39" rx="17" ry="3.5"/><path d="M17 41l5 18M32 42.5v16.5M47 41l-5 18M22 59h20"/>',
	blindfoldedobstaclecourse:
		'<path d="M7 21q25-6 50 0v8q-25-6-50 0z"/><path d="M57 25l5 10M57 25l-3 11"/>' +
		'<path d="M18 58V44M46 58V44M14 44h36M4 58h56"/>',
	blindtest:
		'<ellipse cx="18" cy="47" rx="8" ry="6" transform="rotate(-20 18 47)"/><path d="M25 45V11c6 4 13 6 13 15"/>' +
		'<path d="M41 33c0-6 11-7 11 0 0 5-6 5-6 10"/><path d="M46 51v.1"/>',
	burgerquizz:
		'<path d="M10 28q0-17 22-17t22 17z"/><path d="M25 19l1.5 1.2M35 17l1.5 1.2M42 22l1.5 1.2"/>' +
		'<path d="M10 35q4-3 8 0t8 0 8 0 8 0 8 0 4-1"/><rect x="10" y="40" width="44" height="7" rx="3.5"/>' +
		'<path d="M10 52h44v1q0 5-5 5H15q-5 0-5-5z"/>',
	crossfit:
		'<path d="M2 17h60"/><rect x="3.5" y="9" width="5" height="16" rx="1.8"/>' +
		'<rect x="55.5" y="9" width="5" height="16" rx="1.8"/><circle cx="32" cy="24.5" r="4.5"/>' +
		'<path d="M26 31L18 24L20 17M38 31L46 24L44 17M26 31h12M32 30v14M32 44l-8 7 1 8M32 44l8 7-1 8"/>',
	dance:
		'<path d="M32 4v12"/><circle cx="32" cy="37" r="21"/><ellipse cx="32" cy="37" rx="9" ry="21"/>' +
		'<path d="M11 37h42M14 27q18 3 36 0M14 47q18-3 36 0"/><path d="M10 7v10M5 12h10M55 54v8M51 58h8"/>',
	darts:
		'<circle cx="29" cy="35" r="25"/><circle cx="29" cy="35" r="14"/><circle cx="29" cy="35" r="4"/>' +
		'<path d="M29 35L53 11"/><path d="M53 11l1-7M53 11l7-1M49 15l1-6M49 15l6-1"/>',
	default: '<path d="M32 5l7.4 18.4 19.6 1.4-15 12.7 4.7 19.4L32 46.3 15.3 56.9 20 37.5 5 24.8l19.6-1.4z"/>',
	discthrow:
		'<path d="M6 53v.1M12.6 37.3v.1M19.4 26.3v.1M26.6 19.9v.1M34.2 18.1v.1"/>' +
		'<ellipse cx="49" cy="26" rx="11" ry="4.5" transform="rotate(25 49 26)"/>' +
		'<ellipse cx="49" cy="26" rx="3.5" ry="1.4" transform="rotate(25 49 26)"/><path d="M5 59h54"/>',
	dodgeball:
		'<circle cx="16" cy="13" r="5.5"/><path d="M3 9h4M2 15h4"/><circle cx="37" cy="15" r="4.5"/>' +
		'<path d="M35 21l-3 15M32 36l6 6-1 13M32 36l-9 2-5 9M33 23l-7-3-3-6M37 23l9 6 2 9"/>',
	fair:
		'<circle cx="32" cy="27" r="19"/><path d="M13 27h38M32 8v38M18.6 13.6l26.8 26.8M18.6 40.4l26.8-26.8"/>' +
		'<circle cx="32" cy="27" r="3"/><path d="M32 27L20 60M32 27l12 33M15 60h34"/>' +
		'<rect x="49" y="25" width="5" height="4" rx="1"/><rect x="10" y="25" width="5" height="4" rx="1"/>' +
		'<rect x="29.5" y="4" width="5" height="4" rx="1"/><rect x="42.9" y="11.6" width="5" height="4" rx="1"/>' +
		'<rect x="16.1" y="11.6" width="5" height="4" rx="1"/>',
	football:
		'<circle cx="32" cy="32" r="24"/>' +
		'<path d="M32 23L40.6 29.2L37.3 39.3L26.7 39.3L23.4 29.2zM32 23L32 15.6M23 9.7L32 15.6L41 9.7M40.6 29.2L47.6 26.9M50.4 16.6L47.6 26.9L55.9 33.7M37.3 39.3L41.7 45.3M52.4 44.7L41.7 45.3L37.8 55.3M26.7 39.3L22.3 45.3M26.2 55.3L22.3 45.3L11.6 44.7M23.4 29.2L16.4 26.9M8.1 33.7L16.4 26.9L13.6 16.6"/>',
	frisbee:
		'<path d="M32 10v49M19 59h26M17 13h30"/><path d="M19 13q3 13 13 17M45 13q-3 13-13 17M26 13q1 13 6 17M38 13q-1 13-6 17"/>' +
		'<path d="M16 34h32l-3 10H19z"/>',
	generalculturequizz:
		'<circle cx="32" cy="24" r="15"/><path d="M25.5 38.5v8M38.5 38.5v8M25 47h14M26 52h12M29 57h6"/>' +
		'<path d="M32 6V2M48.6 12.4l3.5-3.5M15.4 12.4l-3.5-3.5M51.5 24H57M12.5 24H7"/>' +
		'<path d="M27.5 20c0-4.5 9-4.5 9 0 0 3.5-4.5 3.5-4.5 7"/><path d="M32 31.5v.1"/>',
	geographyquizz:
		'<circle cx="28" cy="34" r="20"/><ellipse cx="28" cy="34" rx="9" ry="20"/>' +
		'<path d="M8 34h40M10.5 25.5q17.5 5 35 0M10.5 42.5q17.5-5 35 0"/>' +
		'<path d="M44 10c0-5 11-5 11 0 0 4-5.5 4.2-5.5 8.5"/><path d="M49.5 24.5v.1"/>',
	geoguessr:
		'<path d="M32 50S16 34 16 22.5a16 16 0 0 1 32 0C48 34 32 50 32 50z"/><circle cx="32" cy="22.5" r="5.5"/>' +
		'<ellipse cx="32" cy="57" rx="16" ry="3.8"/>',
	handball:
		'<circle cx="26" cy="14" r="4.5"/>' +
		'<path d="M25 19l-3 16M25 22l-10-1-4-8M25 22l9 3M22 35l9 3-2 9M22 35l-6 9-6 1"/><circle cx="9" cy="8" r="4.5"/>' +
		'<path d="M44 30v5M60 30v5M44 38v5M60 38v5M44 46v5M60 46v5M44 54v5M60 54v5M44 30h5M52 30h5"/>',
	hideandseek:
		'<path d="M15 34a9 9 0 0 1-1-17 11 11 0 0 1 20-4 9 9 0 0 1 4 17 8 8 0 0 1-9 5H22a8 8 0 0 1-7-1z"/>' +
		'<path d="M23 35v24M28 35v24M16 59h18"/>' +
		'<circle cx="50" cy="31" r="3.5"/><path d="M50 35v11M50 46l-4 12M50 46l4 12M50 38l-6 4M50 38l5 4"/>',
	jumpingrope:
		'<path d="M13 40C6 16 18 4 32 4s26 12 19 36M13 40l-2 6M51 40l2 6"/><circle cx="32" cy="17" r="4.5"/>' +
		'<path d="M32 22v16M32 26l-19 14M32 26l19 14M32 38l-3 14M32 38l3 14M20 60h24"/>',
	obstaclecourse:
		'<path d="M30 61V30h28v31M30 41h28M30 51h28M44 30v11M37 41v10M51 41v10M44 51v10"/>' +
		'<circle cx="34" cy="17" r="4.5"/><path d="M30 30l4-8M38 30l-2-8M35 22l-11 6-6 9M24 28l-8-7-9 2"/>',
	orienteering:
		'<circle cx="18.5" cy="31.5" r="3"/><path d="M3 54.1l8.6 1.7 1.3-2.6M21.9 61v-6.9l-6.8-5.2 1.7-10.3' +
		'M8.2 45.5v-5.2l8.6-1.7 5.1 5.2 5.2 1.7"/><circle cx="45" cy="23" r="15"/>' +
		'<path d="M45 8v3M45 35v3M30 23h3M57 23h3"/><path d="M45 13l4 10-4 10-4-10z" transform="rotate(40 45 23)"/>',
	petanque:
		'<circle cx="22" cy="40" r="13"/><path d="M10 36c8 5 16 5 24 0"/><circle cx="46" cy="44" r="10"/>' +
		'<path d="M37 41c6 4 12 4 18 0"/><circle cx="44" cy="17" r="3.5"/>',
	// A runner holding the baton forward, speed lines behind.
	relay:
		'<circle cx="30" cy="10" r="4.5"/>' +
		'<path d="M29 16l-5 17M24 33l9 9-2 14M24 33l-8 10-9-2M28 19l-9 5-3 8M28 19l9 4 7-5"/><path d="M41 21.5l10-8"/>' +
		'<path d="M3 22h8M5 30h8M3 38h8"/>',
	rugby:
		'<g transform="rotate(-35 32 32)"><ellipse cx="32" cy="32" rx="25" ry="14"/><path d="M21 32h22M26 28.5v7M32 28.5v7M38 28.5v7"/></g>',
	// Three seam pairs turning around the ball, each pair two parallel curves.
	volleyball:
		'<circle cx="32" cy="32" r="24"/>' +
		[0, 120, 240]
			.map((a) => `<path transform="rotate(${a} 32 32)" d="M32 32c8-3 16-2 23 5M29.3 39.7c9-4.7 18-2.7 22.7 5.3"/>`)
			.join('')
};
