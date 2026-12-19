# Notice

Old Homepage: <https://homestuck.giovanh.com/unofficial-homestuck-collection/>

> [!NOTE]
> The future of The Unofficial Homestuck Collection is currently uncertain.
>
> The surrounding websites (`homestuck.giovanh.com`, etc.) have been taken down by legal action initiated by Homestuck, Inc. and The Homestuck Independent Creative Union as part of an attempted hostile takeover. [More details here.](https://blog.giovanh.com/blog/2025/08/08/uhc-end/)
>
> This codebase has not been specifically DMCA'd, and Homestuck Official has actually forked it and agreed to its license agreement.
>
> As of 2026, Homestuck is even hosting a licensed version of the UHC Asset Pack, available to download at <https://storage.homestuck.com/uhc/assets.zip>. Other mirrors are widely available, [but I cannot provide them.](https://blog.giovanh.com/blog/2025/08/08/uhc-end/)

This is the repository for a self-contained collection that contains Homestuck (with Flash elements fully intact), the other MS Paint Adventures, official Homestuck side-stories, and a variety of goodies for the enquiring reader, as well as a variety of unintrusive enhancements to the overall presentation, both for quality and convenience.

To run The Unofficial Homestuck Collection, you need to pair this application with a pack of assets designed specifically to integrate with it. A decent amount of effort has been made to keep this repository free from the majority of that copyrighted content, and (at least for now), it won't contain a link to the place you can find it.

## Some details on the codebase

<!-- This application runs entirely in Electron + Vue, with very little else going on. Although it functions in a manner very similar to a web browser, everything is running in what I would charitably describe as a "creative" fashion. I am by no means an expert, and while I'd love to say I always had good practices in mind while developing this, I largely didn't even know what a good practice *was* for a decent chunk of it.

So what I'm saying is this: You're welcome to peruse the codebase, fork it, make and suggest changes, or use it in any way you see fit. Just uh... don't expect it to be well formed or documented in any of the ways that really count. If you want to make some changes and my code is causing you physical discomfort, [try asking around our Discord server.](https://discord.gg/43QHASFC2X) Someone should be able to help out! -->

The UHC codebase is a combination of beginner and intermediate Vue work, often hacked together in odd ways to get Flash working. We're really forcing this thing to do something software doesn't usually do. 

The "maintenance mode" means the current maintainer (me, GiovanH) is not actively working on adding features or continuing development. However, I *am* still accepting pull requests and bug reports for critical issues. I'm just not planning on adding a lot of new stuff. 

## Web version

The collection can also be built as a website and self-hosted. 
You will need the asset pack available on the server, and the server will host files from the asset pack. 

The easy way to host it is Docker. Images are published per release and per push to `main`:

```sh
# Download the asset pack (do this once, if you aren't bringing your own)
curl -fLO https://storage.homestuck.com/uhc/assets.zip && unzip assets.zip -d "uhc-assets" && rm assets.zip
# Run the container
docker run -p 8080:8080 -v "./uhc-assets/Asset_Pack:/assetpack:ro" ghcr.io/giovanh/unofficial-homestuck-collection-web:latest
```

Or build it yourself:

```sh
# Download the asset pack (do this once, if you aren't bringing your own)
curl -fLO https://storage.homestuck.com/uhc/assets.zip && unzip assets.zip -d "uhc-assets" && rm assets.zip
# Build (once, this will take a few minutes)
docker build -t unofficial-homestuck-collection-web .
# Run
docker run -p 8080:8080 -v "./uhc-assets/Asset_Pack:/assetpack:ro" unofficial-homestuck-collection-web
```

Then open <http://localhost:8080/>. Mods in the asset pack's `mods/` folder show up in the mod list. Mods that need Node.js or Electron features won't load.

To serve some or all of the asset pack from elsewhere (like a CDN), set `ASSET_PACK_URL`. 
Files missing from the mounted pack are redirected there. 
*The CDN must send CORS headers*, like <https://filegarden.com>.

A few pages in the pack (the Openbound flashes) link to `assets://` URLs that the server normally rewrites, so those must be in the mounted asset pack and won't use the CDN.

```sh
docker run -p 8080:8080 -v "./uhc-assets/Asset_Pack:/assetpack:ro" -e ASSET_PACK_URL=https://cdn.example.com/AssetPack/ unofficial-homestuck-collection-web
```

To customize a deployment (default settings, extra pages, bundled mods, analytics), edit `webapp/browser.js.j2`.

## Running and development

Building a development version of TUHC requires NPM (Node 18.20), Yarn, `make`, and `tar`.

- NPM is the node package manager, used for developing with Node.js.
- [Yarn](https://www.npmjs.com/package/yarn) is a npm-like package manager that is itself distributed as an NPM package.
- `tar` and `make` are basic GNU utilities used extremely commonly in software development. `tar` is used to pack files (like zip) and `make` is used to build projects with dependencies. If you don't already have them on your system (you can maintain robust CLI environments using tools like [cygwin](https://www.cygwin.com) or [WSL](https://docs.microsoft.com/en-us/windows/wsl/install)), you can download [`tar`](http://gnuwin32.sourceforge.net/packages/gtar.htm) and [`make`](https://www.gnu.org/software/make/) individually directly from GNU.

All commands are run through `make`. The basics:

- `make install` installs dependencies
- `make test` builds and launches the application
- `make serve` runs the webapp locally in a non-electron browser
- `make webapp` builds the site to `dist/`.
- `make webapp-host ASSET_DIR="./uhc-assets/Asset_Pack"` hosts a production-ready built site on port 8080 (`ASSET_PACK_URL` works here too).

To avoid passing environment variables like `ASSET_DIR` every time, put them in a `.env` file in the repository root (one `KEY=value` per line, no quotes).

## Credits

The Unofficial Homestuck Collection was created by [Bambosh](https://bambosh.dev) and is currently maintained by [GiovanH](https://im.giovanh.com).
[A lot of people](https://github.com/GiovanH/unofficial-homestuck-collection/graphs/contributors) have contributed to the success of this project and I am deeply grateful to all of them. 
A full list of contributors and thanks can be found in the program itself under the Credits page.

## Legal

These license terms apply to this project, The Unofficial Homestuck Collection (also in [NOTICE](NOTICE); the full license text is in [LICENSE](LICENSE)):

<pre>The Unofficial Homestuck Collection
Copyright (C) 2026 GiovanH

This program is free software: you can redistribute it and/or modify
it under the terms of the <a href="https://www.gnu.org/licenses">GNU General Public License</a> as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

As per section 7, an additional requirement of this license is that all attribution and crediting must be preserved. Modifications that remove
attribution or otherwise misrepresent the authorship or origin of material
are not permitted and violate the license conditions. 
</pre>

---

In (non legally-binding) summary:

- You may freely use and distribute the software, as well as modify it and distribute your changes and modified versions, so long as you do not restrict the rights of others to do the same. 
- You must clearly notate any changes and provide links to the unmodified original, and not remove credits.
- You may not modify the license terms or the text of the license conditions: these same terms, including the attribution requirement, apply unchanged to every copy and fork.
