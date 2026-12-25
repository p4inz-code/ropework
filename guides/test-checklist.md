# Test checklist (beta 1.0.0)

For anyone testing Ropework by hand. This list is what a person has to judge: whether it is obvious, calm and correct to use. Sections 5b and 5c are about beta 1.0.0, which is being tested now; the rest also fits version 0.27.0.

**The bar:** an expert understands Ropework after a 5-minute tour. If you hesitate for more than three seconds anywhere, write down where.

## 0. Setup
- [ ] Install from `Ropework-Setup-<version>.exe` on a clean Windows 11 account; then try the portable zip on another folder.
- [ ] A test server is running (a local p4d, or your studio's). Note its version.
- [ ] You have a few files of each kind: text, images, a 3D model (glb, fbx), a PDF, a Word and an Excel file.

## 1. First five minutes (do this with someone who has not seen it)
- [ ] First start: is it clear that nothing else has to be installed, only a server address and a user name?
- [ ] The first page: does it say what the app is for? Then the four steps: connection (ready at once), server, workspace, look. Is every word understandable? Any step you did not expect?
- [ ] Workspace step: pick one from the list. Another time, make a new one. Another time, choose Look around without one: the band at the top must offer it again.
- [ ] Folders: open every level down to the files, also folders that hold only folders. Nothing may say it could not be read.
- [ ] The get-started list: does each step tick when you have done it, and not before? Can you put it away and get it back from Help, Get started?
- [ ] The tour (Show me around, at the end of setup, in the list or in Help): up to nine stops, each card beside the thing it talks about. Does it make sense? Can you leave it?
- [ ] Without help: find a file, see its state, get latest, check out a file, edit it, submit. Count the hesitations.

## 2. Everyday work
- [ ] Depot tree and file list: Grid and List, filters (Mine, Locked, Needs resolve, Not downloaded). Are the state words right for every file?
- [ ] Artist layout versus Full layout: is Artist really simpler? Is anything missing that an artist needs, or still on screen that they do not?
- [ ] Get latest: the preview lists what will change; the numbers match the server; cancel works; you can keep working while it runs.
- [ ] Check out, lock, unlock, delete, move, revert (with the Undo in the notification).
- [ ] Submit: the description, the blockers, a blocked button says why; shelve, unshelve, checkpoint.
- [ ] Outside edits: edit a file in another program; Workspace, Files changed outside the app sees it and opens it for the server.
- [ ] Resolve a conflict three ways (auto, keep mine, take theirs) and by hand in the merge screen.

## 3. Looking at things
- [ ] History (rail): newest changes, filter, files of a change. Right-click a file for its own history; Revision graph; Time-lapse with the slider.
- [ ] Compare two versions of a text file and an image; Compare folders.
- [ ] 3D view: open a model, orbit, render modes, quality Low/Mid/High, measure, picture, animation (FBX), compare two versions. Open in another program.
- [ ] Document view: a PDF (pages, find, thumbnails, outline), a Word, Excel and PowerPoint file (approximate view says so).

## 4. Streams (needs a stream depot)
- [ ] Streams screen: tree, graph, list; kinds have shapes and words.
- [ ] Switch workspace to another stream: the dialog shows what will happen; open files are saved first; switching back restores them.
- [ ] Copy up and merge down from the graph; the "switch first" help when the workspace is on the wrong stream.
- [ ] Edit a stream; make a new task or development stream.

## 5. Studio and safety
- [ ] Studio profile (palette, Studio profile): load the sample from `guides/studio-profile.md`; locks show their reason in Settings; the layout is fixed; the submit window starts from the template and blocks a description that breaks a rule.
- [ ] Offline: stop the server (or pull the network). The band says so; a folder you looked at shows its saved copy with a note; start the server; it recovers without a restart.
- [ ] Safety copies: after a revert or a forced get latest, restore from the safety dialog.
- [ ] Licence: the beta works without a key; look through the text Send feedback makes; Help, Run the doctor.

## 5b. New in beta 1.0.0, part one
- [ ] Labels (History, Labels): find one, read its files, Get this label (the preview matches what then happens), make a new one, put it on files, take it off. A label of somebody else says who owns it.
- [ ] Jobs (History, Jobs): find by words and by status, link one to a changelist, submit it, see the job close.
- [ ] Without the server: pull the network, right-click a file, Edit without the server, change it, close Ropework, open it (Open the saved copy), bring the network back. Does the list say the right thing for each file? Check out, then submit.
- [ ] Change server; a secure server (ssl:) shows its key once; sign out, sign in with the password. If your studio has single sign-on: the copied command, then Check again.
- [ ] 3D view: the rail on the left, the timeline on an animated FBX, save two views and go back to them, the Keys list.
- [ ] Installer: install, start, Repair, uninstall. Your files, settings and safety copies stay unless you say otherwise.
- [ ] Ubuntu: make a safety copy (revert a changed file), restart the computer, restore the copy.

## 5c. New in beta 1.0.0, part two (start here if you have little time)
- [ ] **Update in place:** with 0.27.0 installed, run `Ropework-Setup-1.0.0.exe`. Your server, settings and safety copies are still there; there is one Ropework in Windows' list of apps, not two.
- [ ] Look: new fonts, squared corners on chips and filters. Read a long file list for a minute. Is the small text easy on the eye?
- [ ] Labels: compare two labels; put one away, find it again under Put away, bring it back.
- [ ] Jobs: build a search with the fields, save it, close the app, use it again. Edit a job while a second person changes the same job: you see the change before anything is saved.
- [ ] Command log (the tab beside Files): filter Failed, copy a command and run it in a terminal, save the log. There is no password in it.
- [ ] From the command log, press each place on the left rail: it always shows that place.
- [ ] Studio profile editor (palette, Make a studio profile): lock a setting with a reason, add a description rule, use it on this computer, see the lock and the rule work, remove it.
- [ ] Settings, Connection: Ropework's own connection is chosen. Do a day's work with it, also signing in with a password. Then choose the `p4` program and back: does everything still answer?
- [ ] Paste a server address with a full stop or quotes around it: it connects all the same.
- [ ] About, open-source licences: the list opens and a text can be read.
- [ ] About, Check for updates: it says there is no newer version, or that it could not reach the page. Nothing happens by itself.
- [ ] Check out and change three files. Revert one of them in another program (P4V or a terminal), then revert all three in the app. The message says what was reverted, and Undo brings your changes to the other two back.
- [ ] In Spaces, set a workspace to Revert unchanged files first. Submit a file that you checked out and did not change. The message says that there was nothing to submit, and why.
- [ ] Stop the server while a submit runs. The app must not say that it failed or that it worked. It says that it does not know, and where to look.
- [ ] Stop the server, then open History, Labels, Jobs and a stream switch. Each one says that it could not be read. None may show an empty list or a zero as if that were the answer.
- [ ] A server with a changed key (needs a secure test server: stop it, give it a new key, start it): the app does not connect, shows the new key and asks. Say no once, then press Try now and it asks again.
- [ ] Put a few wrong characters in the studio profile file and start the app. It says that the profile could not be read and goes on without its rules.
- [ ] Open a large Maya or Blender file in the 3D view. While the file is converted the view says what it is doing. It does not call the file damaged because it took long.
- [ ] At 200 percent zoom, open a long dialog such as a stream switch and scroll it with the arrow keys.
- [ ] Look for wrong counts such as "1 files" anywhere.

## 6. Quality of feel
- [ ] Keyboard only: tab through the main screen, open the palette (Ctrl+Shift+P), run commands, close dialogs with Escape.
- [ ] 200 percent zoom; the smallest window; dark and light; density compact and spacious.
- [ ] Windows high contrast mode. A screen reader on one screen (Narrator): do the file list and the submit window read sensibly?
- [ ] Motion feels calm; nothing jumps; nothing flashes; reduced motion setting is respected.
- [ ] Every error you can cause (wrong password, wrong server, a locked file): is the message plain, and does it say what to do?
- [ ] Uninstall: the app goes, your files and the safety copies are as you want.

## How to report what you find
- In the app: Help, Send feedback builds a short text with the version and what ran recently (no file names, server addresses or passwords). Paste it into an issue: https://github.com/p4inz-code/ropework/issues
- Say what you did, what you expected and what happened. A screenshot helps. Note where you hesitated for more than three seconds.
