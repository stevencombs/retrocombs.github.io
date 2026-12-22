# MEGA#Markdown v1.04: User's Manual

```
    **** MEGA#MARKDOWN V1.04 ****
 PUBLISHED BY RETROCOMBS MEDIA, LLC
  64K WORDS OF IDEAS FREE. READY.
```

Welcome, writer! You now own a word processor for the MEGA65 that writes Markdown, the plain-text format the whole web reads. Your text stays as simple characters (`#` for a heading, `*` for a list), so it opens anywhere: on a Mac, on GitHub, or in a blog. This manual shows you every key, menu and setting. Grab a coffee and settle in front of that keyboard.

Published by retroCombs Media, LLC. Copyright (C) 2027 retroCombs Media, LLC. MIT License.

---

## Chapter 1: Getting started

### 1.1 What you need

- A MEGA65 (ROM 920413 or newer), or Xemu on your computer with a MEGA65 ROM.
- `mega-markdown.d81` on the SD card (or `mega-markdown.prg` alone).
- For SD saves: a file such as `NOTES.MD` already on the SD card (see Chapter 6).

### 1.2 Loading

```
DLOAD "MEGA-MARKDOWN"
RUN
```

The **loading screen** appears: the MEGA65 rainbow stripes in red, orange, yellow, green, light blue and purple frame the title on both sides. Press any key (or wait a few seconds) and you're in the editor.

### 1.3 The screen

```
 File Edit Format View Prefs Help     ######  MEGA#Markdown     <- menu bar
 # My first note                                                <- your text
 * shopping                                                       (rows 1-23)
 * more shopping_
 MEGA#Markdown 1.04 NOTES.MD* Ln 3 Col 16 5 words 40 chars AS 26-NOV-2026 09:15
```

The last line is the **status bar**: the file name (a `*` means unsaved changes), line and column, word and character counts, the autosave indicator (`AS`, with the time of the last autosave), and the date and clock from the MEGA65's real-time clock. You can switch each item off in Preferences.

### 1.4 40 or 80 columns

Like the C128 core, **CAPS LOCK** picks the width: key down is 80 columns, key up is 40. You can also press CTRL+W, MEGA+4 or F7 at any time. Xemu doesn't pass CAPS LOCK through, so use CTRL+W there.

---

## Chapter 2: Typing and editing

- Type away. Lines wrap at whole words; only a word wider than the screen is split.
- **RETURN** starts a new line. **DEL** deletes to the left, **INST** deletes to the right, and **TAB** inserts 4 spaces.
- **Cursor keys** move, **HOME** goes to the start of the line, and **CLR** (SHIFT+HOME) jumps to the top.
- **MEGA+RIGHT** jumps to the start of the next word and **MEGA+LEFT** back to the start of the word (spaces, punctuation and line ends are skipped). **MEGA+DOWN** jumps to the end of the document and **MEGA+UP** to the top. (v1.01 used CTRL with the cursor keys; since v1.02 it is MEGA.)
- **Line numbers.** Turn on Prefs > Preferences..., **Line numbers** to see a 5-column gutter on the left: each line shows its number on its first row, and rows that are wrapped parts of the same line have a blank gutter. With the numbers on, text wraps at 75 columns (35 in 40 columns). Handy with **CTRL+G** (go to line).
- **Lists continue by themselves.** Start a line with `* `, `- `, `+ ` or `1. ` and press RETURN: the next marker appears (`2. ` follows `1. `). Press RETURN on an empty marker to end the list.

### 2.1 Selecting, copying and pasting

**The quick way (v1.03): hold SHIFT and press the cursor keys.** The selection starts where the cursor is and grows or shrinks as you move: SHIFT+RIGHT / SHIFT+LEFT a character at a time, SHIFT+DOWN / SHIFT+UP a row at a time. It shows in reverse, in yellow, and the status bar shows `SEL`. Press a cursor key **without** SHIFT and the selection goes away (the cursor moves as usual).

