<h1 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/readme/logo-dark.svg"><img src="assets/readme/logo-light.svg" alt="Ropework" height="66"></picture></h1>
<p align="center"><b>A calm version control client for studios.</b><br>Artists first, experts in the same window. Connects to your Perforce P4 server (Helix Core).</p>
<p align="center">
  <a href="https://github.com/p4inz-code/ropework/releases"><img src="assets/readme/download.svg" alt="Download the free beta" height="48"></a>
  <a href="guides/GUIDE.md"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/readme/guide-dark.svg"><img src="assets/readme/guide-light.svg" alt="Read the guide" height="48"></picture></a>
  <a href="https://p4inz-code.github.io/ropework/"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/readme/website-dark.svg"><img src="assets/readme/website-light.svg" alt="Visit the website" height="48"></picture></a>
</p>
<p align="center">Windows 11. No sign-up, no key and no telemetry.</p>

<picture><source media="(prefers-color-scheme: dark)" srcset="site/src/screens/01-artist-grid-dark.webp"><img src="site/src/screens/01-artist-grid-light.webp" alt="The Artist layout of Ropework: folders on the left, files as cards that say in words what state they are in, and the selected file on the right." width="100%"></picture>

The pictures show beta 1.0.0, which is being tested now, with the files of a made-up studio. The version you can download is on the [releases page](https://github.com/p4inz-code/ropework/releases), and it looks a little different.

## What it does

Ropework is an independent app with its own design. It connects to the Perforce server and the workspaces your studio already has. Nothing on the server has to change, and P4V keeps working next to it.

It shows what will change before it changes. Get latest, revert and unshelve list the files first. A file says in words who has it and what state it is in, and a blocked button says why.

Before anything that could lose your work, it saves a copy. You can undo for 14 days.

Pictures, documents and 3D models open in the window: glTF, FBX, OBJ, STL, PLY and USD, and Blender and Maya files if you have those programs. You can lay two versions of a model over each other.

Artists get folders, big thumbnails and two main buttons. The Full layout adds open work, history, streams, workspaces and a log of every command.

<table>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="site/src/screens/12-get-latest-dark.webp"><img src="site/src/screens/12-get-latest-light.webp" alt="The Get latest preview: new files, updated files, one that needs a resolve, and the size of the download." width="100%"></picture><br><sub>Get latest shows what will change first.</sub></td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="site/src/screens/23-3d-view-dark.webp"><img src="site/src/screens/23-3d-view-light.webp" alt="The 3D view with a rope on a cleat, and its statistics on the right." width="100%"></picture><br><sub>3D models open in the window, read-only.</sub></td>
</tr>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="site/src/screens/03-full-list-dark.webp"><img src="site/src/screens/03-full-list-light.webp" alt="The Full layout: a rail, the folder tree, a file list and the details of the selected file." width="100%"></picture><br><sub>The Full layout, in the same window.</sub></td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="site/src/screens/22-revision-graph-dark.webp"><img src="site/src/screens/22-revision-graph-light.webp" alt="The revision graph of a file, with branches and merges drawn as shapes." width="100%"></picture><br><sub>Where a file was branched, merged and copied.</sub></td>
</tr>
</table>

More are on the [screens page](https://p4inz-code.github.io/ropework/screens/).

## Start

1. Download the installer or the portable zip from the [releases page](https://github.com/p4inz-code/ropework/releases). The files are not code-signed yet, so Windows may warn you. [SECURITY.md](SECURITY.md#verify-a-download) says how to check the file first.
2. Have the address of your Perforce server and your user name ready, and the free `p4` command-line client from Perforce.
3. Start Ropework. The [guide](guides/GUIDE.md) takes over from there.

## Help

[Open an issue](https://github.com/p4inz-code/ropework/issues/new/choose) if something broke, confused you or is missing. [SUPPORT.md](SUPPORT.md) says what to include. Please report security problems [privately](SECURITY.md).

Want to improve the guide or the website? [CONTRIBUTING.md](CONTRIBUTING.md) says how, and the [code of conduct](CODE_OF_CONDUCT.md) applies to everybody here.

## Documents

| To | Read |
| --- | --- |
| learn the app | [User guide](guides/GUIDE.md) and the [other guides](guides/) |
| see what changed | [Changelog](CHANGELOG.md) and [releases](https://github.com/p4inz-code/ropework/releases) |
| see what is wrong today and what comes next | [Known issues](https://p4inz-code.github.io/ropework/known-issues/) and the [roadmap](https://p4inz-code.github.io/ropework/roadmap.html) |
| move from P4V | [Migrate from P4V](https://p4inz-code.github.io/ropework/migrate/) |
| get help or report a problem | [Support](SUPPORT.md) and [security](SECURITY.md) |
| know what happens to your data | [Privacy notice](PRIVACY.md) |
| know what you may do with it | [Licence](LICENSE.md), [beta terms](TERMS.md) and [third-party notices](THIRD_PARTY_NOTICES.md) |
| help | [Contributing](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md) |

The app's source code is private. This repository holds the downloads, the guides and the website: `site/` is its source and `docs/` is what visitors see. `releases/` keeps the checksums and notes of each published version.

## Licence

Copyright (c) 2026 P4inz Interactive Labs. All rights reserved. Ropework is not open source; the beta is free to use under the [beta terms](TERMS.md).

Ropework is an independent product and is not affiliated with Perforce Software. Perforce and Helix Core are trademarks of Perforce Software.

## More from P4INZ

- [Kanvaz](https://atharvapatil.tech/kanvaz/): Your references, connected.
- [BeamDrop](https://atharvapatil.tech/beamdrop/): Send files to your phone over your own Wi-Fi.
- [MINK](https://atharvapatil.tech/projects/mink/): A programming language that compiles to one native Windows .exe.
- [Project Ascent](https://atharvapatil.tech/ascent/): A climber, a rotten tower, and levels that re-roll every time you die.
- [Painz Browser](https://atharvapatil.tech/painz-browser/): A browser that keeps quiet.

All projects are on [atharvapatil.tech/work](https://atharvapatil.tech/work/), the portfolio is [atharvapatil.tech](https://atharvapatil.tech/), the code is at [github.com/p4inz-code](https://github.com/p4inz-code) and email is [atharva.patil.cg@gmail.com](mailto:atharva.patil.cg@gmail.com).
