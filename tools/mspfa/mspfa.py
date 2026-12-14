#!/bin/python3

import difflib
import itertools
import json
import logging
import os
import re
import sys
import traceback
import typing
import urllib.parse
from urllib.parse import urlparse

try:
    import bs4
    import requests
    import ruamel.yaml
    import urllib3
    import urllib3.exceptions
except ImportError as e:
    sys.exit(
        f"Missing the Python package '{e.name}'. Install the requirements with:\n"
        "  python3 -m pip install -r requirements.txt"
    )
try:
    from tqdm import tqdm  # type: ignore
except ImportError:
    def tqdm(iterator, *args, **kwargs):
        yield from iterator

urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

yaml = ruamel.yaml.YAML()

logger: logging.Logger = logging.getLogger(__name__)

# Sensible multiline representer
def _str_presenter(dumper, data):
    tag_str = 'tag:yaml.org,2002:str'
    if '\n' in data:
        return dumper.represent_scalar(tag_str, data, style='|')
    return dumper.represent_scalar(tag_str, data, style='"')


yaml.representer.add_representer(str, _str_presenter)


BBCode: typing.TypeAlias = str


class StoryNotFound(Exception):
    pass


class Hacks():
    swflinks = True
    swflinks_vidreplace = True

# https://mspfa.com/?s=42186&p=13

# MSPFA.story
# a: The author's name
# b: Whether to show comments (0 = hide)
# c: The adventure owner's ID
# d: The creation date of the adventure in Epoch time
# e: An array of IDs of the adventure's editors
# f: An array of IDs of users who favourited the adventure and have notifications off
# g: An array of IDs of users who favourited the adventure and have notifications on
# h: The adventure's status (ongoing, inactive, complete)
# i: The adventure's ID
# j: The adventure's unverified JavaScript
# k: Whether the adventure was featured or not (hidden on unfeatured adventures)
# m: The default command used when adding a page (default: "Next.")
# n: The adventure's name
# o: The adventure's icon URL (if undefined, "/images/wat/random.njs" is used)
# p: An array of the pages
# p.d: The date that the page was uploaded in Epoch time
# p.c: The command of the page
# p.b: The body of the page
# p.n: An array of the pages that this page leads to (next commands)
# q: The URL of the adventure's feature image (unused)
# r: The adventure's description
# t: An array of the adventure's tags
# u: The date the adventure was last updated in Epoch time
# v: The adventure's verified JavaScript
# w: The author's website
# x: The URL of the adventure's banner image
# y: The adventure's CSS

# Seconds to wait on a stalled connection before giving up
TIMEOUT = 60

RAW_FILES: dict[str, str] = {
    "y": "adventure.css",
    "j": "javascript.unverified.js",
    "v": "javascript.verified.js",
}


# --- Story download ---


