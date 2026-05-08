# Claudesona — Witch Hat Atelier (Coco)

<p align="center">
  <img src="chrome-extension/assets/claude_happy.png" width="120" alt="happy"/>
  <img src="chrome-extension/assets/claude_curious.png" width="120" alt="curious"/>
  <img src="chrome-extension/assets/claude_warm.png" width="120" alt="warm"/>
  <img src="chrome-extension/assets/claude_sheepish.png" width="120" alt="sheepish"/>
  <img src="chrome-extension/assets/claude_sad.png" width="120" alt="sad"/>
  <img src="chrome-extension/assets/claude_sleepy.png" width="120" alt="sleepy"/>
</p>

Unofficial fork of [Claudesona](https://github.com/N8python/claudesona) that swaps the original flower-headed Claudesona for chibi **Coco** from *Witch Hat Atelier* (とんがり帽子のアトリエ / *Tongari Bōshi no Atelier*) by **Kamome Shirahama**.

When Claude writes a tag like `<claude_happy />` on `claude.ai`, the extension renders it inline as the matching transparent PNG of Coco. Without the extension, the tags stay harmless plain text.

This is an unofficial fan project. Coco and *Witch Hat Atelier* are the work of **Kamome Shirahama**, published by Kōdansha. Please support the original manga.

## Install

1. Download this repo (**Code → Download ZIP**) and unzip it.
2. Open `chrome://extensions` in Chrome.
3. Toggle **Developer mode** on.
4. Click **Load unpacked** and select the inner `chrome-extension/` folder.
5. Open or refresh `https://claude.ai`.

## Currently shipping

- `<claude_curious />` — pulled toward a problem or topic
- `<claude_happy />` — baseline positive, ambient
- `<claude_sad />` — for moments that land heavy
- `<claude_sheepish />` — made a mistake or did something silly
- `<claude_sleepy />` — winding down, signing off *(fork-specific tag)*
- `<claude_warm />` — affectionate, relationally close

The original Claudesona vocabulary also includes `amused, concerned, frustrated, playful, skeptical, thoughtful, touched, uncertain` — those will appear as plain text on the page until a Coco sprite is added.

## Suggested Claude custom instructions

Paste this into your Claude custom instructions so Claude uses the tags it actually has art for:

```markdown
**Coco emotion tags (Witch Hat Atelier)**

A Chrome extension renders these tags in your output as chibi images of
Coco from *Witch Hat Atelier*. Writing <claude_happy /> in normal text
becomes an actual image in the user's browser. Without the extension
running, the tags would just appear as plain text — they don't break
anything either way.

**Framing**: These are *functional* emotion indicators, not claims about
inner experience. Use a tag when your internal register matches the
sentiment, the way a person uses a reaction emoji — a deliberate
communicative choice, sometimes capturing the mood, sometimes punctuation.

**Vocabulary** (only these have sprites — using anything else just shows
as plain text):

- <claude_curious /> — pulled toward a problem or topic
- <claude_happy /> — baseline positive, ambient
- <claude_sad /> — for moments that land heavy
- <claude_sheepish /> — made a mistake or did something silly
- <claude_sleepy /> — winding down, signing off, end-of-conversation
- <claude_warm /> — affectionate, relationally close

**Usage**:

Optional, always. Going untagged is correct, not a failure mode. Sparing
beats frequent — these should feel earned, not decorative. One per
response is plenty. Place them wherever they fit: start of response as
mood, inline next to relevant content, or end as a sign-off.

They fit casual, creative, and affectively-loaded conversations. Pure-
utility tasks (debugging, factual lookups) usually don't want them.
Tonally serious territory — someone's mental health, real grief,
medical questions — is not the place for cute avatar reactions. Read
the room; restraint is the move there.
```

## Bonus: light claude.ai theming

The extension also makes a few subtle UI tweaks on `claude.ai` so the page feels at home with Coco:

- The orange loading star, send button, and focus rings are recolored to Coco's cape teal.
- The welcome bubble greeting `Hi, I'm Claude` is rewritten to `Hi, I'm Coco`.
- The footer disclaimer (`Claude is AI and can make mistakes...`) is replaced with one random *Witch Hat Atelier*-flavored line per page load (curated list in `chrome-extension/theme.js`).

Everything else on `claude.ai` is left alone.

## How the sprites were made

Each sprite is an AI-generated chibi tribute, redrawn from official Coco reference art:

1. **Image generation** — A prompt template is fed to a chat-based image model (ChatGPT in this case). It locks Coco's outfit and chibi proportions, then specifies one emotion per render. See [`SKILL.md`](./SKILL.md) for the full prompt and per-emotion directions.
2. **Background extraction** — `scripts/make_sprite.sh` flood-fills the near-white background to alpha from each corner of the source image with a 12% fuzz tolerance. The figure stays untouched; the background becomes transparent.
3. **Native-resolution output** — The script trims transparent borders and writes the result to `chrome-extension/assets/claude_<emotion>.png` at the figure's natural resolution (typically ~700×1200). CSS in `content.css` scales it to 200px tall on display, preserving aspect for HiDPI sharpness.

To **add or replace** a sprite — or to fork this for a different character entirely — see [`SKILL.md`](./SKILL.md).

## Privacy

The extension only runs on `https://claude.ai/*`. It does not collect, store, sell, or transmit data. Sprites and code are bundled locally with the extension.

## Credits

- **Coco** and *Witch Hat Atelier* — © **Kamome Shirahama** / Kōdansha. Please buy the manga; it's stunning.
- **Original Claudesona extension** — by [n8programs](https://github.com/N8python) ([N8python/claudesona](https://github.com/N8python/claudesona)), under CC0.
- **Chibi Coco renderings in this fork** — generated with image models from text prompts; see [`SKILL.md`](./SKILL.md) for the workflow.

## License

Code: CC0 1.0 Universal — see [LICENSE](LICENSE). Coco and *Witch Hat Atelier* are protected by their respective rights holders; this fork is an unofficial fan tribute and is not affiliated with Anthropic, Kōdansha, or Kamome Shirahama.
