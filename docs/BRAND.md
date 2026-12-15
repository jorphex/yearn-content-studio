# Brand and design tokens

Use official Yearn cues from the [Yearn Press Kit](https://presskit.yearn.fi).
[Tokens](../assets/public/brand/tokens.json) record the marketing values.
Checks keep recorded values consistent with this guide.

## Palette

| Token | Value | Use |
| --- | --- | --- |
| Yearn Blue | `#0675F9` | Primary brand color, accents and marks |
| White | `#FFFFFF` | Logo and symbol backgrounds |
| Black | `#000000` | Print fallback and text |
| Grey 100 | `#F4F4F4` | Light UI fill |
| Grey 200 | `#EBEBEB` | Light UI fill |
| Grey 300 | `#E1E1E1` | Light UI fill |
| Grey 400 | `#9D9D9D` | Mid UI fill |
| Grey 500 | `#7E7E7E` | Mid UI fill |
| Grey 600 | `#5B5B5B` | Secondary labels |
| Grey 700 | `#424242` | Secondary labels |
| Grey 800 | `#282828` | Dark UI fill |
| Grey 900 | `#0C0C0C` | Dark UI fill |

The primary palette is Blue, White and Black. Use these colors for contrast.
Grey tints extend the palette for UI, charts and diagrams.
Secondary families (Metaverse Sunset, Disco Salmon, Tokyo Party, Up Only Green) add depth.
Use secondary colors as panels or accents, not as brand marks.
The full tint ladder is recorded in [presskit-capture.md](../assets/references/presskit-2026-11-01/presskit-capture.md).

The archived press-kit README in yearn/yearn-assets records older blues.
It lists `#0657F9` primary, `#095EB5` and `#0077FC` secondary.
The presskit page records `#0675F9`. Use the presskit value.

## Type

| Typeface | Role | Availability |
| --- | --- | --- |
| Aeonik | Primary: headlines, body and logo type | Commercial; buy from CoType Foundry |
| Aeonik Mono | Supporting: numerals in web applications | Commercial |
| Aeonik Fono | Supporting: sign-offs, headlines and numerals | Commercial; bundled licensed copies |

Use Aeonik for almost everything. Use Aeonik Mono for metrics and aligned numerals.
Do not set long paragraphs in the supporting typefaces.
The local font files come from the original Yearn templates and a CoType purchase.
Packages are in-house artifacts. Font files may ride along; do not publish them publicly.
Aeonik Fono ships in Regular, Bold, Light, Medium, Thin, Air and Black.

## Marks

| Asset | Role |
| --- | --- |
| `brand/YEARN_LOGO_BLUE_RGB.svg` | Primary landscape logo on white |
| `brand/YEARN_LOGO_WHITE_RGB.svg` | Landscape logo on dark backgrounds |
| `brand/YEARN_LOGO_BLACK_RGB.svg` | Landscape logo when color cannot print |
| `brand/YEARN_SYMBOL_BLUE_RGB.svg` | Primary symbol on white |
| `brand/YEARN_SYMBOL_WHITE_RGB.svg` | Symbol on dark backgrounds |
| `brand/YEARN_SYMBOL_BLACK_RGB.svg` | Symbol when color cannot print |
| `brand/YEARN_TOKEN_BLUE_RGB.svg` | Token symbol; social avatar |

Paths above are relative to `assets/public/`.
The full-color logo and symbol only appear on white backgrounds.
Use white versions on dark backgrounds. Use black versions when color cannot print.
Clear space equals x1 Yearn symbol on every side.
Minimum sizes: logo 85 px wide on screen or 30 mm in print; symbol 40 px or 15 mm.
Use one Yearn mark per frame. Count marks already visible inside app screens.
Keep mark colors and proportions. Use the actual SVG or PNG, not a redraw.
Source records and hashes are in [catalog.json](../assets/catalog.json).
The recorded sources do not grant new trademark rights.

## Image style

Established Yearn image system: 1600 × 900 CSS px at 2×.
Use the [weekly card templates](../video/weekly/templates/) for this style.

| Token | Value | Use |
| --- | --- | --- |
| Background | `#0A0D13` | Warm near-black canvas |
| Ink | `#F5F1E8` | Cream text |
| Muted | `#8B94A4` | Secondary labels |
| Steel | `#606876` | Dim series |
| Rule | `#23262E` | Hairlines |
| Accent | `#3E8BFF` | In-house blue; important elements and winning series |
| Drop | `#C26052` | Reserved for regressions |

Use the official Yearn blue `#0675F9` on important elements and surfaces.
Use the in-house blue `#3E8BFF` or dark blues for backgrounds and secondary elements.
On dark canvases use the white symbol. Keep the soft blue glow and film grain.
Max two hues per image. `--drop` marks regressions only.

## Voice

Strapline: "Learn the language of the future of finance."
Use flexible sign-offs for bespoke product messages.
Saved reference images: [strapline.png](../assets/references/presskit-2026-11-01/strapline.png) and [sign_off.png](../assets/references/presskit-2026-11-01/sign_off.png).

The tone guide records "Write code, talk human." Saved at [YEARN_TONE_OF_VOICE_GUIDE.pdf](../assets/references/presskit-2026-11-01/YEARN_TONE_OF_VOICE_GUIDE.pdf).
Summary: clear copy over complexity; social-first voice; crypto native; collaborative and cultural; confident.
Quote the guide where wording matters. Do not paraphrase it silently.

## Motion and accessibility

Keep complete app screens faithful. Explain essential actions with larger external labels.
Keep text, arrows and devices clear of each other and player controls.
Keep headlines direct and omit final periods. Remove decorative labels and repeated branding.
Skip eyebrow labels above headlines. Keep footers to one small line, such as a share price or date.
Keep captions low, near the bottom edge. Keep small film text at 20 px or larger.
Avoid numbered items in visuals; let position and order speak.
Use real asset marks for tokens and protocols; do not substitute text chips.
Keep visible keyboard focus and practical touch targets.
Use 1080 × 1080 at 30 fps for Twitter films unless a release states otherwise.
Animate from frame numbers. Keep identical input frames deterministic.

Font files are licensed copies; brand marks carry no separate project license recorded.