def downloadStory(
    story_id: int,
    offline: bool = True,
    story_name: typing.Optional[str] = None
) -> None:
    global logger

    req_resp: requests.models.Response = requests.request("POST", 'https://mspfa.com/', data={
        "do": "story",
        "s": str(story_id)
    }, timeout=TIMEOUT)
    if req_resp.status_code == 404:
        raise StoryNotFound(story_id)

    try:
        req_resp.raise_for_status()
        story_resp: dict = req_resp.json()
    except (requests.exceptions.HTTPError, requests.exceptions.JSONDecodeError):
        # Hack: parse story from MSPFA maintenance mode
        maintenance_resp = requests.get(f"https://mspfa.com/?s={story_id}", timeout=TIMEOUT)
        soup = bs4.BeautifulSoup(maintenance_resp.text, features="html.parser")
        maintenance_data = soup.select("#maintenance-data")
        if not maintenance_data:
            raise
        # Rescue from maintenance
        story_resp = json.loads(maintenance_data[0].contents[0])  # type: ignore[arg-type]

    if story_name is None:
        # Safe slug of story name
        story_name = re.sub(r'[<>:"/\\|?*]', '-', story_resp['n']).strip(' .')
        assert isinstance(story_name, str)
        if (not offline):
            story_name += "_online"

    assert isinstance(story_name, str)

    logger = storyLogger(f"{story_id}-{story_name}")

    os.makedirs(f"{story_name}", exist_ok=True)
    with open(f"{story_name}/story_raw.json", "w", encoding="utf-8") as fp:
        json.dump(story_resp, fp, indent=2)

    # os.makedirs(f"{story_name}/json", exist_ok=True)
    # os.makedirs(f"{story_name}/yaml", exist_ok=True)
    # os.makedirs(f"{story_name}/html", exist_ok=True)
    # os.makedirs(f"{story_name}/assets", exist_ok=True)
    os.makedirs(f"{story_name}/img", exist_ok=True)

    # Write blank file
    open(f"{story_name}/links.txt", "w", encoding="utf-8").close()
    if os.path.isfile(f"{story_name}/missing_urls.txt"):
        os.unlink(f"{story_name}/missing_urls.txt")

    # Thumbnail
    if story_resp.get('o'):
        story_resp['o'] = "assets://mspfa/" + saveImageAs(story_name, story_resp['o'], 'thumbnail')

    adv_images: dict[str, str] = {}
    page_list: list[dict] = story_resp['p']

    # Save each page
    for (pageno, page) in tqdm(enumerate(page_list, start=1), desc=story_name):
        page["i"] = pageno

        command = page['c']
        page_bbcode = page['b']

        html = bbToHTML(page_bbcode)
        soup = bs4.BeautifulSoup(f"<h2>{command}</h2>\n{html}", features="html.parser")

        with open(f"{story_name}/links.txt", "a", encoding="utf-8") as linklist:
            linklist.writelines(a['href'] + '\n' for a in soup.find_all("a", href=True))

        images = list(itertools.chain(
            [i['src'] for i in soup.find_all("img")],
            [f['src'] for f in soup.find_all("iframe", src=True)],
            [o['data'] for o in soup.find_all("object", data=True)],
            [o['value'] for o in soup.find_all("param", attrs={'name': "movie"}, value=True)],
            [o['src'] for o in soup.find_all("source")],
        ))
        images += [
            a['href'] for a in soup.find_all("a", href=True)
            if any(a['href'].endswith(e) for e in ["swf", "mp4", "mp3", "png", "jpg", "gif", "jpeg", "webm"])
        ]

        weird_things = None
        # soup.find_all("object", data=False)
        if weird_things:
            logger.warning(weird_things)

        if Hacks.swflinks:
            page['b'] = swfhack(pageno, page['b'], soup)

        if offline:
            # Download all resources for offline archival

            for i, src in enumerate(images):
                src = src.strip()

                # adv_images[src] would be the image id it first appeared as
                if adv_images.get(src, False):
                    img_id = adv_images[src]
                else:
                    if len(images) <= 1:
                        img_id = f"{pageno}"
                    else:
                        img_id = f"{pageno}_{i}"

                adv_images[src] = img_id

                try:
                    if urlparse(src).netloc.endswith('youtube.com'):
                        # TODO: Convert youtube videos from iframes to html5 media
                        outpath = "assets://mspfa/" + saveYoutubeAs(story_name, src, img_id)
                    else:
                        outpath = "assets://mspfa/" + saveImageAs(story_name, src, img_id)
                    # Replace text in source
                    page['b'] = page['b'].replace(src, outpath)
                except ImportError:
                    logger.warning(f"Can't save the YouTube video on page {pageno} without yt_dlp; install it with `python3 -m pip install yt_dlp`")
                    with open(f"{story_name}/missing_urls.txt", "a", encoding="utf-8") as linklist:
                        linklist.write(src + "\n")
                except (requests.exceptions.HTTPError, requests.exceptions.ConnectionError, requests.exceptions.Timeout):
                    logger.warning(f"Could not replace path {img_id} in page {pageno}")
                    logger.warning(src)
                    if Hacks.swflinks and src.endswith(".swf"):
                        logger.info("Try running the program with --no-swfhack")
                    with open(f"{story_name}/missing_urls.txt", "a", encoding="utf-8") as linklist:
                        linklist.write(src + "\n")

    with open(f"{story_name}/adv_images.yaml", "w", encoding="utf-8") as fp:
        yaml.dump(adv_images, fp)

    try:
        story_resp["editors"] = [
            requests.request("POST", 'https://mspfa.com/', data={
                "do": "user",
                "u": str(editor)
            }, timeout=TIMEOUT).json()
            for editor in story_resp.get('e', [])
        ]
    except Exception as e:
        logger.warning(f"Couldn't look up the story's editors: {e}")

    for junk in [
        "f",  # ???
        "g",  # i forgor
        "e"  # probably not important
    ]:
        story_resp.pop(junk, None)

    # Write known keys as files on disk
    for key, filename in RAW_FILES.items():
        val = story_resp.pop(key, None)
        if val:
            with open(f"{story_name}/{filename}", "w", encoding="utf-8") as fp:
                fp.write(val)

    # Get css and wrap in UHC class helper
    css_body: str = getFullCss(story_name)
    with open(f"{story_name}/adventure.scss", 'w', encoding="utf-8") as fp:
        fp.write(f'div.s{story_resp["i"]}[role="styleWrap"] {{\n')
        fp.write(css_body)
        fp.write("\n}\n")

    story_resp['whole_css'] = css_body

    with open(f"{story_name}/story.yaml", "w", encoding="utf-8") as fp:
        yaml.dump(story_resp, fp)

    story_resp.pop("p")
    with open(f"{story_name}/story_meta.yaml", "w", encoding="utf-8") as fp:
        yaml.dump(story_resp, fp)

    logger.info(f"{story_resp['n']}: {len(page_list)} pages")

    writeModBoilerplate(story_name)