Use the **left SHIFT** key with LEFT and UP. The MEGA65 itself sends the LEFT and UP keys as "right SHIFT + RIGHT / DOWN", so right SHIFT + LEFT looks just like LEFT on its own and moves without selecting. Right SHIFT works with RIGHT and DOWN.

With text selected:

- **CTRL+C** copies, **CTRL+X** cuts, and **CTRL+V** pastes at the cursor (over the selection, if there is one).
- **DEL** (or INST) deletes it, and typing replaces it. Each is one undo step.
- Any **Format** item or shortcut (Chapter 3) wraps it, for example MEGA+B makes it `**bold**`.

**The Mark way:** put the cursor at one end and press **CTRL+K** (mark), then move to the other end with the cursor keys (no SHIFT needed; a Mark selection keeps growing with the plain cursor keys). Press CTRL+K again to drop it.

With nothing selected, copy and cut take the whole line. ESC clears a selection.

### 2.2 Undo and redo

**CTRL+Z** undoes and **CTRL+Y** redoes, up to 20 steps. Typing a word counts as one step.

### 2.3 Find, replace, go to

- **CTRL+F** finds text (any case). **CTRL+N** finds the next one.
- **CTRL+E** replaces: for each match, press Y (replace), N (skip), A (replace all) or ESC (stop).
- **CTRL+G** goes to a line number (`$` goes to the end).
- **CTRL+O** shows the **heading outline**. Pick a heading with UP/DOWN and press RETURN to jump there.

---

## Chapter 3: Menus and the mouse

Press **CTRL+P** (or MEGA+P), or click the menu bar with a 1351 mouse. LEFT/RIGHT switch menus, UP/DOWN move the yellow highlight bar, RETURN runs an item, and ESC closes. Items with a shortcut show it on the right; the little single-colour MEGA logo means "hold the MEGA key", and `^` means CTRL.

| Menu | Items |
|---|---|
| **File** | New, Open..., Save, Save as..., Save to floppy, Load from floppy, Save to SD card, Load from SD card, Quit |
| **Edit** | Undo, Redo, Mark selection, Cut, Copy, Paste, Find, Find next, Replace, Go to line |
| **Format** | Heading 1-3, Bold, Italic, Inline code, Code block, Bullet list, Numbered list, Blockquote, Link, Image, Horizontal rule, Task item (v1.04) |
| **View** | Preview, 80/40 columns, Heading outline |
| **Prefs** | Preferences..., Next theme |
| **Help** | Keys (a window with 3 pages; page 3 lists SHIFT selection and the Format shortcuts), About |

**Help** (CTRL+A / MEGA+A / F1, or Help > Keys) opens as a framed window over your text, like Preferences and the file selector: 44 columns wide and centred in 80-column mode (your text stays visible on both sides), the full width in 40-column mode. The window title shows the page (`HELP 1/3`, `HELP 2/3`, `HELP 3/3`); any key turns the page, and after page 3 the window closes and your text is drawn again as it was.

**Format** is handy: with a selection it wraps the text (`**bold**`) or adds a marker to each selected line. With no selection it inserts a template with the placeholder already selected, so just type over it.

### 3.1 Format shortcuts (v1.03)

Every Format item has a MEGA shortcut, shown on the right of the Format menu. Hold MEGA and press the key:

