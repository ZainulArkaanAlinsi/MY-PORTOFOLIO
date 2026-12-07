export interface Project {
  id: number;
  name: string;
  description: string;
  language: string;
  stars: number;
  forks: number;
  htmlUrl: string;
  demoUrl?: string;
  topics: string[];
}

// The real account. Used as the default and as a rescue when a misconfigured
// GITHUB_USERNAME 404s — a wrong value in the environment used to silently
// downgrade the whole Work section to placeholder repos.
const DEFAULT_USERNAME = 'ZainulArkaanAlinsi';

export async function getGithubProjects(): Promise<Project[]> {
  const username = process.env.GITHUB_USERNAME || DEFAULT_USERNAME;
  const token = process.env.GITHUB_TOKEN;

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.v3+json',
  };

  if (token) {
    headers.Authorization = `token ${token}`;
  }

  const fetchRepos = async (user: string) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    try {
      return await fetch(`https://api.github.com/users/${user}/repos?sort=updated&per_page=30`, {
        headers,
        signal: controller.signal,
        next: { revalidate: 3600 },
      });
    } finally {
      clearTimeout(timeoutId);
    }
  };

  try {
    let res = await fetchRepos(username);

    if (res.status === 404 && username !== DEFAULT_USERNAME) {
      console.warn(
        `GITHUB_USERNAME="${username}" does not exist on GitHub — retrying with ${DEFAULT_USERNAME}.`
      );
      res = await fetchRepos(DEFAULT_USERNAME);
    }

    if (!res.ok) {
      throw new Error(`GitHub API returned status ${res.status}`);
    }

    const repos = await res.json();

    if (!Array.isArray(repos)) {
      throw new Error('GitHub API response is not an array');
    }

    const mapped = repos
      .filter((repo: { fork: boolean }) => !repo.fork)
      .map((repo: {
        id: number;
        name: string;
        description: string | null;
        language: string | null;
        stargazers_count: number;
        forks_count: number;
        html_url: string;
        homepage: string | null;
        topics: string[];
        fork: boolean;
      }) => ({
        id: repo.id,
        name: repo.name,
        description: repo.description || 'No description provided.',
        language: repo.language || 'TypeScript',
        stars: repo.stargazers_count || 0,
        forks: repo.forks_count || 0,
        htmlUrl: repo.html_url,
        demoUrl: repo.homepage || undefined,
        topics: repo.topics || [],
      }));

    return mapped.sort((a, b) => b.stars - a.stars);
  } catch (error) {
    // Never show invented repos: an empty list only hides the "more repos" count.
    console.warn('Error fetching GitHub projects:', error);
    return [];
  }
}