def storyLogger(name: str) -> logging.Logger:
    """Log to the console, {name}_latest.log, and everything to {name}_latest_debug.log."""
    logger = logging.getLogger(name)
    logger.setLevel(logging.DEBUG)
    if logger.handlers:
        return logger

    file_format = '%(asctime)s [%(name)s] %(levelname)s: %(message)s'
    for handler, level, format_string in [
        (logging.StreamHandler(), logging.INFO, '[%(name)s] %(levelname)s: %(message)s'),
        (logging.FileHandler(f"{name}_latest.log", mode="w", encoding="utf-8"), logging.INFO, file_format),
        (logging.FileHandler(f"{name}_latest_debug.log", mode="w", encoding="utf-8"), logging.DEBUG, file_format),
    ]:
        handler.setLevel(level)
        handler.setFormatter(logging.Formatter(format_string, "%Y-%m-%d %H:%M:%S"))
        logger.addHandler(handler)
    return logger


def saveImageAs(story: str, src_url: str, target_name: str) -> str:
    """Save image for story. Returns the output path."""
    directory = os.path.join(story, "img")
    os.makedirs(directory, exist_ok=True)

    # TODO: Leftover debug print; YouTube urls never reach here
    if urlparse(src_url).netloc.endswith('youtube.com'):
        print(urlparse(src_url))

    ext = os.path.splitext(urlparse(src_url).path)[1]
    if "?format=jpg" in src_url:
        ext = ".jpg"
    if ext:
        target_name += ext

    outpath = os.path.join(directory, target_name)
    if os.path.isfile(outpath):
        return outpath.replace("\\", "/")

    try:
        filestream = getStream(src_url, "https://mspfa.com/")
        saveStreamChunked(outpath, filestream)
        return outpath.replace("\\", "/")
    except requests.exceptions.HTTPError:
        # print(f"""cp $(find L:/Archive/Homestuck/suptg.thisisnotatrueending.com/archive -iname '{os.path.split(src_url)[1]}') "{outpath}" """)
        logger.exception(f"Could not download file '{src_url}' to '{outpath}'")
        raise
        # return outpath.replace("\\", "/")


def checkStream(stream: requests.models.Response) -> None:
    """Raise HTTPError for known error states sites sometimes serve. Extend this!"""
    if stream.url.endswith(("/404.gif", "/403.html")):
        raise requests.exceptions.HTTPError()
    if stream.headers.get('Content-Length') and int(stream.headers.get('Content-Length', -1)) == 0:
        raise requests.exceptions.HTTPError()
    stream.raise_for_status()


def getStream(url, prev_url=None) -> requests.models.Response:
    """Extremely light, dumb helper to get a stream from a url

    Args:
        url (str): Remote URL
        prev_url (str, optional): Previous url, for relative resolution

    Returns:
        Requests stream
    """
    if prev_url:
        url = urllib.parse.urljoin(prev_url, url)
    headers = {}

    # Workarounds
    if "photobucket" in url:
        headers['referer'] = "/".join(url.split("/")[:3])

    stream: requests.models.Response = requests.get(url, stream=True, headers=headers, verify=False, timeout=TIMEOUT)
    try:
        # print(url, stream.url, stream.headers)
        if "tinypic.com" in url:
            raise requests.exceptions.HTTPError()
        checkStream(stream)
    except requests.exceptions.HTTPError as e:
        wb_url = "https://web.archive.org/web/0im_/" + url
        try:
            stream = requests.get(wb_url, stream=True, headers=headers, timeout=TIMEOUT)
            checkStream(stream)
            logger.warning(f"Got '{url}' from the wayback machine", exc_info=False)
        except requests.exceptions.HTTPError:
            logger.error(f"Could not download file '{wb_url}' either:", exc_info=False)
            raise requests.exceptions.HTTPError from e
    return stream


