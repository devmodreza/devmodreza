import json
import urllib.request
import urllib.parse
import urllib.error


API = "https://api.github.com"


def get_json(url, token=None):
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "DEVOS-Automation"
    }

    if token:
        headers["Authorization"] = f"Bearer {token}"

    request = urllib.request.Request(url, headers=headers)

    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            return json.loads(response.read().decode("utf-8"))

    except urllib.error.HTTPError as error:
        raise RuntimeError(
            f"GitHub API error: HTTP {error.code}"
        ) from error


def collect_data(username, profile_repository, token=None):

    encoded = urllib.parse.quote(username)

    profile = get_json(
        f"{API}/users/{encoded}",
        token
    )

    repositories = get_json(
        f"{API}/users/{encoded}/repos?per_page=100&sort=updated",
        token
    )

    public_repositories = [
        repo for repo in repositories
        if not repo.get("private")
    ]

    total_stars = sum(
        repo.get("stargazers_count", 0)
        for repo in public_repositories
    )

    excluded = {
        profile_repository.lower()
    }

    projects = []

    for repo in public_repositories:

        full_name = repo["full_name"].lower()

        if full_name in excluded:
            continue

        if repo.get("fork"):
            continue

        if repo.get("archived"):
            continue

        projects.append(repo)

    projects.sort(
        key=lambda repo: repo.get("pushed_at") or "",
        reverse=True
    )

    language_counts = {}

    for repo in public_repositories:

        language = repo.get("language")

        if language:
            language_counts[language] = (
                language_counts.get(language, 0) + 1
            )

    return {
        "profile": profile,
        "repositories": projects,
        "total_stars": total_stars,
        "language_counts": language_counts
    }