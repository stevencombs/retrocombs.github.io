---
layout: post
title: 'Heartbeat Soundtracker: Compose SID Music on the C64 Ultimate'
seo_title: 'Heartbeat Soundtracker on the C64 Ultimate: Tips and Setup'
date: 2027-01-02 06:00:00 -0500
author: 'Steven B. Combs, Ph.D.'
email: 'steven@retrocombs.com'
permalink: heartbeat-soundtracker-c64-ultimate
comments: yes
categories: [commodore]
tags:
  - heartbeat-soundtracker
  - c64-ultimate
  - commodore-64
  - sid
  - music
  - tracker
  - tutorial
  - companion
  - video
description: 'Companion to my Heartbeat Soundtracker tutorial on the Commodore 64 Ultimate: the history of the tracker and its creator, how the SID chip works, setup and composing tips, sample preparation, and corrections to the video.'
image:
  path: /images/posts/2026-12-29-heartbeat-soundtracker-c64-ultimate.jpg
  width: 1280
  height: 720
  alt: 'Steven wearing headphones and pointing at a Commodore 64 Ultimate, with the text SID TUNES!'
kind: companion
---

On Christmas Eve I sat down with my Commodore 64 Ultimate to write "Jingle Bells" in [Heartbeat Soundtracker](https://sites.google.com/view/heartbeatsoundtracker). A tracker looks a little intimidating the first time you open one, and I put notes on the wrong track more than once, but I got to the end with a melody, a bass line, percussion, and a very loud bell. This post is the companion to that video. Instead of going through the whole song again, I've gathered the background on the software and the SID chip, plus the shortcuts and setup tips from the documentation that I would have liked to know before I started.

<div class="disclosure" style="display: block; width: 100%; box-sizing: border-box; padding: 1rem 1.25rem; border-left: 4px solid #B51E18; background: rgba(128,128,128,0.12); margin: 0 0 1.5rem 0;">
<p style="margin: 0;"><strong>Disclosure Statement:</strong> Aleksi sent me a Composer's license. He also gave Heartbeat Soundtracker Gold licenses to my channel's Executive Producer members. The Collectors Edition Extras on the USB drive came from Aleksi as well. Some links in this post are affiliate links, so I may earn a commission at no extra cost to you. As an Amazon Associate I earn from qualifying purchases. The Commodore store link is a referral link.</p>
</div>

![Steven wearing headphones and pointing at a Commodore 64 Ultimate, with the text SID TUNES!](/images/posts/2026-12-29-heartbeat-soundtracker-c64-ultimate.jpg)

## TABLE OF CONTENTS {#table-of-contents}

- [Links](#links)
- [Affiliate Links](#affiliate-links)
- [Support the Blog and Channel](#support-the-blog-and-channel)
- [Companion YouTube Video](#companion-youtube-video)
- [Video Errata](#video-errata)
- [Background: Who Made Heartbeat Soundtracker](#background)
- [The SID Chip, Then and Now](#sid-chip)
- [The Commodore 64 Ultimate](#c64-ultimate)
- [Tracker Basics](#tracker-basics)
- [Tips and Tricks](#tips-and-tricks)
- [Working with Samples and Recording Your Music](#samples-and-recording)
- [Sources](#sources)
- [Conclusion](#conclusion)

## LINKS {#links}

### Video Mention Links {#video-mention-links}

- Heartbeat Soundtracker (official site and download): [Heartbeat Soundtracker](https://sites.google.com/view/heartbeatsoundtracker)
- Heartbeat Soundtracker licenses and sound packs: [Heartbeat Soundtracker on Ko-fi](https://ko-fi.com/heartbeatsoundtracker)
- Heartbeat Soundtracker V1.01: [CSDb](https://csdb.dk/release/?id=264667)
- Commodore 64 Ultimate (official page): [commodore.net/computer](https://commodore.net/computer/)
- Commodore's store: [Commodore's store](https://commodore.net/referral/?code=cvfDrS1fTQue&utm_source=referral_program)
- My modern tech channel: [@retrocombs-tech](https://www.youtube.com/@retrocombs-tech)

### Affiliate Links {#affiliate-links}

- Commodore 64 Ultimate: [Commodore's store](https://commodore.net/referral/?code=cvfDrS1fTQue&utm_source=referral_program)
- M-VAVE FM-1: [Amazon](https://link.amazon/A00TGkj58)
- microSD card: [Amazon Basics 128GB](https://link.amazon/B0iiPJJDr)
- USB flash drive: [Amazon Basics 128GB](https://link.amazon/B0gCG6a06)
- Speakers: [Edifier R1280DBs](https://link.amazon/B01Cfibzl)
- Headphone amplifier and mini-TOSLINK cable or adapter

### Related retroCombs Posts {#related-posts}

- [Cleaning a Dirty Commodore 64C and My Four-Drive C64 Setup](/commodore-64c-cleanup-setup)
- [Commodore Plus/4 User's Manual Chapter 8 - Making Sound and Music on the Plus/4](/plus4-9)
- [Sonic the Hedgehog on the MEGA≡65 with the Commodore 64 Core](/sonic-mega65-c64-core)
- [Ten THEC64 Tips](/ten-thec64-tips)

### Official Heartbeat and Commodore Resources {#official-resources}

- [Heartbeat Soundtracker FAQ (PDF)](https://drive.google.com/file/d/1YBu9qd2Q__1n2cSwlkbra7PkD_kR5Z9i/view?usp=share_link)
- [Heartbeat Soundtracker Quick Guide (PDF)](https://drive.google.com/file/d/1F2IexflRLp9gIelZvqOT1PDPc09ge1MX/view?usp=share_link)
- [Commodore Download Center: firmware and manuals](https://commodore.net/downloads)
- [High Voltage SID Collection](https://hvsc.c64.org/)

## SUPPORT THE BLOG AND CHANNEL {#support-the-blog-and-channel}

Check out the [supporters page](/supporters) to learn about my supporters and how you can join our community. If this post saved you some time, you can also [leave a tip](https://paypal.me/stevencombs).

## COMPANION YOUTUBE VIDEO {#companion-youtube-video}

Title: _🎼️ Compose SID Music on the C64 Ultimate: Heartbeat Soundtracker!_

{% include youtube.html id="thLzZqFary0" title="🎼️ Compose SID Music on the C64 Ultimate: Heartbeat Soundtracker!" upload_date="2026-12-29T21:00:19Z" duration="PT40M50S" cta="false" %}

If you'd like to see more of this kind of experimenting, you can [become a channel member](https://www.youtube.com/@retrocombs/join) and help me keep making retroCombs videos.

## VIDEO ERRATA {#video-errata}

As of December 29, 2026, I checked what I said in the video against the [official Heartbeat Soundtracker site](https://sites.google.com/view/heartbeatsoundtracker), its [FAQ](https://drive.google.com/file/d/1YBu9qd2Q__1n2cSwlkbra7PkD_kR5Z9i/view?usp=share_link), and its [Quick Guide](https://drive.google.com/file/d/1F2IexflRLp9gIelZvqOT1PDPc09ge1MX/view?usp=share_link). This video uses Heartbeat 1.01. In the shortcuts below, {% include cbm-key.html %} is the Commodore key.

- **Compatibility (0:29).** I said Heartbeat only works on the Commodore 64 Ultimate. It was designed for that machine, but the developer has also confirmed that it runs on the earlier Ultimate 64 Elite and Ultimate 64 Elite-II from Gideon's Logic, possibly with some manual configuration. It doesn't run on an original C64 or on the MEGA≡65.
- **The free download (1:12).** I said at first that you can do pretty much everything in the video with the free download. The FAQ is more specific: the free evaluation version loads and plays songs, and registration enables Save Song and Load Sample. You'll need a registered copy to save your own song or load the bell sample.
- **{% include key.html k="F5" %} is the Sequencer (20:15 and 35:35).** I called the {% include key.html k="F5" %} screen the sampler more than once. {% include key.html k="F1" %} is the Pattern Editor, {% include key.html k="F3" %} is the Sound Editor, {% include key.html k="F5" %} is the Sequencer, and {% include key.html k="F7" %} is Visualization. The tempo, song name, and save controls are in the {% include key.html k="F5" %} Sequencer.
- **Sample channels (38:28).** I couldn't decide between eight and six sample channels. Heartbeat has **seven** Ultimate Audio sample channels, plus eight SIDs with three voices each, for 31 channels in total.
- **Attack and delay (16:24).** I said "attack and delay." The SID envelope is **ADSR**: attack, decay, sustain, and release.
- **Shortcut corrections: {% include cbm-key.html %} + {% include key.html k="Space" %}, {% include cbm-key.html %} + {% include key.html k="£" %}, {% include cbm-key.html %} + {% include key.html k="1" %}, and {% include cbm-key.html %} + {% include key.html k="A" %}.** I mentioned {% include key.html k="Shift" %} + {% include key.html k="Space" %} for following the notes. The FAQ says that in the Pattern Editor, **{% include cbm-key.html %} + {% include key.html k="Space" %}** starts Follow/Record mode. {% include key.html k="Shift" %} + {% include key.html k="Space" %} in the {% include key.html k="F3" %} Sound Editor starts Song Play. Remember that Follow/Record can also write keyboard notes into the pattern during playback. The captions show the preset shortcut as "command pound." The documented shortcut for Select Preset is **{% include cbm-key.html %} + {% include key.html k="£" %}**. If you're not sure which key that is on your keyboard, press {% include cbm-key.html %} by itself to open the menu for the current screen. I said "Control" for loading a sample. The documented shortcuts use the Commodore key: **{% include cbm-key.html %} + {% include key.html k="1" %}** switches to the sample tab, and **{% include cbm-key.html %} + {% include key.html k="A" %}** loads a sample.
- **The version on screen (2:46).** I said "version 1.0," but the screen shows Heartbeat Soundtracker v1.01, which is what I said later in the video.
- **The demo song.** The included demo is **Knight Rider Theme**. The auto-captions spelled it differently.
- **Confirmed: Starting a new song (8:11).** This one is correct. Heartbeat 1.01 has no dedicated New Song command, and the FAQ recommends saving a copy of the empty state and reusing it.
- **Sample size (8:56).** Samples on an original C64 do have to be tiny. In Heartbeat, the separate Ultimate Audio channels have about 15.6 MB of sample memory per song, and there's no separate limit on the length of one sample.
- **Is there a bell preset? (14:52).** I thought there wasn't one, but the download includes a SID instrument named **Temple Bells** in its **Instruments** folder. The Pattern Editor uses **{% include cbm-key.html %} + {% include key.html k="O" %}** to load an instrument, according to the Quick Guide. The Samples folder also has **Big Bell**, which is what I used at the end.
- **Confirmed: Stereo and MIDI (18:46 and 3:26).** Both of these hold up. The supplied configuration pans the odd-numbered SIDs, starting with UltiSID 1, to the left and the even-numbered SIDs to the right. Heartbeat 1.01 doesn't support MIDI note input; the FAQ says MIDI is planned for future investigation.

## BACKGROUND: WHO MADE HEARTBEAT SOUNDTRACKER {#background}

Heartbeat Soundtracker was written by **Aleksi Eeben**, a Finnish composer, sound designer, musician, and programmer. He is known in the demoscene as **Heatbeat**, a name that's very close to this program's. According to [his biography on Wikipedia](https://en.wikipedia.org/wiki/Aleksi_Eeben), he joined the demoscene group Rebels in 1990, composed for Amiga and Game Boy games, and worked as a sound designer creating ringtones and sounds for Nokia. He has written trackers before, too, including Carillon Editor for the Game Boy Color, Polly Tracker for the Commodore 64 in 2004, and John Player, another C64 tracker he wrote because he found other C64 music tools unintuitive.

More recently, he released **Quantum Soundtracker** in 2024, a free three-channel, sample-based tracker that works with both the original 6581 and the later 8580 SID chips ([The Oasis BBS](https://theoasisbbs.com/quantum-soundtracker-by-aleksi-eeben/)).

Aleksi announced Heartbeat Soundtracker in the [CSDb forum on July 21, 2026](https://csdb.dk/forums/?roomid=14&topicid=177341&showallposts=1), listing 64 patterns of 64 steps, a 256-step sequencer, and tempo settings from 64 to 319 BPM. Version 1.00 came first, and [version 1.01 was released on September 14, 2026](https://csdb.dk/release/?id=264667). That update added the Jam mode I used to try out melodies, and it doubled the included sample collection to 128 samples. In November 2026 he also released [Heartbeat Soundtracker Vintage SID Packer](https://csdb.dk/release/?id=266254). He describes it as a way to compose on the C64 Ultimate and convert two-SID Heartbeat songs so they play on a vintage C64.

## THE SID CHIP, THEN AND NOW {#sid-chip}

SID stands for **Sound Interface Device**. Bob Yannes designed the MOS Technology 6581, which arrived with the Commodore 64 in 1982. Rather than make a simple sound-effects generator, he designed what is essentially a small synthesizer chip. Each SID has three voices, and each voice can use triangle, sawtooth, pulse, or noise waveforms. Every voice has its own ADSR envelope, and the voices can be routed through a shared filter with low-pass, band-pass, and high-pass modes. Yannes left Commodore in 1983 and later co-founded the synthesizer company Ensoniq. The later 8580 revision took over from the 6581 around 1986 ([Wikipedia: MOS Technology 6581](https://en.wikipedia.org/wiki/MOS_Technology_6581)).

One detail I like: Yannes had originally planned for 32 independent voices. There wasn't time to finish that design, so the chip shipped with three ([Wikipedia](https://en.wikipedia.org/wiki/MOS_Technology_6581)). Heartbeat's 31 channels get surprisingly close to that number, 44 years later.

Here's what the ADSR settings mean when you're editing an instrument in Heartbeat's {% include key.html k="F3" %} Sound Editor:

- **Attack** is how quickly a note reaches full volume after you start it.
- **Decay** is how quickly the volume falls from that peak to the sustain level.
- **Sustain** is the volume the note holds while it continues.
- **Release** is how quickly the note fades after the key is released.

A short attack and no sustain gives you a pluck or a drum hit. A slower attack suits strings or a pad. The letters beside Heartbeat's presets describe some of these behaviors. For example, the lowercase **x** means a short sound without sustain, **d** means a longer decay without sustain, **s** means a sustaining sound, and **a** means a slow attack; **f** means the preset uses the filter ([Quick Guide](https://drive.google.com/file/d/1F2IexflRLp9gIelZvqOT1PDPc09ge1MX/view?usp=share_link)).

## THE COMMODORE 64 ULTIMATE {#c64-ultimate}

Commodore announced the Commodore 64 Ultimate in July 2025 and released it in December 2025 ([Wikipedia: Commodore 64](https://en.wikipedia.org/wiki/Commodore_64)). It recreates the original hardware in an FPGA, an AMD Xilinx Artix-7. According to [Commodore's specifications](https://commodore.net/computer/), it has eight SIDs implemented in the FPGA for 24-channel playback, plus two sockets for physical 6581 or 8580 SID chips. It also adds HDMI, USB, Wi-Fi, microSD, and a turbo mode.

Heartbeat relies on several of those additions: Ultimate DOS, Ultimate Audio, turbo modes, the Command Interface, and a 16 MB RAM expansion unit (REU). The supplied **Heartbeat.cfg** turns these on. That's why Heartbeat can't simply be loaded on an original C64, and why the [official FAQ](https://drive.google.com/file/d/1YBu9qd2Q__1n2cSwlkbra7PkD_kR5Z9i/view?usp=share_link) says a MEGA≡65 version would need a fundamentally different implementation.

In the video I loaded Heartbeat from a [USB flash drive](https://link.amazon/B0gCG6a06). On firmware 1.1, Heartbeat warned that USB drives could randomly disconnect while Ultimate Audio was in use, so the internal microSD card was the safer choice. Heartbeat's FAQ still describes that firmware 1.1 bug. The 1.01 release notes said the related USB conflict should be fixed in Ultimate 64 firmware 3.15, and presumably also in C64 Ultimate firmware 1.2, but Commodore's firmware 1.2.0 and 1.2.1 changelogs do not list a USB-drive disconnect fix. I'm on firmware 1.2.1, and USB storage works for me. With current firmware, keep **Heartbeat.cfg** in the same folder as **Heartbeat.prg**, because the C64 Ultimate automatically applies a settings file with the same name when you run a program ([Commodore firmware changelog](https://downloads.commodore-international.com/documentation/changelog-1.2.1.txt)). As of December 29, 2026, the [Commodore Download Center](https://commodore.net/downloads) lists firmware 1.2.1 for the C64 Ultimate. You can order a Commodore 64 Ultimate from [Commodore's store](https://commodore.net/referral/?code=cvfDrS1fTQue&utm_source=referral_program).

## TRACKER BASICS {#tracker-basics}

A music tracker shows a song as a vertical grid. Each column is a channel, and time moves down the rows from one step to the next. Rows are grouped into patterns, and a song is a list that says which patterns to play and in what order ([Wikipedia: Music tracker](https://en.wikipedia.org/wiki/Music_tracker)).

The tracker has a Commodore connection that goes back a long way. Chris Huelsbeck wrote **SoundMonitor** for the Commodore 64 before 1987. Karsten Obarski was inspired by SoundMonitor's vertical layout when he wrote **Ultimate Soundtracker** for the Amiga, released in 1987, and that's where the word "tracker" comes from ([Wikipedia](https://en.wikipedia.org/wiki/Music_tracker)).

![Heartbeat Soundtracker 1.01 pattern editor showing pattern 08 of the Knight Rider demo song, with seven named sample channels: Drum, Clap, Hats, VoxB, Bell, Loop, and Orch](/images/posts/2026-12-29-heartbeat-soundtracker-c64-ultimate/knight-rider-demo-pattern.jpg)

Heartbeat has 31 channels, so it splits them across five tabs. Switch between them with **{% include cbm-key.html %} + {% include key.html k="1" %}** through **{% include cbm-key.html %} + {% include key.html k="5" %}** ([FAQ](https://drive.google.com/file/d/1YBu9qd2Q__1n2cSwlkbra7PkD_kR5Z9i/view?usp=share_link)):

- **Tab 1:** the seven sample channels.
- **Tab 2:** SID 1 and SID 2.
- **Tab 3:** SID 3 and SID 4.
- **Tab 4:** SID 5 and SID 6.
- **Tab 5:** SID 7 and SID 8.

Tabs 2 through 5 also have a shared **Cmd** channel, which holds commands rather than notes. Samples and SID instruments are separate lists, which is why the sound shown at the bottom of the screen changes when you move between Tab 1 and the other tabs.

Rows are numbered in hexadecimal. A full pattern of 64 rows runs from **00** to **3F**, and its length is **40** in hexadecimal. If each row is a sixteenth note, one beat in 4/4 time is four rows, one bar is 16 rows, and the whole pattern is four bars. The bars start at rows **00**, **10**, **20**, and **30**. If you're writing in another time signature, you can change the default pattern length in Song Parameters with **{% include cbm-key.html %} + {% include key.html k="M" %}** ([Quick Guide](https://drive.google.com/file/d/1F2IexflRLp9gIelZvqOT1PDPc09ge1MX/view?usp=share_link)).

## TIPS AND TRICKS {#tips-and-tricks}

These come from the [Heartbeat FAQ](https://drive.google.com/file/d/1YBu9qd2Q__1n2cSwlkbra7PkD_kR5Z9i/view?usp=share_link) and [Quick Guide](https://drive.google.com/file/d/1F2IexflRLp9gIelZvqOT1PDPc09ge1MX/view?usp=share_link) for version 1.01.

### Setup and Saving

- **Save your existing C64 Ultimate settings** before loading Heartbeat.cfg if you've customized your machine.
- **Extract the whole ZIP on your computer first**, then copy the extracted folder over. Dragging files straight out of a ZIP archive onto removable media has caused Heartbeat to miss files that the C64 Ultimate's own file browser could still see. Use FAT32 for removable media.
- **USB storage and the internal microSD card.** On firmware 1.1, Heartbeat warned that USB drives could randomly disconnect while Ultimate Audio was in use, so the internal [microSD card](https://link.amazon/B0iiPJJDr) was the safer choice for songs and samples. Heartbeat's FAQ still describes that firmware 1.1 bug and says the USB problem may be fixed in a future C64 Ultimate firmware update. The 1.01 release notes said the related Ultimate Audio and USB conflict should be fixed in Ultimate 64/Elite II firmware 3.15, and presumably also in C64 Ultimate firmware 1.2, but Commodore's firmware 1.2.0 and 1.2.1 changelogs do not list a USB-drive disconnect fix. I'm on firmware 1.2.1, and [USB storage](https://link.amazon/B0gCG6a06) works for me, so on that firmware you don't need to prefer microSD. Use only C64 Ultimate firmware on a C64 Ultimate, not the separate Ultimate 64 firmware.
- **Keep folders to 256 files or fewer.** Heartbeat's file selector supports up to 256 files per folder. Use subfolders for larger collections.
- **Save often, and keep a blank starting file.** Heartbeat has no normal multi-level undo. Pressing {% include key.html k="Run/Stop" %} + {% include key.html k="Restore" %} reloads the stored pattern and discards edits since the pattern was last written back, so treat that as an emergency option only.

### Choosing and Editing Sounds

![Heartbeat Soundtracker Select Preset list showing SID instrument presets including Pulse Bass, Growl Bass, Acid Bass, Saw Pluck, and Bright Lead](/images/posts/2026-12-29-heartbeat-soundtracker-c64-ultimate/select-preset-sid-instruments.jpg)

- **Audition presets without replacing anything.** In Select Preset (**{% include cbm-key.html %} + {% include key.html k="£" %}**), **{% include key.html k="Shift" %} + {% include key.html k="Return" %}** previews a preset, and **{% include key.html k="Return" %}** copies it into the current instrument slot. You can preview while the music is playing to hear the sound in context.
- **Jam without entering notes.** **{% include cbm-key.html %} + {% include key.html k="J" %}** turns on Jam mode. Move the cursor to an empty channel first so your playing doesn't interfere with notes already in the pattern, and turn Jam mode off before you start entering notes. That one caught me in the video.
- **Swap sounds after writing the notes.** Select a different instrument and press **{% include key.html k="*" %}** to change the note under the cursor, or **{% include cbm-key.html %} + {% include key.html k="*" %}** to revoice the entire track while keeping its notes.
- **Name your SIDs.** **{% include cbm-key.html %} + {% include key.html k="W" %}** writes a track or SID name on the appropriate screen. The demo song does this for its sample channels, and it makes the five tabs much easier to follow.
- **Check {% include key.html k="Shift Lock" %} if the keyboard acts strangely.** In Heartbeat, the heart in the upper-left corner changes to a dark shadow color when {% include key.html k="Shift" %} or {% include key.html k="Shift Lock" %} is active. Press {% include key.html k="Shift Lock" %} again to release it.

### Building Patterns

![Heartbeat Soundtracker pattern 02 showing the Jingle Bells melody on SID 1 and bass notes on the next voice, with the Hi-Hat instrument selected](/images/posts/2026-12-29-heartbeat-soundtracker-c64-ultimate/jingle-bells-melody-and-bass.jpg)

- **Repeat a rhythm.** Enter the repeating notes, move the cursor to the row just after them, and press **{% include cbm-key.html %} + {% include key.html k="R" %}**. Replicate Track fills the rest of that track.
- **End sustained notes.** Press **{% include key.html k="=" %}** on the row where a note should end to enter a key-up, which lets the note go into its release.
- **Double a melody or make an echo.** Copy a track with **{% include cbm-key.html %} + {% include key.html k="T" %}**, paste it to another channel with **{% include cbm-key.html %} + {% include key.html k="P" %}**, and revoice the copy. Moving the copied notes down a few rows creates a delay effect. The same method lets you layer a sample with a SID instrument.
- **Transpose a whole track.** **{% include cbm-key.html %} + {% include key.html k="U" %}** and **{% include cbm-key.html %} + {% include key.html k="D" %}** transpose the track up or down. In the {% include key.html k="F5" %} Sequencer, those keys transpose the selected sequencer step.
- **Use Beat Mode for drums.** **{% include cbm-key.html %} + {% include key.html k="B" %}** turns number keys {% include key.html k="1" %} through {% include key.html k="8" %} into drum pads. Move the cursor over a note and press **{% include key.html k="Ctrl" %} + {% include key.html k="1" %}–{% include key.html k="8" %}** to assign that note and sound to a pad.
- **Keep an eye on neighboring tabs.** Shadow Notes shows dimmed notes from a neighboring tab, which helps you line up a bass line or percussion with the melody.

### Arranging and Playing Back

![Heartbeat Soundtracker F5 Sequencer for the song JINGLE, listing the patterns in playback order with mixer indicators for the sampler and SID 1 through SID 8, at a tempo of 90 BPM](/images/posts/2026-12-29-heartbeat-soundtracker-c64-ultimate/jingle-bells-sequencer.jpg)

- **Know which playback mode you're in.** **{% include key.html k="Space" %}** in the Pattern Editor loops only the current pattern. **{% include key.html k="Space" %}** in the {% include key.html k="F5" %} Sequencer plays the whole song, and **{% include key.html k="F7" %}** starts the song with the visualizer. **{% include key.html k="Run/Stop" %}** stops playback.
- **Change the tempo.** In the Sequencer, adjust the starting tempo, or use a **Bt** tempo command within a pattern to change it during the song. **{% include cbm-key.html %} + {% include key.html k="E" %}** enters a command in the Pattern Editor.
- **Mute parts to check the arrangement.** During Song Play, the Sequencer's keys **{% include key.html k="1" %}–{% include key.html k="7" %}** mute or unmute sample channels, and **{% include key.html k="Q" %}–{% include key.html k="I" %}** mute or unmute SIDs. These mutes don't work in Pattern Play.
- **Queue a different section live.** During Song Play, put the cursor on a Sequencer step and press **{% include cbm-key.html %} + {% include key.html k="Q" %}** to play that step next.
- **Listen through proper speakers.** The FAQ says the C64 Ultimate's internal speaker isn't suitable for judging Heartbeat's audio, and the 3.5 mm analog output is line-level, so use an amplifier, powered speakers such as the [Edifier R1280DBs](https://link.amazon/B01Cfibzl), or a headphone amplifier.
- **Troubleshooting buzz or noise.** A regular buzz can mean overlapping SID addresses. Restore the supplied Heartbeat configuration and check that UltiSID 1 is at $D400 and UltiSID 2 is at $D420.

## WORKING WITH SAMPLES AND RECORDING YOUR MUSIC {#samples-and-recording}

Heartbeat loads **16-bit mono WAV** files, so convert other audio before you load it. The [FAQ](https://drive.google.com/file/d/1YBu9qd2Q__1n2cSwlkbra7PkD_kR5Z9i/view?usp=share_link) recommends 44,100 Hz for drums, percussion, and effects, and 22,050 Hz for melodic samples that you'll transpose several octaves upward. A 44,100 Hz sample plays at its original pitch on C-4, and a 22,050 Hz sample plays at its original pitch on C-3.

Heartbeat also reads markers stored in WAV files as loop points: the first marker becomes the loop start and the second becomes the loop end. If you want to use the same sample twice with different loop settings, copy and paste the sample into another slot. That copy doesn't use additional sample memory, while loading the same WAV a second time does.

Heartbeat doesn't export audio files itself. To make a recording, the FAQ describes two digital options: stream the C64 Ultimate's audio over your network, or use a mini-TOSLINK cable or adapter with the combined analog and optical 3.5 mm output. The [Edifier R1280DBs](https://link.amazon/B01Cfibzl) have an optical input for that connection. Commodore's [Download Center](https://commodore.net/downloads) also lists **C64U Stream**, a third-party plugin by Christian Gleissner that receives the C64 Ultimate's stream in OBS Studio.

And one fun fact about the song I chose: James Lord Pierpont's tune was first published in 1857 as **"The One Horse Open Sleigh,"** and it only became associated with Christmas later ([Wikipedia: Jingle Bells](https://en.wikipedia.org/wiki/Jingle_Bells)).

## SOURCES {#sources}

- [Heartbeat Soundtracker official site](https://sites.google.com/view/heartbeatsoundtracker)
- [Heartbeat Soundtracker FAQ](https://drive.google.com/file/d/1YBu9qd2Q__1n2cSwlkbra7PkD_kR5Z9i/view?usp=share_link)
- [Heartbeat Soundtracker Quick Guide](https://drive.google.com/file/d/1F2IexflRLp9gIelZvqOT1PDPc09ge1MX/view?usp=share_link)
- [CSDb: Heartbeat Soundtracker V1.01](https://csdb.dk/release/?id=264667)
- [CSDb: Heartbeat Soundtracker Vintage SID Packer](https://csdb.dk/release/?id=266254)
- [CSDb forum: Aleksi Eeben's Heartbeat Soundtracker announcement](https://csdb.dk/forums/?roomid=14&topicid=177341&showallposts=1)
- [Wikipedia: Aleksi Eeben](https://en.wikipedia.org/wiki/Aleksi_Eeben)
- [The Oasis BBS: Quantum Soundtracker by Aleksi Eeben](https://theoasisbbs.com/quantum-soundtracker-by-aleksi-eeben/)
- [Commodore 64 Ultimate official page](https://commodore.net/computer/)
- [Wikipedia: MOS Technology 6581](https://en.wikipedia.org/wiki/MOS_Technology_6581)
- [Wikipedia: Music tracker](https://en.wikipedia.org/wiki/Music_tracker)
- [Wikipedia: Jingle Bells](https://en.wikipedia.org/wiki/Jingle_Bells)

## CONCLUSION {#conclusion}

Heartbeat Soundtracker gives the C64 Ultimate far more sound channels than the original C64 ever had, but you don't need all 31 to start. A melody, a bass line, and a repeating rhythm were enough to turn my first attempt into a full song. Save yourself a blank song file, keep the {% include cbm-key.html %} menu handy, and try making something of your own.

What's the first song you'd write in a tracker, SID music or otherwise? And if you've already tried Heartbeat Soundtracker, which shortcut or preset do you use the most? Let me know in the comments below this post. You can also reach me at [steven@retrocombs.com](mailto:steven@retrocombs.com).

That's it for me. retroCombs, OUT!