| Format item | Shortcut | What you get |
|---|---|---|
| Heading 1 / 2 / 3 | MEGA+1 / MEGA+2 / MEGA+3 | `# `, `## `, `### ` at the start of the line (each selected line) |
| Bold | MEGA+B | `**bold**` |
| Italic | MEGA+I | `*italic*` |
| Inline code | MEGA+T | `` `code` `` (T for typewriter text) |
| Code block | MEGA+M | a fenced block: ```` ``` ```` lines around the code (M for multi-line) |
| Bullet list | MEGA+* | `* ` at the start of each line |
| Numbered list | MEGA++ | `1. `, `2. `, ... on each line |
| Blockquote | MEGA+@ | `> ` at the start of each line |
| Link | MEGA+J | `[text](url)` |
| Image | MEGA+S | `![alt](image)` (S for snapshot) |
| Horizontal rule | MEGA+- | `---` on a line of its own, after a blank line |
| Task item (v1.04) | MEGA+5 | `- [ ] ` at the start of the line; on a task line it ticks `[x]` or unticks `[ ]` the box |

They do exactly what the menu item does, as one undo step, and wrap or prefix the selection if you have one. The other MEGA keys keep their jobs: MEGA+. still types `|` for tables, and the plain `*`, `+`, `@` and `-` keys still type those characters. (MEGA+0 gives the same key code as MEGA+1 on the MEGA65, so it also makes a Heading 1.)

### 3.2 Task lists (v1.04)

GitHub-style task lists are bullet lines with a box: `- [ ] to do` and `- [x] done` (`[X]` and the `*` and `+` bullets work too, and you can indent them under other list items). Press **MEGA+5** (or Format > Task item) on a line:

- a plain line gets `- [ ] ` in front of it;
- a bullet line (`- `, `* `, `+ `) gets `[ ] ` after its bullet;
- a task line ticks (`[ ]` becomes `[x]`) or unticks (`[x]` or `[X]` becomes `[ ]`).

With a selection, every selected line gets the same treatment. Each press is one undo step (CTRL+Z). In the editor a task is plain text, like every other Markdown mark; the Preview shows the boxes (Chapter 4).

With the mouse, click a menu title, then an item. Click in the text to move the cursor there.

---

## Chapter 4: Preview

**CTRL+U** shows your document the way it will look: headings in rainbow colours (no `#`) with rules under them, **bold**, *italic*, `code`, links (underlined, with the URL hidden), bullets and nested lists, quotes with purple bars, fenced code blocks, `[IMG: ...]` placeholders, horizontal rules and task lists (v1.04): an open task shows a yellow box with a hole in place of `- [ ]`, a done task a green box with an x in place of `- [x]`.

UP/DOWN scroll a row, LEFT/RIGHT scroll a page, HOME (or MEGA+UP) goes to the top, CLR (or MEGA+DOWN) goes to the end, MEGA+LEFT/RIGHT page up / down, CTRL+W switches 40/80, **P** (or CTRL+P) opens the Preferences window over the preview, and ESC goes back to editing. Preview has its own theme (see Chapter 5).

---

## Chapter 5: Preferences

Choose **Prefs > Preferences...** (or press **P** in the preview). Preferences opens as a framed window on top of your text or the preview, so you can still see it around the window. UP/DOWN pick a setting, LEFT/RIGHT (or RETURN or SPACE) change it, and ESC closes the window and puts your screen back. Change the editor theme over the editor (or the preview theme over the preview) and the colours behind the window change at once; the status bar items change live too.

| Setting | Choices | Default |
|---|---|---|
| Editor theme | Classic MEGA65 Blue, Dark Charcoal, Retro Amber, Retro Green | Classic MEGA65 Blue |
| Preview theme | the same four | Classic MEGA65 Blue |
| Line endings | LF, CRLF | LF |
| Autosave | On, Off | On |
| Autosave every | 1-30 minutes | 5 min |
| SID sounds | On, Off (menu click, typing tick, save chime) | On |
| Loading screen | On, Off | On |
| Status: date / clock / counts / line/col / filename / autosave | On, Off each | all On |
| Line numbers | On, Off (5-column gutter on the left, live behind the window) | Off |
| Save preferences (MM.CFG, floppy) | press RETURN | - |

**Themes.** Classic MEGA65 Blue is the MEGA65 start screen: blue background, white text and the rainbow stripes. Dark Charcoal is easy on the eyes late at night. Retro Amber and Retro Green bring back the glow of a 1980s monochrome monitor. **Prefs > Next theme** cycles through them without opening the dialog.

**Line endings.** LF is the Mac, Linux and web standard. Pick CRLF if your text goes to Windows tools. MEGA#Markdown always removes CR characters when it loads a file, so both kinds open cleanly.

**Saving your settings.** Choose *Save preferences* to write `MM.CFG` to the floppy in drive 8. MEGA#Markdown reads it every time it starts. With no `MM.CFG`, it uses the defaults.

---

## Chapter 6: Files: floppy and SD card

