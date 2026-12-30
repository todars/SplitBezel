# SplitBezel

[日本語](README.ja.md)

An unofficial visual overlay editor for **LiveSplit** and **OBS Studio** (Windows). Arrange your timer, splits, and run stats directly in a browser, then display them in OBS as a single Browser source.


<img width="960" height="540" alt="SplitBezel-Create-v4-960" src="https://github.com/user-attachments/assets/14f3d1c4-5589-4ea2-97d5-0955c90e2414" />

<img width="1583" height="893" alt="Celestial Astrolabe" src="https://github.com/user-attachments/assets/afe04a33-2602-4d09-be68-b993b280607e" />


## Quick Start

1. **Install the component**  
   Save your current LiveSplit layout as a backup, then close LiveSplit.  
   Extract the release ZIP and copy `LiveSplit.SplitBezel.dll` into LiveSplit's `Components` folder. Place `SplitBezel-Only.lsl` anywhere convenient.
2. **Open in LiveSplit**  
   Launch LiveSplit, right-click and choose **Open Splits** (your `.lss` file), then **Open Layout** and select `SplitBezel-Only.lsl`. Alternatively, open **Edit Layout → + → Other → SplitBezel** to add it to your existing layout.  
   Keep LiveSplit running with SplitBezel added to your layout during your run. No separate web server is required.
3. **Edit and apply to OBS**  
   Open `http://127.0.0.1:18478/editor` in a browser on the same PC as LiveSplit (the `Classic` layout loads on first launch).  
   Customize your layout as desired, then click **Apply to OBS**.
4. **Add to OBS Studio**  
   Add a **Browser** source, uncheck **Local file**, and set:
   - **URL:** `http://127.0.0.1:18478/`
   - **Width / Height:** Match the canvas size shown in **OBS Setup** (default: `1920` × `1080`). For `4:3` layouts, the canvas size and the game frame size are separate.
5. **Arrange OBS source order (top to bottom)**
   1. SplitBezel Browser source
   2. Game capture — align its top-left position and size to the X, Y, width, and height shown in the editor.

> **Note:** The preview backdrop, instructions, coordinates, and editor guides are not rendered in OBS. Game footage is captured by OBS itself. Once applied, you can close the editor tab.

## Features

- **Visual layout editor in your browser** — Drag, snap, resize, and group elements with live or sample data.
- **5 built-in layouts** — `Classic` (default), `4:3`, `Sample 1`, `Sample 2`, and `Sample 3`, plus blank canvas creation from the header.
- **Customizable styling** — Shared colors and styles, borders, corner ornaments, dividers, text variables, and per-layout Subsplits marker hiding.
- **Bilingual editor UI** — Automatic (Japanese/English based on browser language) or manual switch. Overlay output text is not translated.
- **Optional external input display** — Does not directly read standard PC controllers; requires a separate external sender tool supporting the protocol (not bundled, off by default). See [InputProtocol.md](InputProtocol.md) for the specification.

<!-- Gallery: Drag and drop showcase screenshots here (e.g., Celestial Astrolabe, Dark Telemetry, etc.) -->

## Notes

- **World Record (WR):** WR is **not** fetched automatically by default. When a `No WR set` notice appears, open **Category & Records** and enter the time and WR holder manually.
- **External input:** Disabled by default. SplitBezel cannot directly read controllers connected to your PC; a separate external sender tool supporting the protocol is required (not bundled). A compatible InputDisplay may be distributed separately in the future. Even when off, input elements in a layout keep their reserved space and do not automatically collapse.
- **Camera frame (`Sample 3`):** The Camera panel is opaque, not transparent. If you use a camera, place your camera source **above** the Browser source in OBS and align it inside the frame.
- **Sample data:** Preview game names, split names, and records are fictional.

---

<summary><strong>Editor Guide</strong></summary>

### Preview & Data
- **Live data** follows your active LiveSplit run (shown as **Connected** while linked).
- Switching to **Sample**, opening a `.lss` file with **Open Splits**, toggling **RTA / IGT**, or picking a split are for display preview only—please note that they do not change the file loaded in LiveSplit. While connected to live data, **Open Splits** is hidden; click **Connected** first to pause live tracking.
- Use **Preview** to hide the editor controls and **Check transparency** for a checkerboard background. Press `Esc` to return to editing.

### Library & Layouts
- Create a blank layout from the header.
- The library includes `Classic`, `4:3`, `Sample 1`, `Sample 2`, and `Sample 3`, along with your saved layouts and reusable components.
- Applying a built-in layout or component can be undone (`Ctrl+Z`). Opening a saved layout switches the undo history, so save unsaved changes first.


<img width="1593" height="898" alt="Bright Minimal" src="https://github.com/user-attachments/assets/61abe72c-c2cd-424b-b2c0-8ff3c2539d53" />

<img width="1580" height="872" alt="Dark Blue" src="https://github.com/user-attachments/assets/77823f8f-2ac0-4941-a369-9989f93a6699" />


### Canvas & Shortcuts
- Use the left panel to inspect and select parent/child layers, and the center canvas to add, move, and resize elements.
- Free-placed elements snap to edges, centers, and the grid. Hold `Alt` to temporarily disable snapping and prevent dropping into groups.
- Horizontal and vertical groups arrange children using modes such as fixed size and fill remaining space.

| Shortcut | Action |
| :--- | :--- |
| `Arrow keys` | Move free-placed element by `1 px` |
| `Shift` + `Arrow keys` | Move free-placed element by `10 px` |
| `Alt` (while dragging) | Temporarily disable snap / group insertion |
| `H` | Toggle selection frame and guides |
| `Ctrl+Z` / `Ctrl+Y` | Undo / Redo |
| `Esc` | Exit preview |