def saveStreamChunked(path, response):
    """Save a binary stream to a path. Dumb.

    Args:
        path (str):
        response (response):
    """
    try:
        with open(path, 'wb') as file:
            file.writelines(response)
    except Exception:
        # Clean up partial file
        os.unlink(path)
        raise


def bbToHTML(bbcode: BBCode) -> str:
    bbcode_replacements = [
        [r'  ', "&nbsp;&nbsp;"],
        [r'\t', "&nbsp;&nbsp;&nbsp;&nbsp;"],
        [r'\n', "<br>"],
        [r'\[b\]((?:(?!\[b\]).)*?)\[\/b\]', "<span style=\"font-weight: bolder;\">\\1</span>"],
        [r'\[i\]((?:(?!\[i\]).)*?)\[\/i\]', "<span style=\"font-style: italic;\">\\1</span>"],
        [r'\[u\]((?:(?!\[u\]).)*?)\[\/u\]', "<span style=\"text-decoration: underline;\">\\1</span>"],
        [r'\[s\]((?:(?!\[s\]).)*?)\[\/s\]', "<span style=\"text-decoration: line-through;\">\\1</span>"],
        [r'\[size=(\d*?)\]((?:(?!\[size=(?:\d*?)\]).)*?)\[\/size\]', "<span style=\"font-size: \\1px;\">\\2</span>"],
        [r'\[color=("?)#?([a-f0-9]{3}(?:[a-f0-9]{3})?)\1\]((?:(?!\[color(?:=[^;]*?)\]).)*?)\[\/color\]', "<span style=\"color: #\\2;\">\\3</span>"],
        [r'\[color=("?)([^";]+?)\1\]((?:(?!\[color(?:=[^;]*?)\]).)*?)\[\/color\]', "<span style=\"color: \\2;\">\\3</span>"],
        [r'\[background=("?)#?([a-f0-9]{3}(?:[a-f0-9]{3})?)\1\]((?:(?!\[background(?:=[^;]*?)\]).)*?)\[\/background\]', "<span style=\"background-color: #\\2;\">\\3</span>"],
        [r'\[background=("?)([^";]+?)\1\]((?:(?!\[background(?:=[^;]*?)\]).)*?)\[\/background\]', "<span style=\"background-color: \\2;\">\\3</span>"],
        [r'\[font=("?)([^";]*?)\1\]((?:(?!\[size(?:=[^;]*?)\]).)*?)\[\/font\]', "<span style=\"font-family: \\2;\">\\3</span>"],
        [r'\[(center|left|right|justify)\]((?:(?!\[\1\]).)*?)\[\/\1\]', "<div style=\"text-align: \\1;\">\\2</div>"],
        [r'\[url\]([^"]*?)\[\/url\]', "<a href=\"\\1\">\\1</a>"],
        [r'\[url=("?)([^"]*?)\1\]((?:(?!\[url(?:=.*?)\]).)*?)\[\/url\]', "<a href=\"\\2\">\\3</a>"],
        [r'\[alt=("?)([^"]*?)\1\]((?:(?!\[alt(?:=.*?)\]).)*?)\[\/alt\]', "<span title=\"\\2\">\\3</span>"],
        [r'\[img\]([^"]*?)\[\/img\]', "<img src=\"\\1\">"],
        [r'\[img=(\d*?)x(\d*?)\]([^"]*?)\[\/img\]', "<img src=\"\\3\" width=\"\\1\" height=\"\\2\">"],
        [r'\[spoiler\]((?:(?!\[spoiler(?: .*?)?\]).)*?)\[\/spoiler\]', "<div class=\"spoiler closed\"><div style=\"text-align: center;\"><input type=\"button\" value=\"Show\" data-close=\"Hide\" data-open=\"Show\"></div><div>\\1</div></div>"],
        [r'\[spoiler open=("?)([^"]*?)\1 close=("?)([^"]*?)\3\]((?:(?!\[spoiler(?: .*?)?\]).)*?)\[\/spoiler\]', "<div class=\"spoiler closed\"><div style=\"text-align: center;\"><input type=\"button\" value=\"\\2\" data-open=\"\\2\" data-close=\"\\4\"></div><div>\\5</div></div>"],
        [r'\[spoiler close=("?)([^"]*?)\1 open=("?)([^"]*?)\3\]((?:(?!\[spoiler(?: .*?)?\]).)*?)\[\/spoiler\]', "<div class=\"spoiler closed\"><div style=\"text-align: center;\"><input type=\"button\" value=\"\\4\" data-open=\"\\4\" data-close=\"\\2\"></div><div>\\5</div></div>"],
        [r'\[flash=(\d*?)x(\d*?)\](.*?)\[\/flash\]', "<object type=\"application/x-shockwave-flash\" data=\"\\3\" width=\"\\1\" height=\"\\2\"></object>"],
        [r'\[user\](.+?)\[\/user\]', "<a class=\"usertag\" href=\"/user/?u=\\1\" data-userid=\"\\1\">@...</a>"]
    ]
    html = bbcode
    for (pattern, repl) in bbcode_replacements:
        html = re.sub(pattern, repl, html, flags=re.IGNORECASE)
    return html


