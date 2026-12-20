---
layout: post
title: 'ZX Spectrum Next KS2 to KS3: Motherboard Swap Step by Step'
date: '2026-12-20'
author: 'Steven B. Combs, Ph.D.'
email: 'steven@retrocombs.com'
permalink: zx-spectrum-next-ks2-to-ks3-swap
comments: yes
categories: [zxspectrum]
tags:
  - zxspectrum
  - zxspectrumnext
  - specnext
  - sinclair
  - fpga
  - nextzxos
  - raspberrypi
  - alpinenext
  - howto
  - companion
  - video
description: 'Step-by-step companion to my ZX Spectrum Next KS2 to KS3 motherboard swap: flashing AlpineNext for the Pi Zero, moving the CR2032, checking the daughterboard ribbon, updating System/Next 26.11a, and confirming the INFO screen.'
image:
  path: /images/posts/2026-12-20-zx-spectrum-next-ks2-to-ks3-swap.jpg
  width: 1280
  height: 720
  alt: 'Steven holding a ZX Spectrum Next motherboard, with NEW BOARD IN on the video thumbnail'
kind: how-to
---

On Sunday, Dec 13, 2026, at 2:00 PM ET, I went live and swapped the KS2 (Issue 4) motherboard in my ZX Spectrum Next for the KS3 (Issue 5) Upgrade Board. My Raspberry Pi Zero accelerator moved over with it. I'd been a little nervous about this one, mostly because of the keyboard ribbons, and it wasn't all smooth. Chat helped me through it, and at one point chat saved me from forgetting the battery.

This post is the text companion to the edited video. It follows the same order as the cut, from flashing the Pi card to the INFO screen at the end, with the steps, commands and small gotchas written out so you can follow along on your own bench.

