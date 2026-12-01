/** Cookie holding `off` when the visitor turned the site's animations off on this device. */
export const MOTION_COOKIE = 'motion';

/** `off` for a stored `off`, `on` for anything else (a missing cookie included). */
export const motionFrom = (value) => (value === 'off' ? 'off' : 'on');
