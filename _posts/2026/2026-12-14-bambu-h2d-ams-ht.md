---
layout: post
title: 'Bambu Lab H2D With an AMS HT: Setup Snags, a First Print, and My Own FreeCAD Design'
date: '2026-12-14'
author: 'Steven B. Combs, Ph.D.'
email: 'steven@retrocombs.com'
permalink: bambu-h2d-ams-ht
comments: yes
channel: tech
categories: [3dprinting, gadgets]
tags:
  - bambu-lab
  - bambu-h2d
  - ams-2-pro
  - ams-ht
  - 3dprinting
  - filament-drying
  - bambu-studio
  - bambu-handy
  - freecad
  - atari-cx40-plus
  - ikea
  - companion
  - video
description: 'What I learned setting up my Bambu Lab H2D with an AMS 2 Pro and an AMS HT: unboxing, the cable order, cardboard spools, filament drying, my first print, and a FreeCAD part, with errata, tips and sources.'
image:
  path: /images/posts/2026-12-14-bambu-h2d-ams-ht.jpg
  width: 1280
  height: 720
  alt: 'Five Atari CX40+ joysticks in white 3D-printed holders with red Atari logos, hanging on an IKEA pegboard'
kind: review
rating: 4 # PENDING STEVEN: proposed rating, not confirmed
product: "Bambu Lab H2D"
brand: "Bambu Lab"
---

<!-- PENDING STEVEN: the joystick rating below (4 out of 5) is a proposal from Developer. Confirm or change it before this post merges. -->

This is a lot of packaging for one 3D printer. The Bambu Lab H2D is my first real 3D printer: two nozzles in one toolhead, an AMS 2 Pro on top, and an AMS HT beside it. I took it from the shipping box to a joystick holder I designed myself in FreeCAD, and I left every snag in the video. This post is the companion. It skips the play-by-play and adds what I looked up afterward: the official specs, what the AMS HT actually does, why my third-party spools misbehaved, how to dry filament in these units, and the tips I wish I had on day zero.

![Five Atari CX40+ joysticks in white 3D-printed holders with red Atari logos, hanging on an IKEA pegboard](/images/posts/2026-12-14-bambu-h2d-ams-ht.jpg)

*Full disclosure: I bought the Bambu Lab H2D, the AMS HT and everything else in this video with my own money. Bambu Lab did not send me anything or pay for the video or this post. There are no affiliate links in this post.*

{% include review-box.html
   score="4"
   summary="PENDING STEVEN (proposed 4 of 5). Clean first prints, painless auto-loading and real multi-material printing. Setup took patience: a heavy lift, buried shipping screws, a binding cardboard spool and an AMS HT that would not show up at first."
   note="I bought this myself. Not sponsored or gifted. Rating is after a first print and one custom design, not months of use."
   product="Bambu Lab H2D"
   channel="tech" %}

## TABLE OF CONTENTS {#table-of-contents}

