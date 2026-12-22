#!/usr/bin/env python3
from html.parser import HTMLParser
from pathlib import Path
import re
import sys


ROOT = Path(__file__).resolve().parents[1]
EXTERNAL_PREFIXES = ("http://", "https://", "//", "mailto:", "tel:", "data:")


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = []
        self.refs = []
        self.images = []
        self.blank_links = []
        self.lang = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "html":
            self.lang = attrs.get("lang")
        if "id" in attrs:
            self.ids.append(attrs["id"])
        if tag in ("a", "link", "script", "img"):
            for attr in ("href", "src"):
                if attrs.get(attr):
                    self.refs.append((tag, attr, attrs[attr]))
        if tag == "img":
            self.images.append(attrs)
        if tag == "a" and attrs.get("target") == "_blank":
            rel = set((attrs.get("rel") or "").lower().split())
            if "noopener" not in rel:
                self.blank_links.append(attrs.get("href", "(sans href)"))


def is_external(ref):
    return ref.startswith(EXTERNAL_PREFIXES) or ref.startswith("#")


def resolve_ref(page, ref):
    ref = ref.split("#", 1)[0].split("?", 1)[0]
    if not ref:
        return page
    # La page 404 utilise des chemins absolus GitHub Pages
    prefix = "/ngoran-junior-portfolio/"
    if ref.startswith(prefix):
        return (ROOT / ref[len(prefix):]).resolve()
    return (page.parent / ref).resolve()


def check_srcset(page, value):
    errors = []
    for candidate in value.split(","):
        candidate = candidate.strip()
        if not candidate:
            continue
        ref = candidate.split()[0]
        if is_external(ref):
            continue
        target = resolve_ref(page, ref)
        if not target.is_file():
            errors.append(ref)
    return errors


def main():
    errors = []
    html_files = sorted(ROOT.rglob("*.html"))
    if not html_files:
        return ["Aucun fichier HTML trouve."]

    for page in html_files:
        try:
            text = page.read_text(encoding="utf-8")
        except UnicodeDecodeError as exc:
            errors.append(f"{page.relative_to(ROOT)}: encodage UTF-8 invalide ({exc})")
            continue

        parser = PageParser()
        try:
            parser.feed(text)
        except Exception as exc:
            errors.append(f"{page.relative_to(ROOT)}: HTML parser error: {exc}")
            continue

        rel = page.relative_to(ROOT).as_posix()
        if not parser.lang:
            errors.append(f"{rel}: attribut lang manquant sur html")

        duplicates = sorted({value for value in parser.ids if parser.ids.count(value) > 1})
        if duplicates:
            errors.append(f"{rel}: identifiants dupliques: {', '.join(duplicates)}")

        for image in parser.images:
            if "alt" not in image:
                errors.append(f"{rel}: image sans attribut alt ({image.get('src', '(sans src)')})")

        for href in parser.blank_links:
            errors.append(f"{rel}: lien target=_blank sans rel=noopener ({href})")

        for tag, attr, ref in parser.refs:
            if is_external(ref):
                continue
            target = resolve_ref(page, ref)
            if not target.is_file():
                errors.append(f"{rel}: référence locale inexistante ({tag} {attr}={ref})")

        for match in re.finditer(r"\bsrcset\s*=\s*[\"']([^\"']*)[\"']", text, re.I):
            for ref in check_srcset(page, match.group(1)):
                errors.append(f"{rel}: srcset référence inexistante ({ref})")

    required = [
        ROOT / "index.html",
        ROOT / "404.html",
        ROOT / "assets" / "images" / "logo-nj.svg",
        ROOT / "projets" / "washmatic.html",
        ROOT / "projets" / "ya-satscope.html",
    ]
    for path in required:
        if not path.is_file():
            errors.append(f"ressource requise manquante: {path.relative_to(ROOT).as_posix()}")

    return errors


if __name__ == "__main__":
    found = main()
    if found:
        print("ECHEC - anomalies détectées:")
        for error in found:
            print(f"- {error}")
        sys.exit(1)
    print("OK - pages, références locales, images et attributs de sécurité vérifiés.")
