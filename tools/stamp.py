"""Puts a version on the links to our own scripts and styles, e.g. app.js?v=1a2b3c4d.

Browsers keep these files for 10 minutes. The version changes with the file, so a visitor gets the new one at once.
Run this after changing anything in assets/js or assets/css (build_seo.py also runs it):
    python tools/stamp.py
"""
import hashlib
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LINK = re.compile(r'((?:src|href)="/?)(assets/(?:js|css)/[\w.-]+\.(?:js|css))(?:\?v=\w+)?"')


def stamp():
    versions = {}

    def version(name):
        if name not in versions:
            versions[name] = hashlib.sha256((ROOT / name).read_bytes().replace(b"\r\n", b"\n")).hexdigest()[:8]
        return versions[name]

    changed = 0
    for page in ROOT.rglob("*.html"):
        old = page.read_bytes().decode("utf-8")
        new = LINK.sub(lambda m: f'{m[1]}{m[2]}?v={version(m[2])}"', old)
        if new != old:
            page.write_bytes(new.encode("utf-8"))
            changed += 1
    print(f"{changed} pages updated:", ", ".join(f"{k.split('/')[-1]} {v}" for k, v in versions.items()))


if __name__ == "__main__":
    stamp()