- [TABLE OF CONTENTS](#table-of-contents)
- [LINKS](#links)
  - [Video Mention Links](#video-mention-links)
  - [Resources](#resources)
- [SUPPORT THE BLOG AND CHANNEL](#support-the-blog-and-channel)
- [COMPANION YOUTUBE VIDEO](#companion-youtube-video)
- [VIDEO ERRATA](#video-errata)
- [AT A GLANCE: H2D SPECS](#at-a-glance)
- [AMS 2 PRO VS AMS HT](#ams-2-pro-vs-ams-ht)
- [HOOKING UP THE AMS HT](#hooking-up-the-ams-ht)
- [THIRD-PARTY FILAMENT AND CARDBOARD SPOOLS](#third-party-filament)
- [DRYING FILAMENT IN THE AMS](#drying-filament)
- [THE FIRST PRINT AND THE TOP VENT](#first-print)
- [FROM FREECAD TO THE PEGBOARD](#freecad-to-pegboard)
- [TIPS AND TRICKS](#tips-and-tricks)
- [BACKGROUND: HOW I GOT HERE](#background)
- [VERDICT](#verdict)
- [SOURCES](#sources)
- [CONCLUSION](#conclusion)

---

## LINKS {#links}

### Video Mention Links {#video-mention-links}

<!-- Revenue: product link for the Bambu Lab H2D AMS Combo would go here. No affiliate links in this post until Steven approves one. -->
- 🖨️ Bambu Lab H2D launch announcement and configurations: <https://blog.bambulab.com/bambu-lab-launches-h2d-to-rethink-personal-manufacturing/>
<!-- Revenue: product link for the AMS HT would go here. -->
- 🌡️ Bambu Lab AMS HT (official store page): <https://us.store.bambulab.com/products/ams-ht>
- 🧵 Bambu Lab AMS 2 Pro (official store page): <https://us.store.bambulab.com/products/ams-2-pro>
<!-- Revenue: product link for the Atari CX40+ joystick would go here. -->
- 🕹️ Atari CX40+ joystick: see the [video description](https://www.youtube.com/watch?v=RCEpeGdjrYc) for current buying links
- 🪵 IKEA BEKVÄM kitchen cart (not a sponsor): <https://www.ikea.com/us/en/p/bekvaem-kitchen-cart-beech-70240351/>
- 📐 FreeCAD: <https://www.freecad.org/>

### Resources {#resources}

- H2D Unboxing Guide (Bambu Lab Wiki): <https://wiki.bambulab.com/en/h2/manual/unboxing-h2d>
- AMS HT Part Introduction and Connection Guide: <https://wiki.bambulab.com/en/ams-ht/manual/intro-and-connection-guide>
- Connection Guide for Multiple AMS Units: <https://wiki.bambulab.com/ams/manual/multi-model-AMS-compatibility-guide>
- Filament drying guide for AMS 2 Pro and AMS HT: <https://wiki.bambulab.com/en/ams-2-pro/manual/drying-function>
- Filament Drying Recommendations (parameter table): <https://wiki.bambulab.com/en/filament-acc/filament/dry-filament>
- Notes for AMS (spool sizes and cardboard spools): <https://wiki.bambulab.com/en/knowledge-sharing/notes-AMS>
- Filament grouping for dual-nozzle printers (Bambu Studio): <https://wiki.bambulab.com/en/software/bambu-studio/manual/dual-nozzles-slicing-filament-grouping>
- Motion accuracy calibration with the Vision Encoder: <https://wiki.bambulab.com/en/h2/manual/motion-accuracy>
- H2 Series cooling fan system (the top vent explained): <https://wiki.bambulab.com/en/h2/manual/cooling-fan-system>

## SUPPORT THE BLOG AND CHANNEL {#support-the-blog-and-channel}

Check out the [supporters page](/supporters) to learn about my supporters and how you can join our community. If this post saved you some time, you can also [leave a tip](https://paypal.me/stevencombs). And if you like gadgets, subscribe to [@retroCombs-tech](https://www.youtube.com/@retroCombs-tech). Hooked on tech since '73.

## COMPANION YOUTUBE VIDEO {#companion-youtube-video}

Title: _🖨️ I Bought a Bambu Labs H2D AMS HT: What I Learned with a Custom Print!_

{% include youtube.html id="RCEpeGdjrYc" title="I Bought a Bambu Labs H2D AMS HT: What I Learned with a Custom Print!" upload_date="2026-12-02T22:00:14Z" duration="PT13M17S" cta="false" channel="tech" %}

{% include member-cta.html channel="tech" %}

## VIDEO ERRATA {#video-errata}

As of December 14, 2026:

1. **It's Bambu Lab, not Bambu Labs.** The video title and thumbnail say "Bambu Labs." The company name is Bambu Lab. ([Bambu Lab launch announcement](https://blog.bambulab.com/bambu-lab-launches-h2d-to-rethink-personal-manufacturing/))
2. **The AMS on top is the AMS 2 Pro.** In most of the video I call it the "AMS 2." The unit that ships inside the H2D AMS Combo is the AMS 2 Pro; I say its full name once, on Super Bowl Sunday. ([Bambu Lab launch announcement](https://blog.bambulab.com/bambu-lab-launches-h2d-to-rethink-personal-manufacturing/))
3. **The AMS HT "cable order."** I said the H2D will not see the AMS HT unless the HT plugs into the *first* 6-pin port on the back of the AMS 2 Pro. Bambu's guide says each AMS has two 6-pin ports for daisy-chaining and does not say one port is required for the HT. After I re-plugged it, the HT also asked for a firmware update, so my fix may have been a seated connector or the update rather than the port. If your HT does not show up, reseat both 6-pin cables, use the new-style cable that came with the AMS 2 Pro or HT, and check for a firmware update. <!-- VERIFY: Steven, can you reproduce the problem with the HT in the other port? --> ([Multi-AMS connection guide](https://wiki.bambulab.com/ams/manual/multi-model-AMS-compatibility-guide), [AMS HT connection guide](https://wiki.bambulab.com/en/ams-ht/manual/intro-and-connection-guide))
4. **What the Vision Encoder does.** I said the Vision Encoder plate gives "higher calibration." More exactly, it is used only for the Motion Accuracy Calibration, where the toolhead camera reads the plate's pattern to correct X/Y motion. It is not a print surface. Take it out when calibration finishes, and only place it on a bed at room temperature. ([Motion accuracy calibration](https://wiki.bambulab.com/en/h2/manual/motion-accuracy))
5. **The top vent works both ways.** I said the automatic top vent "helps hold the temperature" and that it popping up mid-print meant the chamber was where it needed to be. Bambu describes the top vent as the air inlet that opens with the rear exhaust grille in cooling mode, the mode used for PLA. In heating mode, for ABS, ASA, PC and similar, both close to hold heat in. So the vent opening during my PLA print was the printer letting heat out, which is what PLA wants. ([H2 Series cooling fan system](https://wiki.bambulab.com/en/h2/manual/cooling-fan-system))
6. **How the spools "tell" the AMS what's loaded.** Bambu Lab spools carry RFID tags, and the AMS reads them for type, color and remaining filament. My Overture spools have no Bambu RFID tag, which is why slots A3 and A4 showed a question mark until I set them by hand. That is expected behavior, not a fault. ([AMS HT connection guide, RFID module](https://wiki.bambulab.com/en/ams-ht/manual/intro-and-connection-guide), [AMS 2 Pro store page](https://us.store.bambulab.com/products/ams-2-pro))
7. **The cool plate is a SuperTack.** In the extras box I called it the "Bambu Cool Plate." The label reads Bambu Cool Plate (SuperTack), model FAP040, the H2D-size version.

## AT A GLANCE: H2D SPECS {#at-a-glance}

These are Bambu Lab's published numbers, not my measurements.

| Item | Specification |
| --- | --- |
| Build volume, one nozzle | 325 × 320 × 325 mm |
| Build volume, both nozzles | 300 × 320 × 325 mm (350 × 320 × 325 mm total) |
| Nozzles | Two, hardened steel, up to 350 °C; 0.2, 0.4, 0.6 and 0.8 mm supported |
| Heated bed | Up to 120 °C; Textured PEI and Smooth PEI plates listed |
| Chamber | Active heating up to 65 °C |
| Max toolhead speed / acceleration | 1,000 mm/s / 20,000 mm/s² |
| Size and weight | 492 × 514 × 626 mm; 31 kg (about 68 lb) |
| Power | 100–120 VAC or 200–240 VAC; max 1,320 W at 110 V |
| AMS support | Up to 4 AMS 2 Pro and 8 AMS HT units |

Sources: [3D Printing Industry spec table](https://3dprintingindustry.com/news/bambu-labs-new-h2d-3d-printer-technical-specifications-and-pricing-237763/), [Bambu Lab launch announcement](https://blog.bambulab.com/bambu-lab-launches-h2d-to-rethink-personal-manufacturing/), [multi-AMS connection guide](https://wiki.bambulab.com/ams/manual/multi-model-AMS-compatibility-guide).

That 31 kg is why "lift, don't scoot" is the first tip in the video. Bambu's own unboxing guide says two people should lift the printer. ([H2D Unboxing Guide](https://wiki.bambulab.com/en/h2/manual/unboxing-h2d))

## AMS 2 PRO VS AMS HT {#ams-2-pro-vs-ams-ht}

I run both, so here is how they differ on paper.

| | AMS 2 Pro | AMS HT |
| --- | --- | --- |
| Spools | 4 | 1 |
| Max drying temperature | 65 °C | 85 °C |
| Drying power on an H2D | One unit can dry on printer power over the 6-pin cable | Always needs its own power cord (included) |
| Cold rooms | Max temperature only reached at 25 °C ambient or warmer | Holds 85 °C at 10–25 °C ambient |
| Spool size | 50–68 mm wide, 197–202 mm diameter | Same |
| RFID filament sync | Yes | Yes |
| Extra | — | Dedicated TPU outlet for hand-fed TPU |

Sources: [AMS 2 Pro store page](https://us.store.bambulab.com/products/ams-2-pro), [AMS HT store page](https://us.store.bambulab.com/products/ams-ht), [drying guide](https://wiki.bambulab.com/en/ams-2-pro/manual/drying-function), [AMS HT connection guide](https://wiki.bambulab.com/en/ams-ht/manual/intro-and-connection-guide).

The cold-room line matters in my basement. When the HT first powered on it read 17 °C. By Bambu's numbers, the AMS 2 Pro will not reach its 65 °C maximum at that room temperature, but the HT's 170 W heater is rated to hold 85 °C. Neither unit can dry on its own: both must be connected to a powered-on printer over the 6-pin cable.

## HOOKING UP THE AMS HT {#hooking-up-the-ams-ht}

![A finger pointing at the 6-pin data port on the back of the AMS, with the PTFE tube and a bundle of black cables held with yellow Velcro](/images/posts/2026-12-14-bambu-h2d-ams-ht/ams-ht-cable-order.jpg)

Three things connect the HT to an H2D: a PTFE tube for filament, a 6-pin cable for data, and the HT's own power cord for drying. The H2D has the filament buffer built in, and that buffer has two inlets. One AMS per nozzle, or one AMS plus an external spool, connects directly. Add a third feed and you need Bambu's 4-in-1 PTFE adapter. ([Multi-AMS connection guide](https://wiki.bambulab.com/ams/manual/multi-model-AMS-compatibility-guide))

Data is a daisy chain: printer to AMS 2 Pro, AMS 2 Pro to HT. Bambu warns that a 6-pin cable from a first-generation AMS can cause unstable communication, so use the new cable that comes with the AMS 2 Pro or HT. ([AMS HT connection guide](https://wiki.bambulab.com/en/ams-ht/manual/intro-and-connection-guide))

When an AMS joins an H2D for the first time, the printer runs AMS setup to work out which nozzle each unit feeds. Mine quoted about 20 minutes. ([AMS HT workflow](https://wiki.bambulab.com/en/ams-ht/Intr-to-ams-ht-workflow-and-features))

![The H2D touchscreen showing the AMS 2 Pro with four PLA slots at 32 percent humidity, the AMS HT slot HT-A at 36 percent, and an external spool](/images/posts/2026-12-14-bambu-h2d-ams-ht/ams-setup-screen.jpg)

Once both units reported in, the filament screen showed the AMS 2 Pro's four slots, the HT as HT-A, and the external spool, each with a humidity reading. That screen is the quickest way to confirm the printer sees everything before you slice.

## THIRD-PARTY FILAMENT AND CARDBOARD SPOOLS {#third-party-filament}

![Hands holding a foldable phone with the Bambu Handy Edit Filament screen open, showing the filament type field and a color picker](/images/posts/2026-12-14-bambu-h2d-ams-ht/handy-edit-filament.jpg)

Two of my snags came from the same Overture spools.

**No RFID, so no auto-detect.** Non-Bambu spools have no tag for the AMS to read, so the slot shows a question mark. Set the brand, type and color by hand on the printer screen or in Bambu Handy. Do this before you dry, too: Bambu notes that an unidentified slot defaults to PLA for drying. ([Drying guide, Notes](https://wiki.bambulab.com/en/ams-2-pro/manual/drying-function))

**Cardboard spools can bind.** Bambu recommends plastic spools that fit the AMS and, for cardboard, a spool adapter ring "to reduce the risk of slippage and debris getting left behind in the AMS." ([Notes for AMS](https://wiki.bambulab.com/en/knowledge-sharing/notes-AMS)) The community has printable rings for exactly this. The parametric [Cardboard Spool Ring for Bambu Lab AMS](https://www.printables.com/model/251028-cardboard-spool-ring-for-bambu-lab-ams-parametric) on Printables includes a thinner, straight-edge version for spools with wobbly edges, and its author mentions Overture by name. I moved my problem spool to the side spool holder, but a ring is the next thing I would try.

## DRYING FILAMENT IN THE AMS {#drying-filament}

My first print had a little stringing, which told me the black PLA needed drying. Bambu's own drying table for its PLA Basic and PLA Matte lists **45 °C for 12 hours** in either the AMS 2 Pro or the AMS HT, and **65 °C for 8 hours** for PETG. ([Filament Drying Recommendations](https://wiki.bambulab.com/en/filament-acc/filament/dry-filament)) The table is based on Bambu filament, so treat it as a starting point for Overture or other brands.

A few rules from the drying guide:

- **Close the lid, then start drying** from the printer's Drying & Humidity page, Bambu Studio or Bambu Handy.
- **Rotating mode is the recommended one.** Pull the filament back onto the spool and tick "Rotate spool while drying"; the spool turns 30° every 5 minutes. From H2D firmware 01.03.00.00, PLA and TPU can dry without rewinding.
- **Do not cook your PLA.** Drying PETG or ABS runs hotter than PLA's softening point, so take PLA and TPU out of that AMS first.
- **Printing while drying** is supported on the H2D from firmware 01.03.00.00. The printer lowers the drying temperature automatically once a print starts.

Source: [Filament drying guide for AMS 2 Pro and AMS HT](https://wiki.bambulab.com/en/ams-2-pro/manual/drying-function).

## THE FIRST PRINT AND THE TOP VENT {#first-print}

I printed the built-in Scraper Grip from the HT, in Overture matte black on the Textured PEI plate. Two things I understand better now:

- **Which nozzle prints what is decided when you slice.** On a dual-nozzle printer, Bambu Studio groups filaments by nozzle. The default is Filament-Saving mode, which minimizes purge waste. Convenience mode follows what is already loaded in your AMS units, and Custom mode lets you assign each filament yourself. After slicing, check that each filament sits in an AMS connected to the nozzle it was grouped to. Otherwise you cannot pick it when you send the job. ([Filament grouping for dual-nozzle printers](https://wiki.bambulab.com/en/software/bambu-studio/manual/dual-nozzles-slicing-filament-grouping))
- **The vent opening was cooling, not heating.** See errata item 5. For PLA, the H2D runs in cooling mode, and the top vent and rear grille open together to move air through the chamber.

## FROM FREECAD TO THE PEGBOARD {#freecad-to-pegboard}

A built-in model proves the printer works. I wanted to prove I could use it. The holder for my Atari CX40+ started as a dimensioned sketch in FreeCAD: the profile, the hooks that drop into the IKEA pegboard, and the cradle for the joystick. Then I extruded it into a solid and checked it from every side. The body prints in white with the Atari logo in red.

That two-color logo is where the H2D earns its keep for me. On my AnkerMake, a part like this meant separate prints. Here the model goes to Bambu Studio, the logo gets its own filament, and the slicer handles the swaps.

<!-- VERIFY: Steven, do you want to add the holder's print settings, print time or a MakerWorld/Printables link to the model? None are stated in the video. -->

## TIPS AND TRICKS {#tips-and-tricks}

> **Tip:** Lift the H2D, don't slide it. At 31 kg, Bambu's guide calls for two people, and sliding can tear off the small feet underneath.
{: .tip}

> **Tip:** Read Bambu's online H2D Unboxing Guide before you start. It covers the four heatbed screws, the foam on the threaded rods, the zip ties on the toolhead and cable chain (don't cut the belt), and the foam under the bed that stays until after the first calibration.
{: .tip}

> **Tip:** Put a box under the purge chute at the back before your first multi-color print. Bambu suggests the small box your filament shipped in until you print a proper purge bin.
{: .tip}

> **Tip:** The AMS HT's drying needs its own power cord, even on an H2D. Only one AMS 2 Pro can dry on printer power; more need Bambu's switching adapter.
{: .tip}

> **Tip:** Third-party spool? Set its type and color by hand before you print or dry. An unidentified slot defaults to PLA for drying.
{: .tip}

> **Tip:** Cardboard spools in an AMS: add a spool adapter ring, or run the spool from the external holder.
{: .tip}

> **Tip:** Slice for the nozzle that will actually print. On a later job, the printer warned that the left nozzle did not match the slicing filament, and the first layer failed. Don't continue past that warning. In Bambu Studio, set the filament mapping yourself and confirm which nozzle lays down the first layer before you walk away.
{: .tip}

> **Tip:** Run the Motion Accuracy Calibration with the Vision Encoder on a cool bed, then take the encoder out. It is not a print surface. After a successful run, the printer turns on Motion Accuracy Enhancement under Settings > Print Options.
{: .tip}

> **Tip:** Leave the chamber light on during prints. Bambu Handy warns that turning it off can hurt nozzle clumping and spaghetti detection.
{: .tip}

> **Tip:** TPU does not auto-feed through the AMS HT. Bambu provides a separate TPU outlet: feed it by hand through a PTFE tube, and the HT still works as a dry box.
{: .tip}

Sources: [H2D Unboxing Guide](https://wiki.bambulab.com/en/h2/manual/unboxing-h2d), [drying guide](https://wiki.bambulab.com/en/ams-2-pro/manual/drying-function), [Notes for AMS](https://wiki.bambulab.com/en/knowledge-sharing/notes-AMS), [motion accuracy calibration](https://wiki.bambulab.com/en/h2/manual/motion-accuracy), [AMS HT connection guide](https://wiki.bambulab.com/en/ams-ht/manual/intro-and-connection-guide).

## BACKGROUND: HOW I GOT HERE {#background}

My 3D printing started in May 2019 with a [Creality Ender-3](/3dprinting), which I assembled myself and learned to [level by hand](/level-creality-ender-3). After that came an AnkerMake. Both taught me what a printer should not make you do: hand-feed filament through a hot nozzle, split a two-color part into separate prints, and babysit the first layer.

Bambu Lab announced the H2D on March 25, 2025, as its flagship. It was the company's first dual-nozzle printer, and it added an optional laser and a cutting module. At launch it came in four configurations, from the printer alone to Laser Full Combos with a 10 W or 40 W laser. The H2D AMS Combo, the one I bought, adds the AMS 2 Pro. The launch announcement also introduced the Vision Encoder system, rated at 50 µm motion accuracy, and eddy-current calibration for the X/Y offset between the two nozzles. ([Bambu Lab launch announcement](https://blog.bambulab.com/bambu-lab-launches-h2d-to-rethink-personal-manufacturing/))

My H2D has the cutting module and pen tool, but no laser module.

## VERDICT {#verdict}

**Wins after the first prints:**

- First-print quality: tight lines, good layers and a clean textured bottom, better than I was getting on my AnkerMake
- Auto-loading: snip the end, push it in, and the AMS takes it from there
- Real multi-material printing with two nozzles and two AMS units
- Quieter than my AnkerMake (my ears, not a meter)
- Bambu Handy shows progress, which filament is feeding, and a live chamber view

**Misses and limits:**

- Setup takes patience: a 31 kg lift and shipping screws in dark, tight spots
- The AMS HT did not show up until I changed its cable connection, and then it needed a firmware update
- Third-party spools need manual setup, and cardboard spools can bind without an adapter ring
- I don't know yet how it holds up over months of printing

**Who should buy it:** someone moving up from a single-color printer who wants multi-material printing and filament drying in one system, and has the room and the help to lift it.

**Who should pause:** anyone who only prints one color of PLA, or who doesn't want to manage AMS units, cables and spool rules.

<!-- PENDING STEVEN: proposed joystick rating 4 out of 5 (EXTRA LIFE). Reason: first prints, auto-loading and multi-material printing delivered, but setup had real friction (heavy lift, buried screws, HT detection, cardboard spool) and there is no long-term data yet. -->

## SOURCES {#sources}

- Companion video on @retroCombs-tech: <https://youtu.be/RCEpeGdjrYc>
- Bambu Lab, "Bambu Lab Launches H2D to Rethink Personal Manufacturing" (March 25, 2025): <https://blog.bambulab.com/bambu-lab-launches-h2d-to-rethink-personal-manufacturing/>
- 3D Printing Industry, H2D technical specifications and pricing: <https://3dprintingindustry.com/news/bambu-labs-new-h2d-3d-printer-technical-specifications-and-pricing-237763/>
- H2D Unboxing Guide: <https://wiki.bambulab.com/en/h2/manual/unboxing-h2d>
- AMS HT Part Introduction and Connection Guide: <https://wiki.bambulab.com/en/ams-ht/manual/intro-and-connection-guide>
- Introduction to AMS HT Workflow and Features: <https://wiki.bambulab.com/en/ams-ht/Intr-to-ams-ht-workflow-and-features>
- Connection Guide for Multiple AMS Units with Different Printer Models: <https://wiki.bambulab.com/ams/manual/multi-model-AMS-compatibility-guide>
- Filament drying guide for AMS 2 Pro and AMS HT: <https://wiki.bambulab.com/en/ams-2-pro/manual/drying-function>
- Filament Drying Recommendations: <https://wiki.bambulab.com/en/filament-acc/filament/dry-filament>
- Notes for AMS: <https://wiki.bambulab.com/en/knowledge-sharing/notes-AMS>
- Filament Grouping Strategy for Dual Nozzle Printers: <https://wiki.bambulab.com/en/software/bambu-studio/manual/dual-nozzles-slicing-filament-grouping>
- Motion accuracy calibration: <https://wiki.bambulab.com/en/h2/manual/motion-accuracy>
- H2 Series Cooling Fan System: <https://wiki.bambulab.com/en/h2/manual/cooling-fan-system>
- Bambu Lab AMS HT store page and specs: <https://us.store.bambulab.com/products/ams-ht>
- Bambu Lab AMS 2 Pro store page and specs: <https://us.store.bambulab.com/products/ams-2-pro>
- Cardboard Spool Ring for Bambu Lab AMS (parametric), Printables: <https://www.printables.com/model/251028-cardboard-spool-ring-for-bambu-lab-ams-parametric>

## CONCLUSION {#conclusion}

The H2D asked a lot on day one: a heavy lift, screws in hard-to-reach places, a spool that binds, and a cable order I had to learn the hard way. Once it was sorted, auto-loading, AMS setup and the first print were a big step up from what I was used to. The real test is my own designs, and the CX40+ holder ended up on the pegboard with the joystick right where it belongs. Whether it holds up over months of printing, I'll report back.

What should I design and print next? Tell me in the [comments below this post](#comments), not on the YouTube page. If this post helped, [leave a tip](https://paypal.me/stevencombs). Questions you'd rather not post? Email me at <steven@retrocombs.com>.

That's it for me, retroCombs, out.