### 6.1 Open, Save, Save as, New

- **File > Open...**: press F for the floppy or S for the SD card. The file list opens in a framed window over your text (like Preferences), with the drive and the `[.md only: On/Off]` setting at the top, `.md` files highlighted, and the keys at the bottom of the window. Your text stays visible around it, and it comes back as it was when you press ESC or pick a file. Choose one with UP/DOWN and RETURN. Press **M** to show only `.md` files (the header shows `[.md only: On]`); press M again for all files. The setting stays until you quit.
- **File > Save**: saves to the file and drive you last used.
- **File > Save as...**: pick a drive, then a file to overwrite. On the floppy, press **N** to type a new name.
- **File > New**: starts an empty `UNTITLED.MD`.
- Shortcuts that skip the file window: CTRL+D / CTRL+L (floppy save/load) and CTRL+B / CTRL+R (SD save/load).

### 6.2 Unsaved changes

If your text has unsaved changes, New, Open and Quit ask first:

```
UNSAVED CHANGES: [S]AVE  [D]ISCARD  [C]ANCEL
```

S saves, then goes on. D throws away the changes. C (or ESC) takes you back to your text.

### 6.3 The SD card rule

The MEGA65 SD card DOS can overwrite a file but can't create one or make it longer yet. So, before you save to the SD card, put a big enough file there, for example a 64 KB `NOTES.MD` made on a Mac:

```
printf '%65536s' '' > NOTES.MD
```

MEGA#Markdown fills the unused end with spaces and trims them again on load. The floppy (or a D81 image) has no such rule.

---

## Chapter 7: Autosave and crash recovery

When autosave is on and your text has unsaved changes, MEGA#Markdown copies it to Attic RAM at the interval you chose. The status bar shows `AS 09:20` with the time of the last copy. If the computer locks up and you have to reset, load MEGA#Markdown again. It asks:

```
RECOVER 1234 BYTES FROM LAST TIME? Y/N
```

Press Y and your text is back (still marked unsaved, so save it soon). Saving, loading, New and Quit tell the recovery copy it isn't needed any more.

Note: Attic RAM survives a reset but not switching the power off. The Freezer doesn't save it either.

---

## Chapter 8: Freezer slots

MEGA#Markdown is one `.prg`, so it fits in a Freezer slot:

1. Load and RUN it.
2. Hold RESTORE to open the Freezer, pick a slot and save the state.
3. Next time, resume that slot from the Freezer and start writing straight away.

---

## Chapter 9: Quitting

ESC, CTRL+Q or RUN/STOP quits to BASIC 65. ESC first clears a selection. Unsaved text gets the Save / Discard / Cancel prompt.

---

## Chapter 10: Troubleshooting

| You see | What to do |
|---|---|
| `DISK: NO DRIVE 8 (MOUNT A D81)` | Mount a D81 as drive 8 (Xemu: `-8 file.d81`, or the Freezer's disk menu on a MEGA65). |
| `SD: FILE MISSING` | Put the file on the SD card first (Chapter 6.3). |
| `SD: FILE IS 0 BYTES, MAKE IT 64KB` or `SD: FILE ... B, TEXT ... B` | The SD file is too small. Make it bigger (64 KB works for most notes). |
| `SD WRITE ERR $xx` | The SD DOS refused the write. Note the code and check the card. |
| Function keys do nothing on a Mac | macOS uses F1-F12 for brightness and media. Hold fn, or use the CTRL shortcuts. |
| CAPS LOCK doesn't switch 40/80 in Xemu | Use CTRL+W. |
| Status bar shows an odd date | Set the MEGA65 clock in the Configure utility. |
| The typing tick is too much | Prefs > Preferences..., SID sounds: Off, then Save preferences. |
| A file is missing from Open | The `.md only` filter may be on: press M in the file list. |
| SHIFT+LEFT or SHIFT+UP moves without selecting | Use the left SHIFT key (Chapter 2.1). |

Happy writing! From all of us at retroCombs Media, LLC.

If you enjoy MEGA#Markdown: 🙏 Tip me on PayPal: https://paypal.me/stevencombs
