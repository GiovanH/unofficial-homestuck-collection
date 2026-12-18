#!/usr/bin/env python3
import argparse
import json
import re
import sys
import xml.etree.ElementTree as ET
import markdown

# gh release view TAG --json tagName,publishedAt,url,body | python add_metainfo_release.py

METAINFO = "build/dev.bambosh.UnofficialHomestuckCollection.metainfo.xml"

ALLOWED_TAGS = {"p", "ul", "ol", "li", "em", "code"}
BLOCK_TAGS = {"h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "pre", "div"}


def versionKey(version):
    return tuple(int(part) for part in version.split("."))


def releaseFields(payload):
    """GitHub's REST and `gh --json` spellings differ."""
    tag = payload.get("tag_name") or payload["tagName"]
    return {
        "version": tag.removeprefix("v"),
        "date": payload.get("published_at") or payload["publishedAt"],
        "url": payload.get("html_url") or payload["url"],
        "body": payload.get("body") or "",
    }


def stripDisallowed(element):
    """Flatten tags appstream rejects, keeping their text."""
    for child in list(element):
        if child.tag == "a":
            href = child.get("href", "")
            if href and (child.text or "").strip() != href:
                child.text = f"{child.text or ''} ({href})"

        if child.tag in BLOCK_TAGS:
            child.tag = "p"

        stripDisallowed(child)
        if child.tag in ALLOWED_TAGS:
            continue

        index = list(element).index(child)
        element.remove(child)
        for offset, grandchild in enumerate(list(child)):
            element.insert(index + offset, grandchild)
            
        trailing = (child.text or "") + (child.tail or "")
        if index == 0:
            element.text = (element.text or "") + trailing
        else:
            previous = list(element)[index - 1]
            previous.tail = (previous.tail or "") + trailing


def descriptionFrom(body):
    html = markdown.markdown(body.replace("\r\n", "\n"))
    
    description = ET.fromstring(f"<description>{html}</description>")
    stripDisallowed(description)
    if len(description) == 0 and not (description.text or "").strip():
        raise SystemExit("Release body produced an empty description; write one by hand")
    return description


def buildRelease(fields):
    release = ET.Element("release", {
        "version": fields["version"],
        "type": "stable",
        "date": fields["date"]
    })
    ET.SubElement(release, "url").text = fields["url"]
    release.append(descriptionFrom(fields["body"]))
    ET.indent(release, space="  ", level=2)
    return release


def main(argv=None):
    parser = argparse.ArgumentParser(
        description="Add a <release> entry to the appstream metainfo from a GitHub release.")
    parser.add_argument("payload", nargs="?", type=argparse.FileType(encoding="utf-8"),
                        default=sys.stdin, help="Release JSON (default: stdin)")
    parser.add_argument("--metainfo", default=METAINFO)
    parser.add_argument("--print", action="store_true", help="Write to stdout instead")
    args = parser.parse_args(argv)

    fields = releaseFields(json.load(args.payload))
    release = buildRelease(fields)

    with open(args.metainfo, encoding="utf-8") as fp:
        text = fp.read()

    existing = re.search(
        rf'\n\s*<release version="{re.escape(fields["version"])}".*?</release>',
        text, re.DOTALL)
    if existing:
        text = text.replace(existing.group(0), "", 1)

    # Appstream wants releases newest first, so sit above the first older one
    entry = f"    {ET.tostring(release, encoding='unicode')}\n"
    ours = versionKey(fields["version"])
    successor = next(
        (m for m in re.finditer(r'[ \t]*<release version="([0-9.]+)"', text)
         if versionKey(m.group(1)) < ours),
        None)
    if successor:
        text = text[:successor.start()] + entry + text[successor.start():]
    else:
        text, count = re.subn(r"(<releases>\n)", rf"\1{entry}", text, count=1)
        if not count:
            raise SystemExit(f"No <releases> element in {args.metainfo}")

    if args.print:
        sys.stdout.write(text)
    else:
        with open(args.metainfo, "w", encoding="utf-8", newline="\n") as fp:
            fp.write(text)
        print(f"Added {fields['version']} to {args.metainfo}"
              + (" (replaced the existing entry)" if existing else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())
