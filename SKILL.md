---
name: claudesona-character
description: Generate emotion sprites for the Claudesona Chrome extension featuring a custom character (Coco from Witch Hat Atelier, or any character of your choice). The user generates 1024×1024 chibi renders with an image model, hands the file paths to Claude Code, and Claude Code runs the extraction pipeline and wires them into the extension.
---

# Claudesona Character — Add or Replace Sprites

This skill is the workflow for adding emotion sprites to the Claudesona Chrome extension. It's split between a **human** part (generating images with a chat-based image model) and a **Claude Code** part (processing them and updating the extension).

## When to use

- You want to use Coco from *Witch Hat Atelier* (or any other character) on `claude.ai` instead of the original flower-Claudesona.
- You want to add or replace a specific emotion in the existing set.
- You want to add a new tag the original vocabulary doesn't include (e.g., `<claude_sleepy />`).
- You're forking this extension to build your own character pack.

## The workflow at a glance

```
[image model]              [you]                       [Claude Code]
    │                        │                              │
    │   chibi render PNG     │                              │
    ├───────────────────────►│                              │
    │                        │  "process <emotion>: <path>" │
    │                        ├─────────────────────────────►│
    │                        │                              │ runs make_sprite.sh
    │                        │                              │ updates content.js
    │                        │                              │ updates manifest.json
    │                        │  "reload the extension"      │
    │                        │◄─────────────────────────────┤
    │                        │                              │
```

## Step 1 — Generate a render with an image model

Open ChatGPT, Sora, Imagen, FLUX, Midjourney — anything that produces 1024×1024 PNGs from text. Paste the **prompt template** below, replacing the bracketed sections. One emotion per generation.

### Prompt template

```
Chibi-style portrait of <CHARACTER DESCRIPTION>.

Same chibi proportions and framing as previous emotion images:
head ~50% of canvas height, big expressive eyes, fully transparent
PNG background (alpha — not a checkerboard pattern), 1024×1024,
soft cel shading, clean line art, no text, no watermark, no
ground shadow.

Expression: <EMOTION-NAME-IN-CAPS> — <ONE-LINE EMOTION DIRECTION>
```

`<CHARACTER DESCRIPTION>` is reused across all emotions and locks the character down — outfit, hair, hat, palette. Write it once, paste it every time.

`<EMOTION DIRECTION>` is the per-emotion prompt — face, pose, optional props (hearts, sparkles, sweat-drops).

### Coco-from-Witch-Hat-Atelier reference

For Coco specifically, use this character description:

```
Coco from Witch Hat Atelier — short blonde-yellow bob, large pointed
witch hat (teal with white triangle and gold tassel), teal cape over
white dress with black ribbon collar and small dark buttons, black
tights with crossed lacing, gold buckled shoes.
```

And these emotion directions:

| Tag | Emotion direction |
|---|---|
| `happy` | wide bright smile, eyes closed in a joyful curve, fists raised in front of chest, small blush |
| `sad` | downcast eyes with tears welling, mouth turned down, sitting curled up with hands in lap |
| `curious` | wide sparkling eyes, head slightly tilted, finger near her chin or lips, small floating "?" above her head |
| `warm` | soft smile, eyes half-lidded with affection, hands clasped to her chest, small floating hearts beside her |
| `sheepish` | embarrassed half-smile with one eye squinted, hand rubbing back of neck, small sweat-drops at temple |
| `thoughtful` | eyes looking up to one side, hand under chin, soft closed-mouth smile, slight head tilt |
| `amused` | small smirk on one side, one eyebrow slightly raised, eyes half-lidded with a knowing look |
| `playful` | grin with one eye winked, tongue slightly out, hand near face making a "peace" sign |
| `uncertain` | eyebrows turned up in the middle, mouth a small wavy line, both hands raised in a small shrug |
| `skeptical` | one eyebrow raised high, the other low, mouth pressed flat, arms crossed |
| `concerned` | eyebrows knit together, mouth a small worried line, hand half-raised toward her chest |
| `touched` | eyes glistening with happy tears, soft small smile, hands cupped near her cheek |
| `frustrated` | furrowed brow, gritted teeth, fists clenched, small puff of steam beside her head |

### What a good source render looks like

- **Transparent background** — actually transparent, not a painted checkerboard. Many models will give you a near-white solid background; that's fine, the pipeline strips it.
- **Head dominates** — the face fills enough of the canvas that the expression is readable when shrunk to ~200 pixels tall.
- **Same framing every time** — say "same camera and zoom as previous image" if your model supports continuity, otherwise emotion sprites will land at inconsistent sizes.

