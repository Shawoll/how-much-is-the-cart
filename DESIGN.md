---
name: How much is the cart?
description: Guess in pencil on a ruled pad; the till prints the truth; red pen grades it.
colors:
  paper: "#f4f5ef"
  rule: "#d4deeb"
  ink: "#26315a"
  ink-soft: "#535c7f"
  tag: "#ffd54a"
  pen: "#b02a22"
  thermal: "#fffffe"
  thermal-ink: "#4b4757"
typography:
  display:
    fontFamily: "Kalam, Bradley Hand, Segoe Print, cursive"
    fontSize: "clamp(2.4rem, 6vw, 3.9rem)"
    fontWeight: 700
    lineHeight: "4rem"
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Kalam, Bradley Hand, Segoe Print, cursive"
    fontSize: "3.2rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "0.01em"
  title:
    fontFamily: "Kalam, Bradley Hand, Segoe Print, cursive"
    fontSize: "1.6rem"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "Kalam, Bradley Hand, Segoe Print, cursive"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: "2rem"
  body-light:
    fontFamily: "Kalam, Bradley Hand, Segoe Print, cursive"
    fontSize: "1.125rem"
    fontWeight: 300
    lineHeight: "2rem"
  label:
    fontFamily: "Kalam, Bradley Hand, Segoe Print, cursive"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: "1.5rem"
  display-mobile:
    fontFamily: "Kalam, Bradley Hand, Segoe Print, cursive"
    fontSize: "2.5rem"
    fontWeight: 700
    lineHeight: "3rem"
  headline-mobile:
    fontFamily: "Kalam, Bradley Hand, Segoe Print, cursive"
    fontSize: "2.6rem"
    fontWeight: 700
    lineHeight: 1.3
  symbol:
    fontFamily: "Kalam, Bradley Hand, Segoe Print, cursive"
    fontSize: "2.6rem"
    fontWeight: 700
    lineHeight: 1.3
  symbol-mobile:
    fontFamily: "Kalam, Bradley Hand, Segoe Print, cursive"
    fontSize: "2.2rem"
    fontWeight: 700
    lineHeight: 1.3
  score:
    fontFamily: "Kalam, Bradley Hand, Segoe Print, cursive"
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: 1
  button:
    fontFamily: "Kalam, Bradley Hand, Segoe Print, cursive"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.6
  button-large:
    fontFamily: "Kalam, Bradley Hand, Segoe Print, cursive"
    fontSize: "1.4rem"
    fontWeight: 700
    lineHeight: 1.6
  verdict:
    fontFamily: "Kalam, Bradley Hand, Segoe Print, cursive"
    fontSize: "1.05rem"
    fontWeight: 400
    lineHeight: 1.4
  receipt:
    fontFamily: "Courier Prime, Courier New, monospace"
    fontSize: "0.95rem"
    fontWeight: 400
    lineHeight: 1.35
    fontFeature: "\"tnum\""
  receipt-total:
    fontFamily: "Courier Prime, Courier New, monospace"
    fontSize: "1.35rem"
    fontWeight: 700
    lineHeight: 1.6
  receipt-store:
    fontFamily: "Courier Prime, Courier New, monospace"
    fontSize: "1.1rem"
    fontWeight: 700
    letterSpacing: "0.08em"
  receipt-small:
    fontFamily: "Courier Prime, Courier New, monospace"
    fontSize: "0.85rem"
    fontWeight: 400
    lineHeight: 1.35
rounded:
  none: "0"
  focus: "4px"
  button: "0.5rem 0.7rem 0.45rem 0.65rem"
  tag: "0.9rem 0.5rem 0.8rem 0.6rem / 0.6rem 0.9rem 0.5rem 0.8rem"
  sticker: "0.6em 0.4em 0.7em 0.35em"
