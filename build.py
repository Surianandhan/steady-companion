#!/usr/bin/env python3
"""Build both versions of Steady from template.html + content.json + prompt/:
  dist/artifact.html  the Claude artifact (chat and storage through the artifact runtime)
  public/index.html   the website (chat through /api/chat; served by Vercel)
  lib/content.js      the data the chat server needs
"""
import base64, hashlib, json, pathlib, re, shutil, sys

here = pathlib.Path(__file__).parent
content = json.loads((here / "content.json").read_text())
content["systemPrompt"] = (here / "prompt" / "system.md").read_text().strip()
content["heartbreakAddendum"] = (here / "prompt" / "heartbreak.md").read_text().strip()

required = ["countries", "crisis", "find", "learn", "takeaways", "sos", "therapistTemplate",
            "therapistQuestions", "doctor", "systemPrompt", "heartbreakAddendum", "heartbreak", "keywords"]
missing = [k for k in required if k not in content]
if missing:
    sys.exit(f"content.json missing keys: {missing}")

ids = {c["id"] for c in content["countries"]}
bad = [r for r in content["crisis"] if r["country"] not in ids]
if bad:
    sys.exit(f"crisis rows with unknown country: {bad}")
for r in content["crisis"]:
    if r.get("url") and not r["url"].startswith("https://"):
        sys.exit(f"non-https url: {r}")

consent = json.loads((here / "web" / "consent.json").read_text())
assert re.fullmatch(r"\d{4}-\d{2}-\d{2}", consent["version"]) and consent["points"], "web/consent.json"
content["consent"] = consent
content["consentVersion"] = consent["version"]

# Shared prompt builder, inlined into the page (the server imports the same file).
lib = (here / "lib" / "prompt.js").read_text()
lib_inline = re.sub(r"^export ", "", lib, flags=re.M)
assert "export" not in re.sub(r"//.*", "", lib_inline), "unexpected export left in lib/prompt.js"

blob = json.dumps(content, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
tpl = (here / "template.html").read_text()
for marker in ("__CONTENT__", "/*__PROMPT_LIB__*/", "__CSP__"):
    assert tpl.count(marker) == 1, marker
base = tpl.replace("__CONTENT__", blob).replace("/*__PROMPT_LIB__*/", lib_inline)

def keep(html, keep_tag, drop_tag):
    """Drop <!--drop:start-->...<!--drop:end--> and unwrap the kept variant."""
    html = re.sub(r"<!--%s:start-->.*?<!--%s:end-->" % (drop_tag, drop_tag), "", html, flags=re.S)
    html = re.sub(r"<!--%s:start.*?%s:end-->" % (drop_tag, drop_tag), "", html, flags=re.S)
    html = html.replace("<!--%s:start-->" % keep_tag, "").replace("<!--%s:end-->" % keep_tag, "")
    html = re.sub(r"<!--%s:start\n?(.*?)\n?%s:end-->" % (keep_tag, keep_tag), r"\1", html, flags=re.S)
    assert not re.search(r"<!--(web|claude):start|(web|claude):end-->", html), "unbalanced build markers"
    return html

# 1. Claude artifact version (uses the artifact runtime for chat and storage).
artifact = keep(base, "claude", "web")
(here / "dist").mkdir(exist_ok=True)
(here / "dist" / "artifact.html").write_text(artifact)

# 2. Website version (chat through /api/chat, storage in the browser only).
web = keep(base, "web", "claude")
scripts = re.findall(r"<script>(.*?)</script>", web, flags=re.S)
hashes = " ".join("'sha256-%s'" % base64.b64encode(hashlib.sha256(x.encode()).digest()).decode() for x in scripts)
csp = ("default-src 'self'; script-src 'self' %s; style-src 'self' 'unsafe-inline'; img-src 'self' data:; "
       "font-src 'self'; connect-src 'self'; media-src 'self' blob:; object-src 'none'; base-uri 'none'; "
       "form-action 'self'; upgrade-insecure-requests") % hashes
web = web.replace("__CSP__", '<meta http-equiv="Content-Security-Policy" content="%s">' % csp)
assert "claude.hot" not in web and "fonts.googleapis" not in web
pub = here / "public"
pub.mkdir(exist_ok=True)
(pub / "index.html").write_text(web)
for name in ("privacy.html", "favicon.svg", "404.html"):
    src = here / "web" / name
    if src.exists():
        shutil.copyfile(src, pub / name)

# Self-hosted fonts (SIL Open Font License), so visitors' browsers never contact Google.
fonts = pub / "fonts"
fonts.mkdir(exist_ok=True)
css = []
for pkg, family, weights in (("outfit", "outfit", (500, 600, 700)), ("nunito-sans", "nunito-sans", (400, 600, 700))):
    d = here / "node_modules" / "@fontsource" / pkg
    if not d.exists():
        if (fonts / "fonts.css").exists():
            css = None
            break
        sys.exit("run `npm install` first (fonts come from @fontsource)")
    for w in weights:
        block = (d / f"{w}.css").read_text()
        for m in re.finditer(r"/\* (%s-(latin|latin-ext)-%d-normal) \*/\s*(@font-face \{.*?\})" % (family, w), block, flags=re.S):
            fname = m.group(1) + ".woff2"
            shutil.copyfile(d / "files" / fname, fonts / fname)
            face = re.sub(r"src: [^;]+;", "src: url(./%s) format('woff2');" % fname, m.group(3))
            css.append(face)
    shutil.copyfile(d / "LICENSE", fonts / f"LICENSE-{pkg}.txt")
if css is not None:
    (fonts / "fonts.css").write_text("\n".join(css) + "\n")

# Offline copy (service worker) for the website.
core = ["/", "/privacy.html", "/favicon.svg", "/fonts/fonts.css"] + sorted("/fonts/" + f.name for f in fonts.glob("*.woff2"))
version = hashlib.sha256((web + (pub / "privacy.html").read_text() + "".join(core)).encode()).hexdigest()[:12]
sw = (here / "web" / "sw.template.js").read_text().replace("__VERSION__", version).replace("__FILES__", json.dumps(core))
(pub / "sw.js").write_text(sw)

# 3. Content the server needs, as an ES module.
server_keys = ["systemPrompt", "heartbreakAddendum", "countries", "crisis", "find", "consentVersion"]
mod = "// Generated by build.py from content.json and prompt/. Do not edit by hand.\nexport default " + \
      json.dumps({k: content[k] for k in server_keys}, ensure_ascii=False, indent=1) + ";\n"
(here / "lib" / "content.js").write_text(mod)

print(f"dist/artifact.html {len(artifact):,} bytes; public/index.html {len(web):,} bytes; "
      f"{len(content['learn'])} learn sections, {len(content['crisis'])} crisis rows, {len(content['sos'])} techniques")
