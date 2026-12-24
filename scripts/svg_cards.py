from html import escape
from pathlib import Path


def save(path, content):

    Path(path).parent.mkdir(
        parents=True,
        exist_ok=True
    )

    Path(path).write_text(
        content,
        encoding="utf-8"
    )


def generate_stats(data, output):

    profile = data["profile"]

    stats = [
        ("PUBLIC REPOS", profile.get("public_repos", 0)),
        ("TOTAL STARS", data["total_stars"]),
        ("FOLLOWERS", profile.get("followers", 0)),
        ("FOLLOWING", profile.get("following", 0))
    ]

    cards = []

    for index, (label, value) in enumerate(stats):

        x = 15 + index * 287

        cards.append(f"""
        <g transform="translate({x},15)">
            <rect width="270" height="100"
                  rx="12"
                  fill="#141421"
                  stroke="#34304a"/>

            <text x="18" y="32"
                  fill="#aaa5c2"
                  font-family="monospace"
                  font-size="11">
                {label}
            </text>

            <text x="18" y="76"
                  fill="#f3f0ff"
                  font-family="Arial"
                  font-size="30"
                  font-weight="bold">
                {value}
            </text>
        </g>
        """)

    svg = f"""
    <svg xmlns="http://www.w3.org/2000/svg"
         width="1160" height="130"
         viewBox="0 0 1160 130">

        <rect width="1160" height="130"
              rx="16" fill="#0b0b12"/>

        {''.join(cards)}

    </svg>
    """

    save(output, svg)


def generate_projects(repositories, output, limit=4):

    selected = repositories[:limit]

    cards = []

    if not selected:

        cards.append("""
        <g transform="translate(0,10)">
            <rect width="1100" height="100"
                  rx="12"
                  fill="#141421"
                  stroke="#34304a"/>

            <text x="25" y="42"
                  fill="#65e6a5"
                  font-family="monospace"
                  font-size="14">
                [ NO PROJECTS SELECTED ]
            </text>

            <text x="25" y="72"
                  fill="#aaa5c2"
                  font-family="Arial"
                  font-size="14">
                Your experiments will appear here.
            </text>
        </g>
        """)

    for index, repo in enumerate(selected):

        y = 10 + index * 120

        name = escape(repo.get("name", "Project"))
        description = escape(
            repo.get("description") or "A coding experiment."
        )

        language = escape(
            repo.get("language") or "Mixed"
        )

        stars = repo.get("stargazers_count", 0)

        cards.append(f"""
        <g transform="translate(0,{y})">

            <rect width="1100" height="105"
                  rx="12"
                  fill="#141421"
                  stroke="#34304a"/>

            <rect width="5" height="105"
                  rx="2" fill="#a78bfa"/>

            <text x="25" y="35"
                  fill="#f3f0ff"
                  font-family="Arial"
                  font-size="19"
                  font-weight="bold">
                {name}
            </text>

            <text x="25" y="62"
                  fill="#aaa5c2"
                  font-family="Arial"
                  font-size="13">
                {description[:115]}
            </text>

            <text x="25" y="87"
                  fill="#65e6a5"
                  font-family="monospace"
                  font-size="12">
                {language} · ★ {stars}
            </text>

            <a href="{escape(repo.get('html_url', '#'), quote=True)}">
                <text x="1060" y="87"
                      fill="#a78bfa"
                      text-anchor="end"
                      font-family="monospace"
                      font-size="12">
                    OPEN REPOSITORY ↗
                </text>
            </a>

        </g>
        """)

    height = max(125, len(selected) * 120 + 20)

    svg = f"""
    <svg xmlns="http://www.w3.org/2000/svg"
         width="1100"
         height="{height}"
         viewBox="0 0 1100 {height}">

        <rect width="1100"
              height="{height}"
              rx="16"
              fill="#0b0b12"/>

        {''.join(cards)}

    </svg>
    """

    save(output, svg)