def swfhack(pageno: int, bbcode: BBCode, soup: bs4.BeautifulSoup) -> BBCode:
    # Hack: Replace flash links with real flash embeds

    # Find dimensions of the video embed
    # Find links to swf files
    # Swaparooni

    swf_width: int = 650
    swf_height: int = 450
    panel_video: typing.Optional[bs4.element.Tag] = soup.find("video", width=True, height=True)  # type: ignore[assignment]
    if panel_video:
        swf_width = int(panel_video['width'])  # type: ignore[arg-type]
        swf_height = int(panel_video['height'])  # type: ignore[arg-type]

    for swflink in soup.find_all("a", href=re.compile(r"\.swf$")):
        logger.debug(f"swf link {swflink!r} on page {pageno}")
        swf_bbcode = f"[flash={swf_width}x{swf_height}]{swflink['href']}[/flash]"

        bbcode_pre = bbcode

        if panel_video and Hacks.swflinks_vidreplace:
            videomirror = "Mirror: " + ", ".join([
                f"[url={source['src']}]{source['type']}[/url]"
                for source in panel_video.find_all("source")
            ])
            re_video = r"<video.+?</video>"
            if re.search(re_video, bbcode, flags=re.IGNORECASE | re.DOTALL):
                bbcode = re.sub(re_video, f"{swf_bbcode}\n{videomirror}\n", bbcode, flags=re.IGNORECASE | re.DOTALL)
                if bbcode_pre == bbcode:
                    logger.warning(f"{pageno} Video replace failed? No change.")
                    bbcode = swf_bbcode + "\n" + bbcode
            else:
                logger.warning(f"{pageno} Video replace failed? Failed to match.")
                logger.debug(bbcode)
                bbcode = swf_bbcode + "\n" + bbcode

        else:
            bbcode = swf_bbcode + "\n" + bbcode

        logger.debug("Swf replacement:\n" + "\n".join(difflib.Differ().compare(
            bbcode_pre.split("\n"),
            bbcode.split("\n")
        )) + "\n")
    return bbcode


def saveYoutubeAs(story: str, src_url: str, target_name: str) -> str:
    """Save image for story. Returns the output path."""
    directory = os.path.join(story, "img")
    os.makedirs(directory, exist_ok=True)

    outpath = os.path.join(directory, target_name)

    # Missing yt_dlp raises ImportError, which the caller logs as a missing url
    from yt_dlp import YoutubeDL

    with YoutubeDL({"outtmpl": {"default": outpath}}) as ydl:
        info = ydl.extract_info(src_url, download=False)
        if 'ext' not in info:
            raise RuntimeError(f"ytdl couldn't find extension for {src_url}. Try without youtube-dl")

        outpath += f".{info['ext']}"
        ydl.download([src_url])

    return outpath.replace("\\", "/")