- Edited video (17:58): [ZX Spectrum Next KS2 to KS3 motherboard swap](https://youtu.be/jtyReU0G55U)
- Full unedited livestream, with every question, detour and chat save: [Dec 13, 2026 livestream](https://youtube.com/live/dOTBrtZd_50)

![Steven holding a ZX Spectrum Next motherboard, with NEW BOARD IN on the video thumbnail](/images/posts/2026-12-20-zx-spectrum-next-ks2-to-ks3-swap.jpg)

## TABLE OF CONTENTS {#table-of-contents}

- [Affiliate Links](#affiliate-links)
- [Related Links](#related-links)
- [Companion YouTube Video](#companion-youtube-video)
- [Video Chapters](#video-chapters)
- [Which "Issue" Do I Have?](#which-issue-do-i-have)
- [Why Upgrade from KS2 to KS3?](#why-upgrade-from-ks2-to-ks3)
- [Before You Start: Tools, Downloads and Safety](#before-you-start-tools-downloads-and-safety)
- [Step-by-Step Swap Walkthrough](#step-by-step-swap-walkthrough)
- [Sources](#sources)
- [Conclusion](#conclusion)

## LINKS {#links}

### Affiliate Links {#affiliate-links}

- 🧠 [microSD Cards](https://amzn.to/3IYL3Kn)
- 🛒 [Fanttik Products (Amazon search)](https://link.amazon/B06MkXEaH)
- 🔋 [Duracell Everyday Power Lithium Coin Batteries (CR2032, 9 Count)](https://link.amazon/A0b6IMO3g)

Disclosure Statement: When you click on links to various merchants on this site and make a purchase, this can result in this site earning a commission. Affiliate programs and affiliations include, but are not limited to Amazon and the eBay Partner Network.
As an Amazon Associate I earn from qualifying purchases.

### Related Links {#related-links}

- 🖥️ [System/Next downloads (SpecNext)](https://www.specnext.com/latestdistro/)
- 🥧 [AlpineNext read-me](https://gitlab.com/thesmog358/tbblue/-/blob/master/AlpineNext/AlpineNext.md)
- 🔧 [How to disassemble your ZX Spectrum Next](https://specnext.dev/tutorials/how-to-disassemble-your-zx-spectrum-next/)
- 💾 [Extra cores instructions (QL, C64)](https://gitlab.com/thesmog358/tbblue/-/blob/master/docs/extracores/extracoresinstructions.txt)
- ❓ [SpecNext wiki FAQ](https://wiki.specnext.dev/FAQ)
- 💾 [Raspberry Pi Imager](https://www.raspberrypi.com/software/)
- 📜 [ZX Spectrum Next KS3 Quick Start](https://retrocombs.com/zx-spectrum-next-quick-start)
- 📜 [ZX Spectrum Next NextPi Install Guide](https://retrocombs.com/zx-spectrum-next-nextpi-install)
- 🔴 [Watch the full unedited livestream (Dec 13, 2026, 2:00 PM ET)](https://youtube.com/live/dOTBrtZd_50)
- 📀️ [Like workbench builds and tech projects? retroCombs Tech](https://www.youtube.com/@retrocombs-tech)

## COMPANION YOUTUBE VIDEO {#companion-youtube-video}

Title: 🕹️ ZX Spectrum Next KS2 to KS3: Motherboard Swap Step by Step

[ZX Spectrum Next KS2 to KS3 motherboard swap](https://youtu.be/jtyReU0G55U)

{% include youtube.html id="jtyReU0G55U" title="ZX Spectrum Next KS2 to KS3: Motherboard Swap Step by Step" duration="PT17M58S" cta="false" %}

{% include member-cta.html channel="retrocombs" %}

This video is the edited cut of my Dec 13, 2026 livestream. If you want to catch the next livestream live, become a channel member and join the conversation.

## VIDEO CHAPTERS {#video-chapters}

- 00:00 - The plan, and flashing AlpineNext for the Pi Zero
- 00:39 - KS2 baseline: core reset and the Pi Zero check
- 02:18 - Unboxing the KS3 and backing up its SD card
- 02:52 - Opening the case
- 04:18 - Keyboard ribbons and the Raspberry Pi Zero
- 05:41 - Chat saves the day: the CR2032 battery
- 06:00 - Pi Zero onto the KS3, and the keyboard ribbons
- 07:23 - Daughterboard and screws
- 09:18 - First power-on with the case open
- 09:52 - Closing the case
- 11:47 - Booting the KS3
- 12:18 - Building the update card
- 13:23 - Running install.bas
- 14:10 - Core update: holding U at boot
- 14:48 - The new boot menu
- 15:30 - Core selection: QL and C64 cores
- 17:08 - The INFO screen
- 17:36 - Sign-off

## WHICH "ISSUE" DO I HAVE? {#which-issue-do-i-have}

The word "Issue" gets used for two different things on the Next: the Kickstarter campaign and the mainboard revision. Here's how they line up:

- KS1 (2017) machines use the Issue 2 board.
- KS2 (2020), the campaign called "Issue 2," shipped the Issue 4 board. That's the machine I started with.
- KS3 (2025), the campaign called "Issue 3," uses a board that reports itself as Issue 5. That's the Upgrade Board in this video.

So in this post, "KS2" means my machine with the Issue 4 board, and "KS3" means the new Issue 5 board. The download page at SpecNext uses board numbers, so read the labels there carefully.

## WHY UPGRADE FROM KS2 TO KS3? {#why-upgrade-from-ks2-to-ks3}

The Upgrade Board is the Issue 5 mainboard plus its own daughterboard, made to fit inside the case of a KS1 or KS2 Next. The Kickstarter FAQ recommends the upgrade board with daughterboard tier for those owners, and says the "Just the Board" option is a different layout that won't fit inside the Next's case.

Here's what the official Issue 3 Kickstarter FAQ lists as new on the Issue 5:

- A larger FPGA, "almost 3X the size of the Issue 2 Next."
- An extra SD card slot, "so the Issue 3 has two drives available to the OS."
- +3 disk signals routed to the expansion port.
- A VGA port upgraded to support more colors.
- Licensed Sinclair QL and Commodore 64 cores.

The KS3 also has 4 MB of RAM, compared with 2 MB on the KS2. After the update, my INFO screen showed 4096K. There's also more memory for the new cores, and the KS3-Extras games come on the shipped card.

To be fair about it, a lot of the software in this upgrade also comes to the KS2, including core 3.03.03, NextZXOS v2.10a, firmware 1.46 and AlpineNext for the Pi Zero. And the FAQ is clear that older Nexts aren't obsolete: "Never, the Next Issue 3 remains fully compatible with the KS1 and KS2." For me, the bigger FPGA, the extra memory, the second drive and the new cores made it worth doing, and doing it live with you made it more fun.

## BEFORE YOU START: TOOLS, DOWNLOADS AND SAFETY {#before-you-start-tools-downloads-and-safety}

### Downloads

Get these from the [System/Next downloads page](https://www.specnext.com/latestdistro/) and keep them in one folder on your computer. I keep mine in a KS3 folder on my Mac.

- `install.bas`, labeled "For Issue 5 (KS3) users"
- `updater.bas`, labeled "For Issue 5 (KS3) users"
- `sn-update-26.11a.dsu`, the differential update marked "(recommended)"
- `alpinenext-0.5.8-2026-11-09.xz`, the Pi Zero image under "Other downloads"

System/Next 26.11a is NextZXOS v2.10a, core 3.03.03 and firmware 1.46. Check the page when you download, in case something newer is out, and check the file checksums against the page if you want to be sure the downloads are good.

### Tools and parts

- A Phillips screwdriver, used by hand ([Fanttik Products](https://link.amazon/B06MkXEaH))
- Labeled dishes or a tray for the screws
- An anti-static strap, or a habit of touching grounded metal
- A small flathead screwdriver, to lift the daughterboard ribbon latch
- A soft mat to lay the Next face down on
- Your computer with an SD card reader
- A new microSD card for the Pi Zero. SpecNext asks for a 16 GB card. I used a spare 32 GB card.
- A spare SD card for the update card. I reused the old 16 GB card from my Pi Zero.
- A CR2032 battery, if your KS2 doesn't have one to move over. The KS3 doesn't come with one. [Duracell Everyday Power Lithium Coin Batteries (CR2032, 9 Count)](https://link.amazon/A0b6IMO3g)

### Safety rules

- Power off and unplug every cable, HDMI included, before you open the case. Some TVs keep the Next powered through the HDMI cable.
- Ground yourself. Hold boards by their edges, and keep the new board in its anti-static bag until it goes in.
- Treat the ribbons gently. Grip each one at the connector and pull straight, and never pull on the film.
- Use a hand screwdriver only. The plastic posts can strip, and a powered driver makes that easy.
- Use the original Next power supply.
- Never cut power during the update or the core flash.
- Don't put any SD card into the machine until you've checked that the daughterboard ribbon is centered on both ends. A ribbon that has slipped can damage the cards.

### Back up the KS3's shipped SD card first

Before anything else, copy the whole shipped KS3 card to your computer. That card holds the KS3-Extras games, the Sinclair QL and C64 core files, and the `AlpineNext` folder. If something goes wrong during the update, your backup is how you get those files back. Keep the C64 files private and never share them, because they include the licensed ROMs the C64 core needs.

## STEP-BY-STEP SWAP WALKTHROUGH {#step-by-step-swap-walkthrough}

### 1. The plan, and flashing AlpineNext for the Pi Zero (00:00)

The plan was bigger than one motherboard. The Pi Zero had to come over too, and its software had changed: System/Next 26.11a moves the Pi Zero from NextPi to AlpineNext 0.5.8. I had every file downloaded and ready before I started.

On my Mac, in Raspberry Pi Imager:

1. Under **Device**, choose **Raspberry Pi Zero**, not Zero 2. The Pi Zero 2 series isn't supported.
2. Under **OS**, choose **Use custom** and pick the `.xz` file.
3. Under **Storage**, pick the new microSD card. Keep "Exclude system drives" ticked so you can't pick your Mac's own drive by mistake.
4. Choose **Write**, confirm the erase, and let Imager verify the card.
5. Eject the card in Finder before you pull it out.

Why flash a new card at all? As I said on the bench, we didn't know if the old card had the latest software, so flashing a new one meant we knew. It also kept my old NextPi card untouched as a fallback.

### 2. KS2 baseline: core reset and the Pi Zero check (00:39)

Before taking anything apart, I wanted a "before" picture of the KS2.

When I powered it on, the wrong core was loaded, so I turned it off and held **C** at boot to pick the right one. The menu showed NextZXOS v2.09.

Then I checked the Pi Zero from the NextZXOS command line:

1. Type `.pisend -q` and press ENTER. It answered "Connected OK!", which means the Next can talk to the Pi.
2. Type `.piver -p` and press ENTER. Mine read 1.92D, the old NextPi software.

Run `.pisend -q` first. The version command won't answer until that first command has started the connection.

### 3. Unboxing the KS3 and backing up its SD card (02:18)

The Upgrade Board came with the system microSD card already in the board. The bigger Artix-7 FPGA is the reason this board can run the QL and C64 cores. There was no battery in the box, which matters later.

![The new ZX Spectrum Next KS3 board on the work mat, with its SD card alongside.](/images/posts/2026-12-20-zx-spectrum-next-ks2-to-ks3-swap/ks3-unboxing.webp)

I pulled the shipped card, put it in my Mac's reader, and copied everything into a new backup folder on my Mac desktop. Then I had a look around the card: the KS3-Extras games, such as Captain SquareJaw, and the `machines` folder with the QL core.

### 4. Opening the case (02:52)

1. Power off, and unplug the power supply and every cable.
2. Lay the Next face down on a soft mat.
3. Remove the six bottom-plate screws. Some hide under the feet, so fold the feet open.
4. Remove the board screws.

One of the screws fought back on the way out. Here's a tip from the bench: two of the posts have metal bushings, and the rest are self-tapping into plastic. Go gently on the plastic ones so you don't strip them.

### 5. Keyboard ribbons and the Raspberry Pi Zero (04:18)

This is the part that scares me. The ribbons are fragile, so I went slowly.

![Inside the opened Next case: the KS2 board, two keyboard ribbon cables and the Raspberry Pi Zero.](/images/posts/2026-12-20-zx-spectrum-next-ks2-to-ks3-swap/ks2-ribbons-pizero.webp)

1. Lift the daughterboard ribbon latch with a small flathead screwdriver to free that ribbon.
2. Pull the keyboard ribbons straight out, gently. On the stream I rocked the first one out slowly, then did the small one.
3. Swap the Pi Zero's old 16 GB card for the new AlpineNext card.
4. Work the Pi Zero off its header slowly, so the header pins don't bend. Mine was seated on there tightly, and I'd soldered its header myself, so I took my time. It's a Raspberry Pi Zero W v1.1.

### 6. Chat saves the day: the CR2032 battery (05:41)

Then chat caught something I'd missed: "Don't forget the battery." Thank you, chat!

![Fitting the CR2032 coin battery into its holder on the KS3 board.](/images/posts/2026-12-20-zx-spectrum-next-ks2-to-ks3-swap/ks3-pizero-battery.webp)

The KS3 doesn't come with a CR2032, and without one the clock resets when you power off, unless Wi-Fi sets the time. I popped the CR2032 out of the old KS2 board and slid it under the clip on the KS3. It's much easier to do while the case is still open, so don't skip it.

### 7. Pi Zero onto the KS3, and the keyboard ribbons (06:00)

1. Fit the Pi Zero before the keyboard ribbons go back on. Once the ribbons are in, it's hard to reach.
2. The Pi only fits one way, with the USB ports pointing out.
3. Line up the pins carefully and press down slowly.
4. Reconnect the keyboard ribbons. They tuck in behind the board, so seat each one straight and fully home, with no creases.

### 8. Daughterboard and screws (07:23)

![Connecting the daughterboard ribbon cable on the KS3, with the Pi Zero mounted below.](/images/posts/2026-12-20-zx-spectrum-next-ks2-to-ks3-swap/ks3-daughterboard-ribbon.webp)

1. Connect the daughterboard ribbon. It lays on and slides in. At one point I thought it looked crooked, so I checked it again.
2. **Stop and check the daughterboard ribbon.** Make sure it's centered on both ends, on the mainboard and on the daughterboard, before any SD card goes in. Kickstarter Update #40 says vibration in transit made this ribbon slip slightly on about 17 to 20 percent of machines, and a slipped ribbon can damage any card you put in.
3. Check that the SD card, the battery and the Raspberry Pi are all in place.
4. Seat the daughterboard. The DB9 connectors should sit into place, and the side buttons should line up so they work.
5. Screw the boards down by hand, hand-tight.

One screw lesson: the two holes with the metal bushings are for the case's external screws, the ones that go through to the case when the bottom goes back on. Don't make the mistake I almost made and use those screws on the board.

### 9. First power-on with the case open (09:18)

With the case still open, I connected HDMI and the original Next power supply, and powered on. The Next's test card came up. Testing with the case open means that if something is wrong, you can fix it without taking the case apart again.

![First power-on test card after the KS3 swap.](/images/posts/2026-12-20-zx-spectrum-next-ks2-to-ks3-swap/ks3-open-case-test.webp)

### 10. Closing the case (09:52)

Once the test card showed, I powered off, closed the case and put the bottom screws back in, hand-tight.

### 11. Booting the KS3 (11:47)

The NextZXOS welcome screen came up, and **BREAK** took me back to the menu. Then I checked the Pi again with `.pisend -q`, then `.piver -p`. This time it read 0.5.8, so AlpineNext was talking to the Next.

To make sure everything was working, I opened the Browser, went into the KS3-Extras folder and played Captain SquareJaw. It ran well.

I also tried the C64 core before the update. I turned the Next off, held **C** at boot and chose C64. The first try said "No ROM cartridge found," so I power-cycled it, and the second try reached the READY prompt.

### 12. Building the update card (12:18)

The update comes from a separate card in the external slot.

1. Put a spare SD card in the reader. My card wouldn't show up on the Mac at first, and after some head-scratching I found the adapter was empty. It's an easy one to miss.
2. On the Mac, open Disk Utility, select the card, and choose **Erase**. Set the format to **MS-DOS (FAT)** and the scheme to **Master Boot Record**. I named mine ZX NEXT.
3. Copy `install.bas`, `updater.bas` and `sn-update-26.11a.dsu` to the top level (root) of the card.
4. Eject the card in Finder, then put it in the Next's external slot.

The update card shouldn't already be a System/Next card, and it shouldn't have `TBBLUE.FW` at its top level. The Next doesn't read exFAT or NTFS, which is why the FAT format matters.

### 13. Running install.bas (13:23)

1. Power on, and at the NextZXOS menu choose **Browser**.
2. Press **D** to change drive, and pick the update card.
3. Move to `install.bas` and press ENTER.
4. Press **Y** to confirm. The screen shows "Update from D:/sn-update-26.11a.dsu".
5. Press **C**, and wait. Don't interrupt it.
6. Mine took about 14 minutes. When it finished, I pressed any key to reset.

Chat reminded me what comes next: hold **U** at boot to update the core.

### 14. Core update: holding U at boot (14:10)

The new boot screen looked much nicer, with the firmware and core versions on it. I held **U** at boot, and the updater showed "Board Id ZX Next Issue 5" and version 3.03.03 while it verified the checksum. I answered **Y** and let it finish. Never cut the power while it flashes.

![The ZX Spectrum Next core updater screen for ZX Next Issue 5, version 3.03.03.](/images/posts/2026-12-20-zx-spectrum-next-ks2-to-ks3-swap/ks3-core-update.webp)

When it was done: "We are upgraded."

### 15. The new boot menu (14:48)

After the update, my Next showed NextZXOS 2.10a, core 3.03.03 and firmware 1.46. The new Select Personality list offers more choices, such as 48K, 128K, +2, +3e, the Looking Glass ROM and Timex. It's a much cleaner screen.

### 16. Core selection: QL and C64 cores (15:30)

The new Select Core menu shows the ZX Spectrum Next, the Commodore 64 and the Sinclair QL, and you can update cores right from that menu. I updated the Sinclair QL core, then the C64 core. As I said on the stream, it's a huge quality-of-life upgrade.

![The new Select Core menu showing the Sinclair QL core.](/images/posts/2026-12-20-zx-spectrum-next-ks2-to-ks3-swap/ks3-core-menu.webp)

### 17. The INFO screen (17:08)

Hold **I** at boot for the INFO screen. Mine showed ZX Spectrum Next (KS3), the A35T FPGA, 4096K, the RTC, the ESP and the Pi Zero, and it listed both the internal and external SD cards. It's a quick way to confirm the new board, the memory, the Pi and both drives in one place.

![The Info screen showing ZX Spectrum Next (KS3), A35T FPGA and 4096K.](/images/posts/2026-12-20-zx-spectrum-next-ks2-to-ks3-swap/ks3-info-screen.webp)

### 18. Sign-off (17:36)

That's the swap, start to finish.

## SOURCES {#sources}

- [SpecNext, latest System/Next distribution](https://www.specnext.com/latestdistro/)
- [AlpineNext read-me](https://gitlab.com/thesmog358/tbblue/-/blob/master/AlpineNext/AlpineNext.md)
- [SpecNext Developer HQ, how to disassemble your ZX Spectrum Next](https://specnext.dev/tutorials/how-to-disassemble-your-zx-spectrum-next/)
- [SpecNext wiki FAQ](https://wiki.specnext.dev/FAQ)
- [Kickstarter Update #40 (daughterboard ribbon check)](https://www.kickstarter.com/projects/spectrumnext/zx-spectrum-next-issue-3-0/posts/4869093)
- [Issue 3 Kickstarter FAQ](https://www.kickstarter.com/projects/spectrumnext/zx-spectrum-next-issue-3-0/faqs)
- [My ZX Spectrum Next KS3 Quick Start](https://retrocombs.com/zx-spectrum-next-quick-start)

## CONCLUSION {#conclusion}

That's the KS2 to KS3 motherboard swap, from a fresh AlpineNext card for the Pi Zero to the INFO screen showing the new board, 4096K and both SD cards. It took patience with the ribbons, a battery rescue from chat, and an empty card adapter that fooled me for a few minutes. I hope this post makes your own swap go a little smoother.

Have you swapped your KS2 board for a KS3 yet? Tell me how it went in the comments below.

The retroCombs user's group is open. PET is a thank-you with no Discord. VIC-20 and up gets Discord plus the saved show files. C128 and MEGA≡65 (Producer and Exec) get the Disk Mag with the stream's files. Come on in. No pressure, the door's open. [Join the channel](https://www.youtube.com/@retroCombs/join).

If this post saved you some time, you can [leave a tip on PayPal](https://paypal.me/stevencombs).

That's it for me. retroCombs, OUT!
