from html import escape
from pathlib import Path


def save(path, content):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def esc(value):
    return escape(str(value if value is not None else ""), quote=True)


def generate_stats(data, theme, output):
    profile = data["profile"]
    bg = theme["background"]
    panel = theme["panel"]
    text = theme["text"]
    muted = theme["muted"]
    purple = theme["purple"]
    green = theme["green"]
    line = theme["line"]

    metrics = [
        ("PUBLIC REPOS", profile.get("public_repos", 0), purple),
        ("TOTAL STARS", data["total_stars"], green),
        ("FOLLOWERS", profile.get("followers", 0), "#60a5fa"),
        ("FOLLOWING", profile.get("following", 0), "#f0abfc"),
    ]
    cards = []
    for index, (label, value, accent) in enumerate(metrics):
        x = 12 + index * 282
        cards.append(f"""
        <g transform="translate({x},12)">
          <rect width="266" height="104" rx="13" fill="{panel}" stroke="{line}"/>
          <rect x="0" y="0" width="4" height="104" rx="2" fill="{accent}"/>
          <text x="20" y="34" fill="{muted}" font-family="monospace" font-size="11" letter-spacing="1.2">{esc(label)}</text>
          <text x="20" y="79" fill="{text}" font-family="Arial,sans-serif" font-size="32" font-weight="700">{esc(value)}</text>
        </g>""")

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="1140" height="128" viewBox="0 0 1140 128">
      <rect width="1140" height="128" rx="18" fill="{bg}"/>
      {''.join(cards)}
    </svg>'''
    save(output, svg)


def generate_projects(repositories, theme, output):
    bg, panel = theme["background"], theme["panel"]
    text, muted = theme["text"], theme["muted"]
    purple, green, line = theme["purple"], theme["green"], theme["line"]
    cards = []

    if not repositories:
        cards.append(f'''<g transform="translate(12,12)">
          <rect width="1096" height="104" rx="14" fill="{panel}" stroke="{line}"/>
          <text x="24" y="43" fill="{green}" font-family="monospace" font-size="13">[ BUILD LOG IS WAITING ]</text>
          <text x="24" y="72" fill="{muted}" font-family="Arial,sans-serif" font-size="13">Public projects will appear here as you publish your experiments.</text>
        </g>''')

    for index, repo in enumerate(repositories):
        y = 12 + index * 116
        name = esc(repo.get("name", "Untitled project"))
        description = esc(repo.get("description") or "A small experiment in progress.")[:150]
        language = esc(repo.get("language") or "Mixed")
        stars = repo.get("stargazers_count", 0)
        url = esc(repo.get("html_url", "https://github.com"))
        cards.append(f'''<g transform="translate(12,{y})">
          <rect width="1096" height="102" rx="14" fill="{panel}" stroke="{line}"/>
          <rect width="4" height="102" rx="2" fill="{purple}"/>
          <text x="24" y="31" fill="{text}" font-family="Arial,sans-serif" font-size="17" font-weight="700">{name}</text>
          <text x="24" y="55" fill="{muted}" font-family="Arial,sans-serif" font-size="12">{description}</text>
          <text x="24" y="81" fill="{green}" font-family="monospace" font-size="11">{language}  ·  ★ {stars}</text>
          <a href="{url}"><text x="1068" y="80" text-anchor="end" fill="{purple}" font-family="monospace" font-size="11">OPEN PROJECT ↗</text></a>
        </g>''')

    height = max(128, 24 + len(cards) * 116)
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="{height}" viewBox="0 0 1120 {height}">
      <rect width="1120" height="{height}" rx="18" fill="{bg}"/>
      {''.join(cards)}
    </svg>'''
    save(output, svg)
