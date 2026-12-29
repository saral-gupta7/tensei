<p align="center"><img src="assets/icon.svg" width="104" alt="Tensei icon" /></p>

<h1 align="center">Tensei</h1>

<p align="center">
  A fast PDF reader for the Mac that you can write on, worked with Vim’s keys.<br />
  Written in <a href="https://github.com/anomalyco/blood">Blood</a>, beside Atelier and Kuro.
</p>

<p align="center">
  <a href="https://tensei.srlgpta.xyz"><b>Website</b></a> ·
  <a href="https://github.com/saral-gupta7/tensei/releases/latest/download/tensei-macos-arm64.dmg"><b>Download for Mac</b></a> (3 MB, Apple silicon, macOS 15)
</p>

![Reading, with the contents beside the page](design/screens/read.jpg)

## What it does

- **Read.** Scroll, jump, search, follow links by letters, trim margins, one page, two, or all in a row. It remembers where you were, and reads a file again when it changes on disk.
- **Mark.** Take the highlighter with `s` or its button and pull it over the words, or over any part of a page that has none. Underline, strike out and comment. Draw with a pen, a thin arrow or a frame, or write on the page. Other readers can open and change these marks.
- **Write.** Text goes straight onto the page: press where it is to begin, and type. `Enter` begins a new line, and `Esc` or a press elsewhere is the end of it. Pull a corner to make the letters larger or smaller. Press twice on text to write in it again, also once it is saved. Forms are filled in the same way.
- **Sign.** Draw a signature or take it from a photo, whose paper is removed. It is a picture, not a certificate.
- **Pictures.** Drop one on the page, paste it, or press `I` or the button. Move it with the pointer and pull a corner to size it. `c`, or a double press, crops it, and all of it stays at hand until you save. Once the file is saved it is part of the page.
- **Cover for good.** `X` takes the words out of the file when you save. The page becomes a picture, with the other words still under it.
- **Pages.** Cut, copy, paste, turn, move and merge them.
- **Export.** PDF, pictures, text or notes. Choose how hard a PDF is pressed, or type the size it may have.
- **Capture.** `x` dims the window: drag over what you want, pull its edges until it is right, and `Enter` makes it a picture, with a ground, corners, a shadow, arrows, words and smears.
- **Find.** Home shows the folders with PDFs in them as tiles: `h` `j` `k` `l` and `Enter`, or a click. Typing finds any folder or PDF by its name, and `g/` finds words in every PDF of a folder.
- **Scans.** `go` reads their words, so that they can be found and copied.
- **Look.** 30 themes out of anime and fiction, a window of glass, and pages in the colours of the theme.

<table>
  <tr><td><img src="design/screens/mark.jpg" alt="Highlights and notes in a list" /></td><td><img src="design/screens/pages.jpg" alt="All pages, two of them chosen" /></td></tr>
  <tr><td><img src="design/screens/themes.jpg" alt="The themes" /></td><td><img src="design/screens/capture.jpg" alt="A part of a page on a ground" /></td></tr>
</table>

## Keys

`?` shows all of them, `:` finds any command by name.

| Reading | |
| --- | --- |
| `j` `k`, `⌃d` `⌃u`, `Space` | scroll, half a screen, a screen |
| `h` `l`, `gg` `G`, `42G`, `50%` | pages |
| `[[` `]]`, `⌃o` `⌃i`, `ma` `'a` | chapters, back and on, places of your own |
| `/` `n` `N`, `g/` | search here, in every PDF of the folder |
| `f`, `t`, `T` | links, contents, all pages |
| `+` `-`, `zw` `zp` `zt`, `c`, `r` | size, width, page, margins, layout, turn |
| `gi`, `ga`, `P`, `K` | theme’s colours, scroll by itself, present, dictionary |
| `⌘D` `⇧⌘D`, `H J K L`, `q` | splits, go to one, close |

| Marking | |
| --- | --- |
| `s` | the highlighter |
| `v`, then `w` `)` `}` | choose words |
| `s` `_` `-` `c` `y` `X` | highlight, underline, strike out, comment, copy, cover |
| `e`, then `m` `p` `A` `s` `i` `S` `X` | highlighter, pen, arrow, frame, words, signature, cover |
| `I`, `c` | put a picture on the page, crop it |
| `x` | capture a part of the page |
| `Tab`, `Space` | next field of a form, tick it |
| `gn`, `:notes` | marks in a list, or as Markdown |
| `u` `⌃r` `⌘S` | undo, redo, save |

| Files and pages | |
| --- | --- |
| in `T`: `x` `d` `y` `p` `r` | choose, cut, copy, paste, turn |
| `gx`, `:w <5M`, `:merge` | export, save no larger than that, put in another PDF |
| in the library: `O` `r` `d` | sort, rename, bin |
| `go` | read a scan |
| `qa` `@a` `.`, `:map` | record, play, once more, keys of your own |
| `gu`, `:update` | look for a newer Tensei, once more to put it in place, and once more to restart |

## Your files

Before Tensei changes a file for the first time it puts a copy away in `~/.local/state/tensei/originals`; `:restore` brings it back. If a size cannot be reached, the file stays as it was.

Your files never leave your Mac. Tensei goes online only to ask GitHub for the newest version, and only when you tell it to with `:update`. Say so and it downloads that version, checks it, and puts it in place of the one you have; `tensei --update` does the same from a terminal. It can look at every start; that is off until you turn it on in the settings.

A file with a password keeps it when saved, but the Mac’s own PDF writer locks with a 128-bit key, which is weaker than the 256 bits some files have.

Settings are in `⌘,`. Commands in `~/.config/tensei/tenseirc` are run at the start, such as `set theme laputa` or `map J <c-d>`.

## Build it

You need a Mac with Apple silicon, macOS 15 and Blood 0.0.19.

```sh
scripts/mac.sh                      # dist/Tensei.app and the .dmg
~/.blood/bin/blood test tenseiapp   # and tensei, and leaf
scripts/smoke.sh some.pdf           # tries the finished app, without a window
```

The app is not signed with an Apple certificate. The first time, allow it in System Settings, Privacy & Security. Updates that Tensei gets itself don’t ask again.

The letters are Geist and Newsreader, under the SIL Open Font License. The website is in `web/`: plain files, nothing to build.