def getFullCss(story_name: str) -> str:
    css_stack: list[str] = [f"{story_name}/adventure.css"]
    seen: set[str] = set()  # Stylesheets can import each other in a loop
    root_body: str = ""
    # css_body_total = ""
    while len(css_stack) > 0:
        css_filepath = css_stack.pop()

        if css_filepath in seen or not os.path.isfile(css_filepath):
            continue
        seen.add(css_filepath)

        with open(css_filepath, "r", encoding="utf-8") as fp:
            css_body = fp.read()
        if css_filepath == f"{story_name}/adventure.css":
            root_body = css_body

        for match in [*re.finditer(r'@import url\((\"?)(?P<src>.+?)\1\);', css_body)]:
            src_url = match.groupdict()['src']

            dependency_path = f"{story_name}/{re.sub(r'[^A-Za-z0-9_-]', '', src_url)}"
            if not dependency_path.endswith(".css"):
                dependency_path += ".css"

            saveStreamChunked(dependency_path, getStream(src_url, "https://mspfa.com/"))
            css_stack.append(dependency_path)

            # Flatten imports for root css
            with open(dependency_path, 'r', encoding="utf-8") as fp:
                root_body = root_body.replace(
                    match.group(0),
                    f"/* {css_filepath} */\n{fp.read()}\n\n",
                    1
                )

    return root_body


def writeModBoilerplate(story_name):
    with open(f"{story_name}/mod.js", "w", encoding="utf-8") as fp:
        fp.write(f"""module.exports = {{
  title: {json.dumps(story_name.replace('_online', ' (online)'))},
  summary: "MSPFA",

  edit: true,

  trees: {{
    './': {json.dumps(f'assets://mspfa/{story_name}/')},
  }},
  async asyncComputed(api) {{
    const story = await api.readYamlAsync("./story.yaml")
    return {{
      styles: [
        {{body: await api.readFileAsync("./adventure.scss")}}
      ],
      edit(archive){{
        archive.mspfa[{json.dumps(story_name)}] = story
      }}
    }}
  }}
}}
""")


# --- Command line ---


def main(argv=None) -> int:
    global logger
    import argparse
    parser = argparse.ArgumentParser(
        description="Download an adventure and its prereqs from mspfa, formatted as a UHC mod",
        formatter_class=argparse.ArgumentDefaultsHelpFormatter
    )
    parser.add_argument('story_ids', help="Story IDs", nargs='+')
    parser.add_argument('--dirname', help="Manual value for the folder path instead of using the adventure name")

    parser.add_argument('--no-swfhack', action='store_true', help='Disable SWF conversion hack')
    parser.add_argument('--online', action='store_true', help="Don't download resources or replace links within story", default=False)
    parser.add_argument('--debug', action='store_true', help="Show full error details")
    args = parser.parse_args(argv)

    Hacks.swflinks = (not args.no_swfhack)

    failed = []

    if len(args.story_ids) > 1 and args.dirname:
        parser.error("--dirname only works with a single story ID")

    for id_ in args.story_ids:
        logger = None  # type: ignore[assignment]
        try:
            downloadStory(id_, offline=(not args.online), story_name=args.dirname)
        except Exception as e:
            failed.append(id_)
            print(f"Story {id_} failed: {explainError(e)}", file=sys.stderr)
            if logger:
                logger.debug("Full error:", exc_info=True)
            if args.debug:
                traceback.print_exc()

    if failed:
        hint = "" if args.debug else " Run again with --debug for full error details."
        print(f"Couldn't download {len(failed)} of {len(args.story_ids)} stories.{hint}", file=sys.stderr)
        return 1
    return 0


def explainError(e: Exception) -> str:
    # Requests errors subclass OSError and ValueError, so check them first
    if isinstance(e, StoryNotFound):
        return "It doesn't exist on mspfa.com. Check the story ID."
    if isinstance(e, (requests.exceptions.ConnectionError, requests.exceptions.Timeout)):
        return "Couldn't reach mspfa.com. Check your internet connection and try again."
    if isinstance(e, requests.exceptions.HTTPError):
        status = e.response.status_code if e.response is not None else "unknown"
        return f"mspfa.com returned an error ({status}). The site may be down; try again later."
    if isinstance(e, (KeyError, IndexError, ValueError)):
        return "Got an unexpected response from mspfa.com. The site may have changed, and this tool may need an update."
    if isinstance(e, OSError):
        return f"Couldn't write {e.filename or 'a file'}: {e.strerror or e}"
    return f"Unexpected error: {type(e).__name__}: {e}"


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        sys.exit("Cancelled.")
