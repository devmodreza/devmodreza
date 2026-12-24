import json
import urllib.error
import urllib.parse
import urllib.request

API = "https://api.github.com"


def get_json(url, token=None):
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "DEVOS-Profile",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"

    request = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            return json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as error:
        detail = error.read().decode("utf-8", errors="replace")[:300]
        raise RuntimeError(f"GitHub API returned {error.code}: {detail}") from error
    except urllib.error.URLError as error:
        raise RuntimeError(f"Could not reach GitHub API: {error.reason}") from error


def get_all_repositories(username, token=None):
    repos = []
    page = 1
    while True:
        url = (
            f"{API}/users/{urllib.parse.quote(username)}/repos"
            f"?per_page=100&page={page}&sort=updated"
        )
        batch = get_json(url, token)
        repos.extend(batch)
        if len(batch) < 100:
            break
        page += 1
    return repos


def collect_data(username, profile_repository, project_config, token=None):
    profile = get_json(f"{API}/users/{urllib.parse.quote(username)}", token)
    all_repos = get_all_repositories(username, token)

    public_repos = [repo for repo in all_repos if not repo.get("private")]
    excluded = {name.lower() for name in project_config.get("exclude_repositories", [])}
    excluded.add(profile_repository.lower())

    eligible = []
    for repo in public_repos:
        full_name = repo.get("full_name", "").lower()
        if full_name in excluded:
            continue
        if not project_config.get("include_forks", False) and repo.get("fork"):
            continue
        if not project_config.get("include_archived", False) and repo.get("archived"):
            continue
        eligible.append(repo)

    manual = [name.lower() for name in project_config.get("manual_repositories", [])]
    if manual:
        by_name = {repo.get("full_name", "").lower(): repo for repo in eligible}
        projects = [by_name[name] for name in manual if name in by_name]
    elif project_config.get("auto_discover", True):
        projects = sorted(
            eligible,
            key=lambda repo: (repo.get("pushed_at") or repo.get("updated_at") or ""),
            reverse=True,
        )
    else:
        projects = []

    languages = {}
    for repo in public_repos:
        language = repo.get("language")
        if language:
            languages[language] = languages.get(language, 0) + 1

    return {
        "profile": profile,
        "public_repositories": public_repos,
        "repositories": projects[: max(0, int(project_config.get("max_items", 4)))],
        "total_stars": sum(repo.get("stargazers_count", 0) for repo in public_repos),
        "language_counts": languages,
    }
