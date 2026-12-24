export const ORG = 'bullshittery';
export const ORG_URL = `https://github.com/${ORG}`;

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
}

/**
 * Lists the org's public repositories, most recently pushed first.
 *
 * Runs at build time. Any failure throws, which fails the build and leaves the
 * last good deployment online instead of publishing an empty page.
 */
export async function getRepos(): Promise<Repo[]> {
	const api = process.env.GITHUB_API_URL ?? 'https://api.github.com';
	const token = process.env.GITHUB_TOKEN;
	const repos: Repo[] = [];

	for (let page = 1; ; page++) {
		// The /users endpoint also covers orgs, and only ever returns public repos.
		const res = await fetch(`${api}/users/${ORG}/repos?per_page=100&page=${page}`, {
			headers: {
				Accept: 'application/vnd.github+json',
				'X-GitHub-Api-Version': '2022-11-28',
				...(token && { Authorization: `Bearer ${token}` }),
			},
		});
		if (!res.ok) {
			throw new Error(`Could not list ${ORG} repositories: GitHub returned ${res.status}`);
		}
		const batch: Repo[] = await res.json();
		repos.push(...batch);
		if (batch.length < 100) break;
	}

	return repos.sort((a, b) => Date.parse(b.pushed_at) - Date.parse(a.pushed_at));
}
