import json
import os
from pathlib import Path

from github_data import collect_data
from svg_cards import generate_stats, generate_projects


ROOT = Path(__file__).resolve().parents[1]

CONFIG = ROOT / "config" / "profile.json"
README = ROOT / "README.md"

START = "<!-- DEVOS:GENERATED:START -->"
END = "<!-- DEVOS:GENERATED:END -->"


def load_config():

    with open(CONFIG, encoding="utf-8") as file:
        return json.load(file)


def replace_section(text, start, end, content):

    if start not in text or end not in text:
        raise ValueError(f"Missing README markers: {start}")

    before, remaining = text.split(start, 1)
    _, after = remaining.split(end, 1)

    return (
        before
        + start
        + "\n"
        + content
        + "\n"
        + end
        + after
    )


def update_readme(data, config):

    text = README.read_text(encoding="utf-8")

    profile = data["profile"]
    username = config["github"]["username"]

    stats = """
<p align="center">
    <img src="generated/stats.svg"
         alt="GitHub statistics"
         width="100%">
</p>
"""

    projects = """
### `05 / EXPERIMENTS`

<p align="center">
    <img src="generated/projects.svg"
         alt="Public projects"
         width="100%">
</p>
"""

    content = (
        stats
        + "\n"
        + projects
        + "\n"
        + f'<p align="center"><sub>Data source: '
        + f'<a href="https://github.com/{username}">'
        + f'GitHub</a> · Automatically refreshed</sub></p>'
    )

    text = replace_section(
        text,
        START,
        END,
        content
    )

    learning = "\n".join(
        f"- [ ] {item}"
        for item in config.get("currently_learning", [])
    )

    text = replace_section(
        text,
        "<!-- DEVOS:LEARNING:START -->",
        "<!-- DEVOS:LEARNING:END -->",
        learning
    )

    README.write_text(text, encoding="utf-8")


def main():

    config = load_config()

    username = config["github"]["username"]

    repository = config["github"]["profile_repository"]

    token = os.getenv("GITHUB_TOKEN")

    data = collect_data(
        username,
        repository,
        token
    )

    generated = ROOT / "generated"
    generated.mkdir(exist_ok=True)

    generate_stats(
        data,
        generated / "stats.svg"
    )

    generate_projects(
        data["repositories"],
        generated / "projects.svg",
        config["projects"]["max_items"]
    )

    update_readme(data, config)

    print("DEVOS updated successfully!")


if __name__ == "__main__":
    main()