spacing:
  line: "2rem"
  half-line: "1rem"
  gutter-inline: "clamp(1rem, 4vw, 3rem)"
  gutter-margin: "clamp(3.5rem, 6vw, 5rem)"
  column-gap: "clamp(1.5rem, 4vw, 4rem)"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: "0.25rem 1.1rem"
  button-primary-disabled:
    backgroundColor: "transparent"
    textColor: "{colors.ink-soft}"
    rounded: "{rounded.button}"
    padding: "0.25rem 1.1rem"
  button-next:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.button-large}"
    rounded: "{rounded.button}"
    padding: "0.25rem 1.4rem"
  button-next-hover:
    backgroundColor: "{colors.tag}"
    textColor: "{colors.ink}"
  shelf-tag:
    backgroundColor: "{colors.tag}"
    textColor: "{colors.ink}"
    rounded: "{rounded.tag}"
    padding: "1.1rem 1.25rem 0.9rem 2.6rem"
  guess-input:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.headline}"
    rounded: "{rounded.none}"
  cart-list:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
  qty-sticker:
    backgroundColor: "{colors.tag}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sticker}"
    padding: "0 0.35em"
  receipt:
    backgroundColor: "{colors.thermal}"
    textColor: "{colors.thermal-ink}"
    typography: "{typography.receipt}"
    rounded: "{rounded.none}"
    padding: "1.25rem"
  link-button:
    backgroundColor: "transparent"
    textColor: "{colors.ink-soft}"
    typography: "{typography.label}"
---

# Design System: How much is the cart?

## Overview

**Creative North Star: "Pencil vs. the Till"**

The page is a two-way contest. The player's side is handwritten: Kalam in ballpoint navy on a ruled notepad with a red margin line, a yellow shelf tag to write the guess on, and a cart drawn in the same wobbly ink. The truth comes from a machine: a Courier thermal receipt that slides out of a slot, counts the total up, and tears off with a jagged edge. A red pen settles it, circling the score and writing the tier by hand. Every new surface should know which side it is on. What the player knows, guesses or does is written by hand. What the shop says is printed.

The mood is warm, scrappy and honest. Things are a little crooked on purpose: the title tilts −1.2°, the tag −1.5°, items land at random angles, and corners differ on every side. The numbers, though, are never sloppy. Prices sit in tabular figures, totals add up to the cent, and the receipt's columns are aligned. The playfulness lives in the hand and the props, never in the arithmetic.

It should feel like objects on a table, not an app. A few loud things (the tag, the receipt, the red grade) sit on a quiet ruled page. Density is low and everything lands on the 2rem ruled line.

**Key Characteristics:**
- Two voices: handwriting (Kalam) for the player and the page, machine type (Courier Prime) for the receipt and the cart id.
- A single ink colour (ballpoint navy) for text, outlines, art strokes and hard shadows.
- A 2rem ruled-pad rhythm drawn into the background and followed by the layout.
- Hand-cut, chunky shapes: thick ink outlines, uneven radii, hard offset shadows.
- Deliberate small tilts; numbers stay straight and tabular.
- Red pen is reserved for judging: the score and its marks, the tier, the verdict, the margin note, and errors.

## Colors

A cool, near-monochrome notebook (off-white paper, pale-blue rules, navy ink) with one warm yellow prop and one red pen.

### Primary
- **Ballpoint Navy** (`ink`): the only ink. Every heading, the body text, input text, tag and button outlines, the 5px offset shadows, and the stroke colour of every SVG in `public/art/`. It is also the solid fill of the primary Check button.

### Secondary
- **Shelf-Tag Yellow** (`tag`): the shelf tag that holds the guess, the ×N quantity stickers on items in the cart, and the hover fill of "Next cart". It means "a price lives here". The bananas illustration reuses the same yellow.

### Tertiary
- **Grading Red** (`pen`): the teacher's pen. Used for the score, the hand-drawn circle around it, the tier, the verdict and the inline error message. It's a deep red so it reads at 4.5:1 or better on every surface it writes on (4.65:1 on the yellow tag, 6:1 on paper, 6.6:1 on the receipt). The notebook's margin line is a lighter red (`rgb(217 58 47)`) at 28% opacity, a printed rule rather than the pen.

