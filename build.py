"""Build the static Netlify site from the files at the repository root."""

import hashlib
from pathlib import Path
import shutil


ROOT = Path(__file__).resolve().parent
DESTINATION = ROOT / "dist"


def fingerprint(source):
    data = (ROOT / source).read_bytes()
    digest = hashlib.sha256(data).hexdigest()[:12]
    path = Path(source)
    target = Path("assets/v") / f"{path.stem}.{digest}{path.suffix}"
    (DESTINATION / target).write_bytes(data)
    return target.as_posix()


def build():
    if DESTINATION.exists():
        shutil.rmtree(DESTINATION)
    assets = ROOT / "assets"
    if assets.exists():
        shutil.copytree(assets, DESTINATION / "assets")
    (DESTINATION / "assets/v").mkdir(parents=True)
    sources = ["css/style.css", "js/site.js", "js/main.js"]
    urls = {source: fingerprint(source) for source in sources}
    stylesheet = (ROOT / "css/style.css").read_text(encoding="utf-8")

    for page in sorted(ROOT.glob("*.html")):
        html = page.read_text(encoding="utf-8")
        if page.name == "index.html":
            html = html.replace(
                '<link rel="stylesheet" href="css/style.css">',
                f"<style>\n{stylesheet}</style>",
            )

        for source, target in urls.items():
            html = html.replace(f'"{source}"', f'"/{target}"')
        (DESTINATION / page.name).write_text(html, encoding="utf-8")

    for filename in ("ads.txt", "robots.txt", "sitemap.xml", "manifest.json"):
        shutil.copyfile(ROOT / filename, DESTINATION / filename)


if __name__ == "__main__":
    build()
