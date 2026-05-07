(() => {
  "use strict";

  const TEAL = "#4A8E9D";
  const TEAL_LOWER = TEAL.toLowerCase();

  function rgbToHue(r, g, b) {
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    if (d === 0) return 0;
    let h;
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
    return h;
  }

  function isOrangeRGB(r, g, b) {
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    if (max < 150) return false;       // not too dark (avoid browns)
    if (max - min < 30) return false;  // not gray
    const hue = rgbToHue(r, g, b);
    return hue >= 5 && hue <= 30;      // warm-orange family
  }

  function isOrangeColorString(s) {
    if (!s) return false;
    const m = String(s).match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/);
    if (!m) return false;
    return isOrangeRGB(+m[1], +m[2], +m[3]);
  }

  function isOrangeHex(s) {
    if (!s) return false;
    const t = String(s).trim().replace(/^#/, "");
    if (/^[0-9a-f]{3}$/i.test(t)) {
      const r = parseInt(t[0] + t[0], 16);
      const g = parseInt(t[1] + t[1], 16);
      const b = parseInt(t[2] + t[2], 16);
      return isOrangeRGB(r, g, b);
    }
    if (/^[0-9a-f]{6}$/i.test(t)) {
      const r = parseInt(t.slice(0, 2), 16);
      const g = parseInt(t.slice(2, 4), 16);
      const b = parseInt(t.slice(4, 6), 16);
      return isOrangeRGB(r, g, b);
    }
    return false;
  }

  function recolorElement(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return;

    if (el.namespaceURI === "http://www.w3.org/2000/svg") {
      const fa = el.getAttribute("fill");
      if (fa && fa.toLowerCase() !== TEAL_LOWER && isOrangeHex(fa)) {
        el.setAttribute("fill", TEAL);
      }
      const sa = el.getAttribute("stroke");
      if (sa && sa.toLowerCase() !== TEAL_LOWER && isOrangeHex(sa)) {
        el.setAttribute("stroke", TEAL);
      }
    }

    let cs;
    try { cs = getComputedStyle(el); } catch { return; }
    if (!cs) return;

    if (isOrangeColorString(cs.color)) {
      el.style.setProperty("color", TEAL, "important");
    }
    if (isOrangeColorString(cs.backgroundColor)) {
      el.style.setProperty("background-color", TEAL, "important");
    }
    // Also catch gradients/images with orange stops
    if (cs.backgroundImage && /rgba?\(/.test(cs.backgroundImage)) {
      const stops = cs.backgroundImage.match(/rgba?\([^)]+\)/g) || [];
      if (stops.some(isOrangeColorString)) {
        el.style.setProperty("background-image", "none", "important");
        el.style.setProperty("background-color", TEAL, "important");
      }
    }
    if (
      isOrangeColorString(cs.borderTopColor) ||
      isOrangeColorString(cs.borderRightColor) ||
      isOrangeColorString(cs.borderBottomColor) ||
      isOrangeColorString(cs.borderLeftColor)
    ) {
      el.style.setProperty("border-color", TEAL, "important");
    }
    if (isOrangeColorString(cs.fill)) {
      el.style.setProperty("fill", TEAL, "important");
    }
    if (isOrangeColorString(cs.stroke)) {
      el.style.setProperty("stroke", TEAL, "important");
    }
    if (isOrangeColorString(cs.outlineColor)) {
      el.style.setProperty("outline-color", TEAL, "important");
    }
    if (isOrangeColorString(cs.caretColor)) {
      el.style.setProperty("caret-color", TEAL, "important");
    }
    if (isOrangeColorString(cs.textDecorationColor)) {
      el.style.setProperty("text-decoration-color", TEAL, "important");
    }
  }

  function recolorTree(root) {
    if (!root) return;
    if (root.nodeType === Node.ELEMENT_NODE) recolorElement(root);
    if (root.querySelectorAll) {
      const list = root.querySelectorAll("*");
      for (const el of list) recolorElement(el);
    }
  }

  // ---------------- Disclaimer footer rewrite ----------------
  // Replace "Claude is AI and can make mistakes. Please double-check responses."
  // with one randomly-picked thoughtful line from the list below. One pick per
  // page load (PICKED_PHRASE), so it stays stable while you're chatting and
  // rotates the next time you open claude.ai.
  // Witch-Hat-Atelier-flavored phrases. Not direct manga quotes — written in
  // the spirit of the series (drawing as magic, apprenticeship, wonder).
  const PHRASES = [
    "The first step to magic is the first stroke of ink.",
    "Anyone can draw a circle. The trick is meaning it.",
    "Wonder is the apprentice's first tool.",
    "A spell is a question the world has agreed to answer.",
    "Every witch was once a child who wouldn't stop asking what if.",
    "Hold your brush steady, even when your hands tremble.",
    "The pointed hat reveals an apprentice; the brimmed hat hides a master.",
    "Magic doesn't grant your wish — it teaches you to draw it.",
    "Mistakes in ink are sometimes the truer line.",
    "Curiosity is the first ingredient. Patience is the second.",
    "A witch is someone who never stopped wondering.",
    "The drawing is not the spell. The intention is.",
    "Help one apprentice and you help every witch who came before her.",
    "Some doors only open if you knock with the right shape.",
    "Every page in your atelier is yours to fill or to tear.",
    "Walk softly into the unfamiliar — that's where new magic lives.",
    "The hardest spells are the ones drawn for someone you love.",
    "An ink-stain is just a circle that hasn't decided what to be yet.",
    "The atelier is not a place. It is a way of seeing.",
    "Draw what frightens you; that's how it stops frightening you.",
  ];
  const PICKED_PHRASE = PHRASES[Math.floor(Math.random() * PHRASES.length)];

  const DISCLAIMER_RE =
    /Claude\s+is\s+A\.?I\.?[.,]?\s*and\s+can\s+make\s+mistakes\.?\s*Please\s+double[-\s]?check\s+responses\.?/i;

  function rewriteDisclaimer(node) {
    if (!node) return;
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.nodeValue && DISCLAIMER_RE.test(node.nodeValue)) {
        node.nodeValue = node.nodeValue.replace(DISCLAIMER_RE, PICKED_PHRASE);
      }
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.matches && node.matches("script,style,textarea,input,code,pre,[contenteditable='true']")) return;
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        return n.nodeValue && DISCLAIMER_RE.test(n.nodeValue)
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_REJECT;
      },
    });
    const hits = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) hits.push(n);
    for (const n of hits) {
      n.nodeValue = n.nodeValue.replace(DISCLAIMER_RE, PICKED_PHRASE);
    }
  }

  // Greeting text rewrite: "Hi, I'm Claude. ..." -> "Hi, I'm Coco. ..."
  // Targeted at the welcome bubble; only matches the literal greeting so we
  // don't accidentally rename Claude in user/assistant messages.
  const GREETING_RE = /\bHi,?\s*I['’]m\s+Claude\b/g;

  function rewriteGreeting(node) {
    if (!node) return;
    if (node.nodeType === Node.TEXT_NODE) {
      const v = node.nodeValue;
      if (v && GREETING_RE.test(v)) {
        node.nodeValue = v.replace(GREETING_RE, (m) =>
          m.replace(/Claude/, "Coco")
        );
      }
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    // Skip code, inputs, contenteditable
    if (node.matches && node.matches("script,style,textarea,input,code,pre,[contenteditable='true']")) return;

    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        return n.nodeValue && GREETING_RE.test(n.nodeValue)
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_REJECT;
      },
    });
    const hits = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) hits.push(n);
    for (const n of hits) {
      n.nodeValue = n.nodeValue.replace(GREETING_RE, (m) =>
        m.replace(/Claude/, "Coco")
      );
    }
  }

  function start() {
    recolorTree(document.body);
    rewriteGreeting(document.body);
    rewriteDisclaimer(document.body);

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "childList") {
          for (const n of m.addedNodes) {
            if (n.nodeType === Node.ELEMENT_NODE) {
              recolorTree(n);
              rewriteGreeting(n);
              rewriteDisclaimer(n);
            } else if (n.nodeType === Node.TEXT_NODE) {
              rewriteGreeting(n);
              rewriteDisclaimer(n);
            }
          }
        } else if (m.type === "attributes") {
          recolorElement(m.target);
        } else if (m.type === "characterData") {
          rewriteGreeting(m.target);
          rewriteDisclaimer(m.target);
        }
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "fill", "stroke"],
      characterData: true,
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
