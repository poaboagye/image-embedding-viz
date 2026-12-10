import * as d3 from 'd3';

// Colours that the code draws with come from CSS custom properties, so the plot follows the page's light or dark theme
// (html[data-theme], set by the script in index.html). styles/app.css defines them for each theme.

export function cssVar(name: string, fallback: string): string
{
	const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
	return value || fallback;
}

// The colour ramp for "Colour by": one hue (the site's orange), light to dark in the light theme and dark to light in
// the dark theme, so a larger value always stands out more from the background. Stops: --seq-1 (lowest) to --seq-5.
const rampFallback = ['#ee9972', '#d77343', '#b7531c', '#8e3c0b', '#642908'];

export function sequentialInterpolator(): (t: number) => string
{
	const stops = rampFallback.map((fallback, i) => cssVar(`--seq-${i + 1}`, fallback));
	return d3.piecewise(d3.interpolateLab, stops);
}

// Runs the callback whenever the theme changes (the theme toggle rewrites html[data-theme]).
export function onThemeChange(callback: () => void): void
{
	const observer = new MutationObserver(() => callback());
	observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}