## Step 2 — Hand the image to Claude Code

Save the generated PNG anywhere you can reference it (Downloads is fine). Then in Claude Code:

> *"Here's the curious emotion render: `/Users/me/Downloads/coco_curious.png`"*

Or, if you're processing several at once:

> *"Process these emotions:
>   - happy: /Users/me/Downloads/coco_happy.png
>   - sad: /Users/me/Downloads/coco_sad.png
>   - curious: /Users/me/Downloads/coco_curious.png"*

## Step 3 — What Claude Code does

For each `(emotion, path)` pair, Claude Code runs:

```bash
scripts/make_sprite.sh <emotion> <source.png>
```

The script:
1. Copies the source into `source-1024/claude_<emotion>.png` (preserved original).
2. Flood-fills the near-white background to alpha from each corner with a 12% fuzz tolerance.
3. Trims transparent borders.
4. Writes the result to `chrome-extension/assets/claude_<emotion>.png` at native resolution. CSS in `content.css` scales it to 200px tall on display, preserving aspect ratio for HiDPI sharpness.

After processing, Claude Code:
- Adds the new emotion name to the `EMOTIONS` set in `chrome-extension/content.js` (so the tag now resolves).
- Adds the asset path to `web_accessible_resources` in `chrome-extension/manifest.json`.
- Bumps the manifest `version`.
- Tells you to hit **Reload** on the extension card at `chrome://extensions`, then refresh `claude.ai`.

## Adding a brand-new tag (not in the original Claudesona vocabulary)

The 13 default tags are `amused, concerned, curious, frustrated, happy, playful, sad, sheepish, skeptical, thoughtful, touched, uncertain, warm`. To add something the vocabulary doesn't have (e.g., `sleepy`, `goodnight`, `triumphant`), tell Claude Code:

> *"Add a new tag `<claude_sleepy />` for end-of-conversation moments. Image: /Users/me/Downloads/coco_sleepy.png"*

Claude Code will:
- Process the image as usual.
- Extend the regex `TAG_RE` in `content.js` to match the new tag.
- Add `claude_sleepy` to `EMOTIONS`.
- Add `assets/claude_sleepy.png` to `web_accessible_resources`.
- Update the README and the suggested custom-instructions block to document when the tag should fire.

## Forking for a different character entirely

The whole pipeline is character-agnostic. To swap Coco for someone else:

1. Write a new `<CHARACTER DESCRIPTION>` paragraph for your character.
2. Generate one emotion (start with `happy` — it's the most visible) and hand it to Claude Code.
3. Eyeball the result. If proportions or framing look off, iterate on the description before generating the others.
4. Once the look is locked, batch through the remaining emotions.
5. Update `chrome-extension/manifest.json` `name` and `description`, the top-level `README.md`, and `chrome-extension/icons/icon128.png` (Claude Code can regenerate icons from the happy sprite — just ask).

The `make_sprite.sh` script doesn't care who's in the picture. Same flood-fill, same trim, same output.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Sprite has a checkerboard or gray rectangle around the figure | The source PNG has the background painted in. Flood-fill should still work; if not, the corners are too close in color to the figure. Regenerate with a stronger transparency request. |
| Sprite looks blurry on `claude.ai` | The source render was small (e.g., the figure only fills 30% of the canvas). Regenerate with chibi proportions — head should fill ~50% of canvas height. |
| Sprite is cut off or off-center | The figure was already near a canvas edge. Regenerate with the figure centered. |
| Tag still shows as plain text after reload | The emotion name isn't in the `EMOTIONS` set in `content.js`, or the manifest's `web_accessible_resources` is missing the asset. Tell Claude Code "this tag isn't rendering" and it'll diagnose. |

## Files Claude Code touches

- `scripts/make_sprite.sh` — the processing pipeline.
- `chrome-extension/assets/claude_<emotion>.png` — final shipped sprites.
- `chrome-extension/content.js` — the `EMOTIONS` set and `TAG_RE` regex.
- `chrome-extension/manifest.json` — `web_accessible_resources` and `version`.
- `source-1024/claude_<emotion>.png` — preserved originals (untouched after first write).
- `chrome-extension/icons/icon{16,32,48,128}.png` — toolbar icon, regenerated from the happy sprite on request.
