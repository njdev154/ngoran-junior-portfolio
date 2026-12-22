"""A lancer apres avoir modifie un bloc <script> dans une page HTML : python outils/maj-securite.py"""
import base64, glob, hashlib, re

for f in glob.glob("*.html") + glob.glob("pages/*.html") + glob.glob("projets/*.html"):
    s = open(f, encoding="utf-8", newline="").read()
    h = " ".join("'sha256-%s'" % base64.b64encode(hashlib.sha256(c.replace("\r\n", "\n").encode()).digest()).decode()
                 for c in re.findall(r"<script>(.*?)</script>", s, re.S))
    n = re.sub(r"script-src 'self'[^;]*;", lambda m: "script-src 'self' " + h + ";", s, count=1)
    if n != s:
        open(f, "w", encoding="utf-8", newline="").write(n)
        print("mis a jour :", f)