### Neutral
- **Pad Paper** (`paper`): the page background, warm off-white. It is also the fill behind the cart's wheels and inside the tag's punch hole, so the paper shows through.
- **Ruled Blue** (`rule`): the 1px horizontal ruling every 2rem across the page.
- **Faded Ink** (`ink-soft`): secondary text such as the lede, tally, status line, footer, pack sizes in the cart list and the disabled button, and the trend line under the tally. It holds 4.5:1 even where text crosses a ruled line.
- **Thermal White** (`thermal`): the receipt paper, a touch brighter than the pad so it reads as a separate sheet.
- **Thermal Grey** (`thermal-ink`): receipt print, a faded violet-grey like real thermal ink, never full navy.

### Named Rules
**The One Ink Rule.** Everything drawn or written on the pad is Ballpoint Navy: text, outlines, shadows and illustration strokes. A second stroke colour means the element doesn't belong.

**The Red Pen Rule.** Grading Red is only for judgment (score, tier, verdict, error) plus the faint margin line. It never decorates, and it is never a button or brand colour.

**The Readable Ink Rule.** Every piece of text, placeholders and the error on the yellow tag included, reads at 4.5:1 or better on whatever it sits on. Show a state with weight, tilt or saturation, never by fading the ink.

**The Two Papers Rule.** The pad is `paper` and the receipt is `thermal`. They are different stocks. Don't print receipt content on the pad, and don't write by hand on the receipt (the grade block below the dashed rule is the pen writing *on* the receipt).

## Typography

**Display Font:** Kalam (with Bradley Hand, Segoe Print, cursive)
**Body Font:** Kalam
**Label/Mono Font:** Courier Prime (with Courier New, monospace)
**Emoji:** the system colour-emoji stack (`--emoji`: Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji). It is only a fallback for items without drawn art, never a typeface for words, and it never appears on the receipt.

Both are served from the site (`public/fonts/`, woff2, latin and latin-ext subsets for Slovak and Czech), so they load offline and with no third-party request. `font-display: swap`: the fallback shows until the face arrives, and Kalam 400 is preloaded.

**Character:** Kalam is a confident felt-tip hand that stays legible at body size. Courier Prime is a typewriter face with real weight, standing in for a till printer. Together they are the North Star's two sides.

