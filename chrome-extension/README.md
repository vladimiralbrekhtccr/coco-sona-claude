# Claudesona — Witch Hat Atelier (Coco)

Unofficial local Chrome extension for `claude.ai`.

When Claude renders one of these literal tags in normal page text, the extension replaces it with the matching transparent PNG of Coco from *Witch Hat Atelier*, in chibi style.

## Currently shipping

- `<claude_curious />`
- `<claude_happy />`
- `<claude_sad />`
- `<claude_sheepish />`
- `<claude_sleepy />` (sign-off / end-of-conversation — *not in the original Claudesona vocabulary*)
- `<claude_warm />`

More emotions are added over time. Tags from the original Claudesona vocabulary that don't yet have a Coco sprite stay as plain text — nothing breaks.

## Also includes (light claude.ai theming)

- Recolors Anthropic's brand-orange UI accents (the loading star, send button, focus rings) to Coco's cape teal — no other text or chrome is touched.
- Renames the welcome bubble from "Hi, I'm Claude" to "Hi, I'm Coco".
- Replaces the footer disclaimer with a randomly-picked thoughtful one-liner.

## Skipped contexts

It does not transform tags inside code blocks, form fields, scripts, styles, or contenteditable regions.
