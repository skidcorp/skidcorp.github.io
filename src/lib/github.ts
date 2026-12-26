export const ORG = 'skidcorp';
export const ORG_URL = `https://github.com/${ORG}`;
/** The repo shown large at the top of the home page. */
export const FEATURED = 'ChuUtils';

export interface Repo {
	id: number;
	name: string;
	html_url: string;
	description: string | null;
	homepage: string | null;
	language: string | null;
	stargazers_count: number;
	fork: boolean;
	archived: boolean;
	pushed_at: string;
	license: { name: string; spdx_id: string | null } | null;
}

const API = process.env.GITHUB_API_URL ?? 'https://api.github.com';

function request(path: string, accept = 'application/vnd.github+json'): Promise<Response> {
	const token = process.env.GITHUB_TOKEN;
	return fetch(`${API}${path}`, {
		headers: {
			Accept: accept,
			'X-GitHub-Api-Version': '2022-11-28',
			...(token && { Authorization: `Bearer ${token}` }),
		},
	});
}

/**
 * Lists the org's public repositories, most recently pushed first.
 *
 * Runs at build time. Any failure throws, which fails the build and leaves the
 * last good deployment online instead of publishing an empty page.
 */
export async function getRepos(): Promise<Repo[]> {
	const repos: Repo[] = [];

	for (let page = 1; ; page++) {
		// The /users endpoint also covers orgs, and only ever returns public repos.
		const res = await request(`/users/${ORG}/repos?per_page=100&page=${page}`);
		if (!res.ok) {
			throw new Error(`Could not list ${ORG} repositories: GitHub returned ${res.status}`);
		}
		const batch: Repo[] = await res.json();
		repos.push(...batch);
		if (batch.length < 100) break;
	}

	return repos.sort((a, b) => Date.parse(b.pushed_at) - Date.parse(a.pushed_at));
}

/** Path of a repo's page on this site. */
export function projectPath(repo: Repo): string {
	return `/projects/${projectSlug(repo)}/`;
}

/** GitHub Pages does not publish a `.github` folder, so leading dots are dropped. */
export function projectSlug(repo: Repo): string {
	return repo.name.replace(/^\.+/, '');
}

/** The repo's own website, skipping empty or non-web values and links back to this site. */
export function projectWebsite(repo: Repo, site?: URL): string | null {
	const { homepage } = repo;
	return homepage && /^https?:\/\//.test(homepage) && new URL(homepage).href !== site?.href ? homepage : null;
}

export function formatDate(date: string): string {
	return new Date(date).toLocaleDateString('en-GB', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
		timeZone: 'UTC',
	});
}

/** Fetches a repo's README as HTML sanitized by GitHub, or null if it has none. */
export async function getReadme(repo: Repo): Promise<string | null> {
	const res = await request(`/repos/${ORG}/${repo.name}/readme`, 'application/vnd.github.html');
	if (res.status === 404) return null;
	if (!res.ok) {
		throw new Error(`Could not get the ${repo.name} README: GitHub returned ${res.status}`);
	}
	return adaptReadme(await res.text(), repo);
}

/** Makes GitHub's README HTML work outside github.com and under this site's own page title. */
function adaptReadme(html: string, repo: Repo): string {
	const resolve = (url: string, base: string) =>
		/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(url) ? url : new URL(url.replace(/^\/+/, ''), base).href;

	return (
		html
			// Permalink icons become plain link targets, matching the README's own #links.
			.replace(/<a id="user-content-([^"]*)" class="anchor"[^>]*>.*?<\/a>/gs, '<span id="$1"></span>')
			.replace(/ (id|name)="user-content-/g, ' $1="')
			// The page already shows the repo name as its title.
			.replace(/<h1\b[^>]*>([^<]*)<\/h1>/, (h1, text: string) =>
				text.trim().toLowerCase() === repo.name.toLowerCase() ? '' : h1,
			)
			.replace(/<(\/?)h([1-5])\b/g, (_, slash: string, level: string) => `<${slash}h${Number(level) + 1}`)
			.replace(/ href="([^"]*)"/g, (_, url: string) => ` href="${resolve(url, `${repo.html_url}/blob/HEAD/`)}"`)
			.replace(
				/ src="([^"]*)"/g,
				(_, url: string) => ` src="${resolve(url, `https://raw.githubusercontent.com/${ORG}/${repo.name}/HEAD/`)}"`,
			)
	);
}
