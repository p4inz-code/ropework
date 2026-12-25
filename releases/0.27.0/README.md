The first public beta of Ropework, a version control client for studios. It connects to the Perforce server and the workspaces you already have, and P4V keeps working next to it.

You need Windows 11, the address of a Perforce server, and the free `p4` command-line client from Perforce.

> [!WARNING]
> Open only Maya files you trust in the 3D view of this version. Maya converts them on your computer and may run scripts saved inside them. Other formats are not affected. Beta 1.0.0 fixes this.

Some servers keep their files in folders that hold only other folders. This version cannot open those, so use P4V next to it there. The [known issues](https://p4inz-code.github.io/ropework/known-issues/) page lists what else to expect.

## Download

| File | Size | What it is |
| --- | --- | --- |
| `Ropework-Setup-0.27.0.exe` | 100 MB | The installer, and the one to take if you are not sure. It installs for your Windows user only and needs no administrator rights. |
| `ropework-0.27.0-win-x64-portable.zip` | 134 MB | The portable copy. Unzip it anywhere and run `Ropework.exe`. |

The beta is free. You do not need an account or a key. By installing it you agree to the [beta terms](https://p4inz-code.github.io/ropework/terms/).

## Check the file

The files are not code-signed yet, so Windows may say "Windows protected your PC". Compare the checksum first:

```powershell
Get-FileHash Ropework-Setup-0.27.0.exe -Algorithm SHA256
```

| File | SHA-256 |
| --- | --- |
| `Ropework-Setup-0.27.0.exe` | `c2f06cd1b9759bddb069b52c9e66785fb0390b975e82777d216b2625eb471da4` |
| `ropework-0.27.0-win-x64-portable.zip` | `5426de7b895a2abb7c62b0b5ed98c903a1646cfc21700fcee4c1711e1ae45522` |

If it matches, choose More info, then Run anyway.

## What changed

### New

- The first public version. Every screen went through a review of its design, its words, its use with a keyboard and a screen reader, and its security
- A command that takes a while shows in Activity with a Cancel button. Cancel stops the work at once
- If something fails after you connected, the app says so. Copy details gives you the exact code and the server's words

### Fixed

- One failed request no longer ends the app or holds up the others. A connection that fails does not replace one that works. The server cannot move your workspace folder while you work, and a studio profile on a network share is refused
- Buttons and filters have clearer borders. A blocked button says why on the screen. The file panel scrolls, History is one click away, and the status bar no longer says Connected while the server is away

### Known problems

- Not in this version: file tabs, an Owner column and the open work list in the Full layout, the tool bar and timeline of the 3D view, and the Repair page of the Doctor. In a context menu, the arrow keys also move the selection in the file list

## Help

Start with the [guide](https://p4inz-code.github.io/ropework/guide/). If something breaks or confuses you, [open an issue](https://github.com/p4inz-code/ropework/issues/new/choose). Report security problems [privately](https://github.com/p4inz-code/ropework/security/advisories/new).

Ropework is an independent product and is not affiliated with Perforce Software.