### Inspector & Splits
- The right panel switches between **Content**, **Layout**, **Design**, and **Details** depending on the selected item.
- Keep an eye on **When hidden → Keep space** and **Lock** options. Editing shared colors or styles updates every element referencing them.
- Text variables are replaced only when variable expansion is turned on.
- Use **Check Layout** to spot tight areas or other notices.
- **Splits:** Configure visible row count, auto-follow, pinning the last split, column widths, padding, and alignment. **Bottom Divider** draws a line under the *last visible row* (off by default), independent of the last-split top divider and outer element border.
- **Hide Subsplits markers (entire layout):** Configured per layout (on by default for the 5 built-in layouts and new blank layouts). It hides leading `{Section}` prefixes and `-` markers for display only without modifying your `.lss` file. Collapsing/expanding sections is not supported.

### Category & Records / Settings
- **Category & Records:** Set game/category aliases, WR, and WR holder (optional configuration files for auto-fetching are not bundled).
- **Settings:** Switch editor language (Auto / 日本語 / English, saved per browser) and toggle external input reception (per PC, off by default). The editor's input demo is for preview only.

---

<details>
<summary><strong>Saving, Backup & Updating</strong></summary>

SplitBezel stores data in two separate places: **inside your browser** (your list of saved layouts) and **in a PC folder** (the single layout currently shown in OBS).

### Save vs. Apply to OBS
- **Save Layout / Save As** saves your working layout inside your browser (use **Revert** to go back one step). **Saving alone does not change what appears in OBS.**
- **Apply to OBS** saves to your browser and updates the data used by the OBS output. Even when it reports success, OBS rendering and recording status are not verified automatically—always check your OBS screen directly.
- Applying may fail if a layout has insufficient space or if the data exceeds roughly 1.5 MB (`1,500,000` bytes).

### Backup & Moving to Another PC
- Clearing your browser's site data will also delete the saved layout list stored in that browser. Always back up your layouts beforehand.
- To back up, use **File → Export with Images** for each layout you want to keep (a standard JSON export does not include image files).
- On another PC, load the exported file via **Open JSON**, choose **Save As**, verify the look, and click **Apply to OBS**.

### Before Updating
1. Export any layouts you want to keep using **File → Export with Images**.
2. Close the editor tab and LiveSplit.
3. As a precaution, copy the following folder and files to a safe location:
   - The entire `%LOCALAPPDATA%\SplitBezel\8` folder (holds the layout currently applied to OBS, assets, and settings)
   - Your active `LiveSplit.SplitBezel.dll`, `.lsl`, and `.lss` files

> **Note:** Even if you run a separate copy of LiveSplit from another folder, it shares `%LOCALAPPDATA%\SplitBezel\8`. This folder alone does not restore layouts saved inside your browser, so be sure to complete step 1 as well.

### Rolling Back & Uninstalling
- **Roll back:** Back up your current files first. Close LiveSplit, then restore the older DLL, `.lsl`, and (if needed) your backed-up `%LOCALAPPDATA%\SplitBezel\8` folder. Older versions may not reproduce newer settings.
- **Uninstall:** Switch LiveSplit back to your original layout, close LiveSplit, and delete `LiveSplit.SplitBezel.dll` from `Components`.

</details>

<details>
<summary><strong>Troubleshooting</strong></summary>

- **Cannot connect to the editor or OBS source**  
  Check that `LiveSplit.SplitBezel.dll` is inside `Components`, SplitBezel is included in your active LiveSplit layout, port `18478` is not used by another application, and no duplicate SplitBezel instance is running.
- **Editor UI appears inside OBS**  
  Remove `/editor` from the end of the OBS Browser source URL. Use `http://127.0.0.1:18478/`.
- **Previously saved layouts are missing**  
  Use the same browser profile and always open `http://127.0.0.1:18478/editor`. `localhost` is not supported.
- **Multiple editor tabs conflict**  
  Export your current edits to a file, close the other editor tabs, and reload.
- **Connection lost / input stopped**  
  If the connection to LiveSplit is lost, the overlay retains its last display and resets external input to neutral after approximately 1.8 seconds. If only the external sender stops, input data older than 500 ms is discarded. Disconnection notices appear only in the editor. The overlay reconnects automatically when LiveSplit recovers.

</details>

<details>
<summary><strong>Building from Source</strong></summary>

### Requirements
- Windows with LiveSplit (tested with **LiveSplit 1.8.37**)
- Node.js
- Windows PowerShell and the .NET Framework C# compiler (`csc.exe`)
- `LiveSplit.Core.dll`, `UpdateManager.dll`, and `SpeedrunComSharp.dll` (provided by your LiveSplit installation)

### Build Command
```powershell
.\build.ps1 -LiveSplit "<path to folder containing LiveSplit.exe>"
```

This runs `node make.cjs` to generate `overlay.html` and embeds it into `LiveSplit.SplitBezel.dll`.  
Pass `-BuildMock` only during development if you want to compile the mock input sender (`tools/MockInput.cs`). No prebuilt mock executable is distributed.

</details>

## Requirements

- Windows
- LiveSplit (tested with `1.8.37`)
- OBS Studio
- A modern desktop web browser (for editing)

## Disclaimer & Support

This is a personal project developed with AI assistance. Support and fixes are provided as time permits.  
When reporting an issue, please include your SplitBezel version and steps to reproduce, and avoid sharing personal information or local file paths.

## License

Copyright (c) 2026 todars

SplitBezel is licensed under the GNU General Public License, version 3 only (`GPL-3.0-only`).  
See [LICENSE](LICENSE) and [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
