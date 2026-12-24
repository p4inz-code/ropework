# Privacy notice

This notice covers the Ropework desktop app and the Ropework website. It is a draft for the beta. Reviewed text will replace it before paid plans open.

## The app

Ropework sends no telemetry and has no analytics. It talks to the Perforce server you choose and to nothing else, with one exception described below. It does that through the `p4` command-line client on your computer. Beta 1.0.0 also has a connection of its own, which is off until you choose it in Settings and talks to the same server.

What goes to your Perforce server is what any Perforce client sends: your user name, your password when you sign in, the names and contents of files you submit or shelve, descriptions, and the commands you run. If that server is outside your network, this information leaves your network too.

What stays on your computer:

- Your server address, user name and workspace list, in the app's settings folder.
- A saved copy of folder listings, so you can read them offline. You can see how large it is and clear it in Doctor, Caches.
- Safety copies of files, made before a revert, delete, resolve or forced get latest. They are encrypted and kept for 14 days.
- Your choices: layout, theme and similar.
- From beta 1.0.0: the job searches you save and the list of files you edit while the server is away.
- A record of actions that change or remove work, such as submit, revert and delete, with the command and its result. It is for you, in case you need to know what happened.
- The command log, while the app is open. It shows commands with file names. In beta 1.0.0 you can save it as a file; look through that file before you share it.

Passwords and tickets are never written to either of them.

Passwords are never stored. The server's login ticket is kept in the ticket file that `p4` uses, and the key for the safety copies is held by your operating system.

The one exception starts with beta 1.0.0: if you press Check for updates, the app asks this website which version is the newest, and downloads the installer from GitHub if you say so. It sends nothing about you or your depot, and it never checks by itself. Version 0.27.0 has no update check.

The beta needs no licence key. If you enter one, it is checked and recorded on your computer and is not sent anywhere. If that changes later, this notice changes first.

Send feedback builds a text on your screen with the app version and recent command names. It has no file names, server addresses or passwords. Nothing is sent. You decide whether to copy it into an issue.

Files made by other people, such as 3D models and documents, open in a sandbox with no network access and no storage.

## The website

The site sets no cookies and has no analytics, forms, outside scripts or outside fonts. It keeps one thing in your browser's storage: your choice of light, dark or system theme. That never leaves your browser.

The site and the downloads are hosted by GitHub. GitHub receives your request when you open a page or download a file, and handles it under its own privacy terms.

## Issues

If you open an issue in this repository, GitHub stores what you write and your GitHub account name, and anyone can read them. Do not post passwords, server addresses or private file names.

## Contact

Open an issue at https://github.com/p4inz-code/ropework/issues. For a privacy request about something you posted, say so in the issue. A dedicated address will be added later.

P4inz Interactive Labs, Atharva Patil.
