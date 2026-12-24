import json
import os
from pathlib import Path

from github_data import collect_data
from svg_cards import generate_projects, generate_stats

ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / "config" / "profile.json"
README = ROOT / "README.md"


def load_config():
    with CONFIG.open(encoding="utf-8") as file:
        return json.load(file)


def replace_section(text, start, end, content):
    if start not in text or end not in text:
        raise ValueError(f"README marker missing: {start}")
    before, remainder = text.split(start, 1)
    _, after = remainder.split(end, 1)
    return before + start + "\n" + content.strip() + "\n" + end + after


def update_readme(config):
    text = README.read_text(encoding="utf-8")

    skills = config.get("skills", [])
    skill_html = "\n".join(
        f'<img src="https://img.shields.io/badge/{item["name"].replace(" ", "%20")}-{item["level"].replace(" ", "%20")}-{item.get("color", "#a78bfa").lstrip("#")}?style=for-the-badge&labelColor=111827">'
        for item in skills
    ) or "_Skills will be added as I learn._"
    text = replace_section(text, "<!-- DEVOS:SKILLS:START -->", "<!-- DEVOS:SKILLS:END -->", skill_html)

    learning = "\n".join(f"- [ ] {item}" for item in config.get("currently_learning", []))
    text = replace_section(text, "<!-- DEVOS:LEARNING:START -->", "<!-- DEVOS:LEARNING:END -->", learning or "_More quests coming soon._")

    goals = "\n".join(f"- {item}" for item in config.get("goals", []))
    text = replace_section(text, "<!-- DEVOS:GOALS:START -->", "<!-- DEVOS:GOALS:END -->", goals or "_Still figuring out the next steps._")

    README.write_text(text, encoding="utf-8")


def main():
    config = load_config()
    data = collect_data(
        config["github"]["username"],
        config["github"]["profile_repository"],
        config.get("projects", {}),
        os.getenv("GITHUB_TOKEN"),
    )

    generated = ROOT / "generated"
    generate_stats(data, config["theme"], generated / "stats.svg")
    generate_projects(data["repositories"], config["theme"], generated / "projects.svg")
    update_readme(config)
    print(f"DEVOS refreshed: {len(data['repositories'])} project(s), {len(data['public_repositories'])} public repos.")


if __name__ == "__main__":
    main()