### Hierarchy
- **Display** (700, clamp(2.4rem, 6vw, 3.9rem), two ruled lines tall, balanced wrapping): the masthead title only, tilted −1.2° from its bottom-left corner. On phones it's `display-mobile` (2.5rem on 1.5 lines).
- **Headline** (700, 3.2rem, 1.3): the guess as you type it on the tag, with the currency `symbol` at 2.6rem beside it. On phones, `headline-mobile` and `symbol-mobile` (2.6rem and 2.2rem). The placeholder "0.00" is the same size in weight 300, so a hint never looks like a typed amount.
- **Buttons** (700): Check at 1.25rem (`button`), Next cart at 1.4rem (`button-large`).
- **Title** (700, 1.6rem, 1.2): the tier written in red pen ("Bullseye"). The `score` itself is 3rem/700, tilted −4°, and the `verdict` under the tier is 1.05rem. The pen's margin note under the verdict is Label size (1rem, 1.35).
- **Body** (400, 1.125rem, 2rem line): status, tally and general copy. The lede uses the 300 weight in Faded Ink.
- **Label** (400, 1rem, 1.5rem): the tag's label, the error and the footer. The first-visit scoring hint on the tag is 0.95rem at weight 300 in ink. The cart list uses the same size on the 2rem ruled line, with the list title in body size at 700.
- **Receipt** (Courier Prime 400, 0.95rem, 1.35; tabular figures): line items. The pack size follows the name in `receipt-small` (0.85rem at 80% opacity), and the indented quantity line uses the same size: "2 @ $4.10" for multiples, "2 lb @ $6.76/lb" for every weighed item ("0,25 kg @ 7,54 €/kg" off a deli counter, in the country's digits). The total is 700/1.35rem. The store name is 700/1.1rem with 0.08em tracking. The receipt's footer fine print is `receipt-small`, centred.

### Named Rules
**The Who's Talking Rule.** Choose the face by who is speaking. The player or the page: Kalam. The shop, till or system record (receipt lines, cart id): Courier Prime. Never mix them in one line.

**The Straight Numbers Rule.** Prices in columns use tabular figures and are right-aligned. Handwriting may tilt; a price column never does.

## Layout

The page is a sheet of ruled notepad. The body draws the ruling itself (a repeating 1px line every `line`, 2rem) plus a red margin line 2.75rem from the left edge (1.75rem on mobile). The left padding (`gutter-margin`) keeps content to the right of that margin. Vertical spacing is in whole or half lines (`line`, `half-line`) so text sits on the rules. Prefer multiples of `line` to arbitrary rem values.

The structure is a three-row grid: masthead, counter, colophon. The masthead puts the title and lede on the left and the tally on the right, aligned to the bottom. Under the lede, one line holds the "Shopping in" picker (when there's more than one country) and "Today's cart" (see Country picker and Today's cart); on a phone it wraps, Today's cart under the picker. The tally ("Best 100. Average 46 over 12 carts, in this browser. Daily streak: 3 days. You tend to guess 8% low.") says where it's kept, adds the daily streak once there is one and, after five counted carts, which way you lean, with the trend line under it (see Trend line). It stays in step when another tab finishes a cart. The counter holds three areas that read in order: the cart stage, the cart list, then checkout (status, tag, receipt).

- **1100px and up:** three columns, `minmax(0, 1.3fr)` cart, `minmax(11rem, 0.62fr)` list, `minmax(19rem, 1fr)` checkout. Cart, list and tag are all visible together. Where the window is at least 760px tall, the cart and the list are sticky (half a line from the top), so while the receipt prints down the right they ride along beside it and the player can hold the list against the receipt instead of facing empty pad.
- **761–1099px:** two columns. The list sits under the cart (two text columns where they fit), and checkout spans the right.
- **760px and below:** one column: cart, list, checkout. The title shrinks and the tally moves under the lede. The list goes to two text columns at 0.95rem (down to one below 19rem), so a full 14-item cart, the tag and Skip fit on one screen. When the cart has filled, the page scrolls just far enough to bring the tag and Skip under it on screen. On the tag, the guess takes the full width and Check drops to its own row, right-aligned, so a long amount ("1 042,50") fits; the first-visit hint sits beside Check, and the punch hole moves up beside the label. A warning under the tag is scrolled into view, measured against the visual viewport so an open keyboard counts.

The stage is a 4:3 container (max 40rem, matching `cart.svg`'s 400×300 viewBox) using container-query units, so items scale with the cart. The checkout column tops out at 26rem.

On reveal, the page scrolls just far enough that the receipt's Total and red-pen grade, plus room for Next cart, are on screen *while* they print and count up. On a tall receipt that means the store header scrolls off the top, which is fine, because anything the player must know about the outcome (such as a replay not counting) was said in the status line before the guess and is repeated in the pencil outcome line under the receipt. Then the row with Next cart, Copy link and Share result is scrolled on screen. Next cart and Skip scroll back to the top and push a history entry, so Back returns to the previous cart.

## Elevation & Depth

Depth here is hard and graphic, not ambient. Interactive props (the tag, the Next button) cast a solid offset shadow in Ballpoint Navy, with no blur, like a cut-out lifted off the page. Illustrations get a 2px ink drop at 18% opacity. The receipt is the one exception: it's a real loose sheet, so it gets a soft, low shadow. Nothing else floats.

### Shadow Vocabulary
- **Cut-out lift** (`box-shadow: 5px 6px 0 var(--ink)`): the shelf tag.
- **Button lift** (`box-shadow: 4px 4px 0 var(--ink)`): the Next cart button.
- **Ink drop** (`filter: drop-shadow(0 2px 0 rgb(38 49 90 / 0.18))`): every item in the cart, art or emoji (after the emoji's inked outline).
- **Loose sheet** (`box-shadow: 0 1px 0 rgb(38 49 90 / 0.08), 0 10px 18px -12px rgb(38 49 90 / 0.45)`): the receipt only.

### Named Rules
**The No-Blur Rule.** Props cast hard, unblurred ink shadows. Soft blur is reserved for the receipt, which is the only loose sheet of paper on the page.

## Shapes

The shapes look hand-cut. Corners are deliberately unequal: each corner of a button or tag gets its own radius (for example `rounded.tag` uses elliptical, asymmetric values) so nothing looks machine-perfect. Outlines are thick ink: 2.5px on the tag and buttons, a 3px underline on the input, and 5–6px strokes in the cart art, roughened by an SVG turbulence filter. The shelf tag has a punched hook hole filled with the paper colour. The receipt is the opposite: square corners and a mask-cut torn zigzag along the bottom (`--tooth: 0.7rem`), because it came out of a machine.

### Named Rules
**The Hand-Cut Rule.** Anything the player touches gets uneven radii, a thick ink outline and a hard shadow. Uniform radii (`8px` all round) and hairline borders read as a different, generic app.

## Components

The feel is hand-cut and chunky, like thick ink outlines on cardboard.

### Buttons
- **Shape:** uneven, hand-cut corners (`rounded.button`) with a 2.5px ink border.
- **Primary ("Check"):** solid Ballpoint Navy with Pad Paper text, Kalam 700 at 1.25rem, sitting inline on the tag beside the input.
- **Hover / Focus:** lifts 2px (`translate: 0 -2px`, 120ms ease). Focus is the global 3px ink outline offset 3px.
- **Disabled:** transparent with a Faded Ink border and text. No greyed-out fill.
- **Secondary ("Next cart"):** transparent with ink text and a `4px 4px 0` ink shadow, 1.4rem. Hover fills it Shelf-Tag Yellow and lifts it.
- **Link button ("Copy link to this cart", "Share result", "Skip this cart", "Today's cart"):** bare text, underlined with a 3px offset; at least 44px tall on touch screens. Copy link lives in the footer and, once the receipt is out, beside Next cart (under it on a phone), so sharing a cart you just played is in reach. It changes its own label to "Link copied" for 2.5s on success, and a hidden status line says "Link copied." for screen readers. Share result sits after it and hands a spoiler-free line to the system share sheet, or copies it where there's no sheet (then reads "Result copied", announced the same way): "How much is the cart? Daily cart, December 4, 2026, 🇸🇰 Slovakia. / 90/100, Close. Guessed 5% high." (the flag is the emoji, as shared results carry one; Windows shows it as the letters "SK") plus the link. It never gives the total or the gap in money, so whoever gets it still has a cart to guess. "Skip this cart" sits under the tag in Faded Ink while the cart fills and while you guess, and disappears at the reveal; a skipped cart is not recorded.

### Shelf Tag (signature component)
The guess form is a yellow shelf price tag: Shelf-Tag Yellow fill, 2.5px ink border, uneven corners, a punch hole on the left, a `5px 6px 0` ink shadow, rotated −1.5°. While the cart fills it hangs at −3° and washed out (`filter: saturate(0.45)`, never reduced opacity, so its text stays readable), then swings to −1.5° in full colour when it's your turn (300ms). After the reveal the Check button is removed and the locked-in guess stays in ink. It's the one loud thing in the checkout column.

### Country picker
"Shopping in [Slovakia ⌄]" on its own line under the lede, shown only when there's more than one country. The choice is the player's, so it's written like the guess: "Shopping in" in Faded Ink at weight 300, the country in ink at 700 on a 2.5px ink underline, its flag before it and a hand-drawn ink chevron after it. The flag (1.7rem wide) is drawn like the items: flat fills in the flag's own colours, one ink outline, a gentle wave and the same turbulence wobble; it's the select's background, so it opens the list just as the name does. Where the browser lets a select's list be styled (`appearance: base-select`), the list opens as a slip of the pad: paper ruled on its 2rem lines (44px on touch screens), a 2.5px ink border with the button's uneven corners and a 4px offset ink shadow, one country per line beside its flag, the current one at 700 with no checkmark. The pointer's line gets the picker's translucent yellow wash, the keyboard's the full Shelf-Tag Yellow. Elsewhere the list is the system's, plain names. It's a native `<select>` underneath (`appearance: none`), sized to the country shown (`field-sizing: content`), with a translucent Shelf-Tag Yellow wash on hover and the global focus outline; 44px tall on touch screens. Country names come from `Intl.DisplayNames` in the UI language. Picking one opens a fresh cart there and remembers the choice in this browser; a link always opens its own country.

### Today's cart
The daily cart: one cart per country per day, the same for everyone ("d-2026-12-04" is its seed, so its link is an ordinary cart link). It's a link button after the picker, in Faded Ink pencil: "Today's cart", then "Today's cart: 90" once today's has counted. While you're on today's cart it stops being a link and says where you are: ink, weight 700, no underline (`aria-current`). "Today" is the player's own calendar day. Next cart after it goes to a random cart, as always.

### Inputs / Fields
- **Style:** no box. A transparent field over a 3px ink underline, like writing on a dotted line. The guess is Headline type, and the currency symbol sits before it (or after, for locales that write it after the amount).
- **Focus:** the whole tag gets a 2px dashed ink outline, offset 7px; the input itself has no outline.
- **Placeholder:** "0.00" in ink at 76%, weight 300 (4.9:1 on the tag).
- **Error:** Grading Red, Kalam 700 1rem, directly under the tag; it clears on the next keystroke. It names the slip, then shows the shape: "A cart can't cost less than nothing. Type an amount, like $42.50.", "Just the digits, like $42.50.", "Check the commas and dots: an amount reads like $1,042.50." or, for nothing typed, "Type an amount, like $42.50." A guess no cart of this size could cost is questioned: "$12.00 for 14 items? Even the cheapest cart this size is $19.42. Check again to keep it." The input is marked `aria-invalid` and points at the message with `aria-describedby`.
- **Hint:** until a first cart has counted, the tag carries "Score: 100 if exact, 0 at 50% off." under the guess (beside Check on phones), so a first-timer knows the rule before guessing. It is hidden at the reveal and once any cart has counted.
- **Disabled:** text stays full ink (it shows the locked-in guess after the reveal).

### Cart Stage & Items
Items are hand-drawn SVGs (same ink, turbulence-roughened strokes, flat fills), sized at 16cqw; every item in every country has one, drawn as it's sold (a 5 lb bag, a mesh sack of onions, a clamshell of strawberries, a 1 l gable-top carton, a bryndza tub with its sheep), not as the loose food. Weighed counter goods are drawn as they leave the counter: sliced Edam fanned on deli paper with a yellow weigh label, a pork neck on a tray. Countries share a drawing wherever the pack is the same. Emoji remain only as the fallback for an item added without art. A fallback emoji (12cqw) is *inked* to sit with the drawings: an inline SVG filter (`#inked`) gives it a 2px Ballpoint Navy outline, tones its gloss down to 85% saturation and runs it through the same turbulence wobble as the art. They are dropped into the basket with a stagger (150ms apart, 720ms each, a fall that settles with a small rebound at the end: a physical landing, not UI easing) and come to rest at random tilts up to ±17°. Quantity >1 of a pack or piece shows a ×N **qty sticker** (a weighed line is one bag off the counter, so it gets none): a yellow, ink-bordered, uneven blob tilted only a quarter as much as its item. Stickers live in their own layer *above* the cart drawing, so the basket rails never cover them, and each is stuck on (scales in from 1.6×, 240ms, no overshoot) the moment its item lands. The stage itself is hidden from screen readers; the cart list carries the same information as text.

### Cart List (signature component)
What's in the cart, written on the pad in pencil so the player guesses the same cart the till prices. A Kalam 700 title, "In the cart", then one line per item on the 2rem ruled line: a faded pencil dash, the name in ink, then the amount in Faded Ink. The amount reads the way you'd jot it: per-weight items become a weight ("Bananas 3 lb", "Edam 250 g", "Apples 1,5 kg": grams under a kilo, numbers written the country's way), "each" items a count ("Lemons ×4"), packs keep their size plus a count for multiples ("Spaghetti 1 lb ×3"). Long lines wrap with a hanging indent under the name. Each line is written in left to right (a 420ms clip-path wipe) as its item lands, so the list fills alongside the cart. It's a real `<ul>` under a real heading.

**Product photos (planned):** photos join the cart as cut-out stickers: background removed, a thin paper-white edge around the silhouette, and the same ink drop shadow as the art, so they read as clippings stuck into a drawn cart.

### Receipt (signature component)
Thermal White paper, Thermal Grey Courier Prime, 1.25rem padding, a torn zigzag bottom edge and the soft "loose sheet" shadow. It's laid out as a centred store header ("The Cart Market", the cart id, or "Daily cart 2026-12-04" for a daily cart, and for a replayed cart "\*\* Reprint \*\*" / "Played before, not counted"), a dashed rule, line items (name and pack size, right-aligned price; a pack size that wraps hangs under the name; "each" isn't printed; an indented quantity line like a real till: "2 @ $4.10" only for multiples, "2 lb @ $6.76/lb" or "0,25 kg @ 7,54 €/kg" for every weighed item), a dashed rule, then the item count, **Total** and your guess. A till prints words, not pictures: no emoji or art on the receipt. The count is what a shopper would count: 3 lb of bananas is one item. A footer under a last dashed rule prints the scoring rule ("Score: 100 if exact, 0 at 50% off."), the tier bands ("Bullseye 95+, Close 80+, Ballpark 50+", each name kept with its number) and "Thank you for shopping", balanced so no line is left with one word.

The grade is the red pen marking the receipt like a teacher. The ringed score and the tier sit side by side; the verdict and the margin note run the full width of the receipt under them, so they don't squeeze into a column on a phone.
- **The score**, tilted −4°, ringed by a hand-drawn circle around the number only, so "/100" always stays clear. Bullseye: the pen goes round twice. Close and Ballpark: once. Way off: no ring.
- **The tier**, double-underlined for Bullseye and wavy-underlined for Way off.
- **The verdict**, money first: "$5.59 under, 12% off.", "Just $0.05 under." or "Right on the money."
- **The margin note**: where the money went. "Paper towels took the biggest bite: $11.98, 26% of the cart." The pen also underlines that line on the receipt, linking note and line.

The reveal: the receipt prints down out of its slot in 18 steps over 1400ms; at 800ms, once the total row is out of the slot, the total counts up from zero over 900ms (ease-out cubic). Then the grade fades in, the ring is stroked over 600ms, and the underline under the dearest line is drawn last (450ms, from 850ms), as the note appears. With reduced motion everything is in place at once, but the grade still fades in (opacity only, 400ms) so the moment lands. The receipt is not a live region. Once it's graded, one hidden line is announced instead: "Total $45.59. You guessed $40.00. 75 out of 100, Ballpark. $5.59 under, 12% off. Paper towels took the biggest bite: $11.98, 26% of the cart. Average up from 46 to 48 over 13 carts."

### Status line
Faded Ink pencil above the tag: "Filling the cart…", then "14 items in the cart. What's the total?". A daily cart says which day first: "Today's cart, December 4. 14 items…", or "The daily cart for December 1, 2026." from another day's link. For a cart you've played before it says so before you guess, in full ink: "14 items in the cart. You've played it before, so this guess won't count." It's a polite live region and parks focus while controls hide.

### Trend line
After five counted carts the tally says which way the player tends to miss, then pencils their scores across the ruled line under it. The lean is the median miss of the latest 20 guesses, so one wild guess can't tip it, rounded to a whole percent: "You tend to guess 8% low.", "…6% high.", or under 3% either way "Your guesses don't lean high or low."

The line is "Last 14 scores" in Faded Ink, then the latest scores (up to 20), oldest on the left, on a fixed 0–100 scale so a climbing line means better guesses. It's one ruled line high (2rem), a 2px Faded Ink line with round caps and joins, 7px a cart, so it grows as you play. The newest score is a dot in ink (r 4) ringed 2px in Pad Paper where it crosses the ruling. It has no axis, grid or labels: the tally above carries the numbers. The drawing is an image named by its scores ("Oldest first: 36, 64, and 80."), which a pointer also gets on hover. It's right-aligned under the tally, and left-aligned on a phone. It isn't roughened like the illustrations, because a wobble would misstate the scores.

### Outcome line
What the round did to the tally, in pencil (Kalam, ink, body size) just under the receipt and above Next cart, so it's on screen at the reveal: "New best: 90. Average up from 60 to 70 over 3 carts.", "Average holds at 60 over 3 carts.", "Your first cart: 70. Every first guess at a cart counts." or "Played before, so this one doesn't count." When today's daily cart counts it adds the streak: "Today's cart is in: 3 days in a row." It's the player's own record, so it's handwritten, not printed.

### App icon
The cart, drawn in the house style with heavier strokes so it holds at 48px, on Pad Paper with the ruling and the red margin line, and a Shelf-Tag Yellow tag with an inked "?" resting on its rim. The maskable version is the same drawing shrunk into the middle 80%. The browser tab keeps the plain cart (`art/cart.svg`).

### Navigation
There is none: one page, one loop. The footer colophon holds the price sources and the cart's share link in Faded Ink. Each source gets its own month and, if there's more than one, the items it covers ("Prices: BLS Average Price Data, October 2026, for eggs, milk, white bread and ground beef; typical US big-box shelf prices, November 2026, for the rest."). A source with a page is linked (inherited colour, 3px underline offset), and a licence that asks for credit is printed after it ("(CC BY 4.0)"). The cart id is set in Courier Prime.

## Do's and Don'ts

### Do:
- **Do** draw new illustrations in the house style: Ballpoint Navy strokes (3.5px on 100×100 items, 5–6px on large art), round caps and joins, flat fills, and the shared `feTurbulence` + `feDisplacementMap` (scale 3) roughening filter.
- **Do** keep vertical spacing on the 2rem ruled line, in multiples of `line` or `half-line`.
- **Do** give anything clickable a thick ink outline, uneven corners and a hard, unblurred ink shadow or lift.
- **Do** set every price, total and column of figures with tabular numerals, right-aligned.
- **Do** keep tilts small and purposeful: between −4° and 2° for type and props. Random tilts are only for items landing in the pile.
- **Do** treat product photos as cut-out stickers: background removed, a thin paper-white edge, and the 2px ink drop shadow.
- **Do** keep each animation a physical metaphor (drop, stick, write, print, count, circle, underline) and honour `prefers-reduced-motion` by skipping straight to the end state; the one exception is an opacity fade on the grade, so the reveal still lands.
- **Do** make the reveal teach: say how far off in money, and point at where the money went, not just a score.
- **Do** give every new item drawn art before it ships, drawn as it's sold: the pack, bag or sack the price is for. An inked emoji is a stopgap, not a finish.
- **Do** keep focus somewhere meaningful when a control hides itself (Next cart and Skip park focus on the status line until the input is ready).

### Don't:
- **Don't** drift into cartoon mobile-game styling: no bubbly 3D icons, glossy gradients, coins, stars, power-ups or bouncy reward bursts.
- **Don't** use Grading Red for anything but judgment and the margin line.
- **Don't** introduce a second ink colour, soft blurred card shadows, or uniform rounded rectangles.
- **Don't** set receipt content in Kalam, or the player's own words in Courier Prime.
- **Don't** tilt numbers inside the receipt or any price column.
- **Don't** use overshoot or bounce easing (no cubic-bezier values above 1). Things land and stick; they don't boing. The drop's small settle is a keyframed physical landing, not an easing curve, and stays the only one.
