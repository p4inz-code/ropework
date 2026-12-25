# Changelog

What each Ropework release changed, newest first. The same text is shown in the app (Help, What's new) and on the website.

## 0.27.0 (2026-11-11)

### New

- The first public version. Every screen went through a review of its design, its words, its use with a keyboard and a screen reader, and its security
- A command that takes a while shows in Activity with a Cancel button. Cancel stops the work at once
- If something fails after you connected, the app says so. Copy details gives you the exact code and the server's words

### Fixed

- One failed request no longer ends the app or holds up the others. A connection that fails does not replace one that works. The server cannot move your workspace folder while you work, and a studio profile on a network share is refused
- Buttons and filters have clearer borders. A blocked button says why on the screen. The file panel scrolls, History is one click away, and the status bar no longer says Connected while the server is away

### Known problems

- Not in this version: file tabs, an Owner column and the open work list in the Full layout, the tool bar and timeline of the 3D view, and the Repair page of the Doctor. In a context menu, the arrow keys also move the selection in the file list
