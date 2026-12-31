export interface GitHubStats {
  /** Total de repositórios públicos informado pelo perfil. */
  publicRepos: number;
  /** Quantos repositórios entraram no cálculo de estrelas e linguagens. */
  sampledRepos: number;
  totalStars: number;
  /** Percentual de repositórios por linguagem principal (não por bytes de código). */
  topLanguages: { name: string; percentage: number; color: string }[];
  followers: number;
}

/** Limite da amostra: uma página da API, ordenada por atualização recente. */
export const GITHUB_REPO_SAMPLE = 100;

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178C6",
  JavaScript: "#F7DF1E",
  HTML: "#E34F26",
  CSS: "#1572B6",
  "C#": "#239120",
  Python: "#3776AB",
  SCSS: "#C6538C",
  Shell: "#89E051",
  Dockerfile: "#384D54",
};

const GH_TIMEOUT = 8_000;

export async function fetchGitHubStats(): Promise<GitHubStats | null> {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), GH_TIMEOUT);
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "renato-portfolio",
    ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
  };
  try {
    const [userRes, reposRes] = await Promise.all([
      fetch("https://api.github.com/users/renatojuniordw", {
        headers,
        signal: ac.signal,
        next: { revalidate: 3600 },
      }),
      fetch(`https://api.github.com/users/renatojuniordw/repos?per_page=${GITHUB_REPO_SAMPLE}&sort=updated`, {
        headers,
        signal: ac.signal,
        next: { revalidate: 3600 },
      }),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      console.warn(`[GitHub API] HTTP ${userRes.status} / ${reposRes.status}`);
      return null;
    }

    const user = await userRes.json();
    const repos = await reposRes.json();
    if (!Array.isArray(repos) || typeof user?.public_repos !== "number") return null;

    const totalStars = repos.reduce(
      (sum: number, repo: { stargazers_count?: unknown }) =>
        sum + (typeof repo?.stargazers_count === "number" ? repo.stargazers_count : 0),
      0,
    );

    const langMap = new Map<string, number>();
    for (const repo of repos) {
      if (repo.language) {
        langMap.set(repo.language, (langMap.get(repo.language) || 0) + 1);
      }
    }

    const total = Array.from(langMap.values()).reduce((a, b) => a + b, 0);
    const topLanguages = Array.from(langMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({
        name,
        percentage: Math.round((count / total) * 100),
        color: LANGUAGE_COLORS[name] || "#666",
      }));

    return {
      publicRepos: user.public_repos,
      sampledRepos: repos.length,
      totalStars,
      topLanguages,
      followers: typeof user.followers === "number" ? user.followers : 0,
    };
  } catch (err) {
    if (process.env.NODE_ENV === "development") {
      console.error("[GitHub API]", err);
    }
    return null;
  } finally {
    clearTimeout(timer);
  }
}
