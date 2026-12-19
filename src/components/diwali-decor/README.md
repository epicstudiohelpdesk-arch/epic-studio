# Diwali Decor

Every festive visual/animation used in the hero area is isolated in this folder so it can be switched off and back on as one unit.

## What lives here

| File | Visual | Rendered at |
| --- | --- | --- |
| `RopeLantern.tsx` + `rope-lantern.css` | Pullable hanging lamp (left) | `src/components/Header.tsx` |
| `HeaderLightStrip.tsx` + `header-light-strip.css` | Hanging light-bulb line (left) | `src/components/Header.tsx` |
| `HeroDiyaDuo.tsx` + `hero-diya-duo.css` | Two animated diyas (left, on the marquee) | `src/components/HeroSection.tsx` |
| `DiwaliFireworks.tsx` + `diwali-fireworks.css` + `CrackerStationArt.tsx` | Rocket crackers (right) + bursting fireworks canvas (hero background) | `src/components/HeroSection.tsx` |
| `config.ts` | The single on/off switch | imported by `Header.tsx` and `HeroSection.tsx` |

## Activate / deactivate

Open `config.ts` and change exactly one line:

```ts
export const DIWALI_DECOR_ENABLED = true;  // on
export const DIWALI_DECOR_ENABLED = false; // off (current state)
```

An agent asked to **“activate diwali decor”** should only flip that constant to `true`. No component, CSS, positioning, or animation code needs to be touched — the decor returns to the exact same positions because the mounts and styles are unchanged.

When the flag is `false`, the components are not rendered at all, so their CSS, matter-js physics, and canvas animation loops are not loaded or run. The invisible layout slot in the header is intentionally kept so the nav does not shift between states.

## Desktop/mobile behaviour

The existing responsive behaviour is preserved: the lantern, light strip, diyas and fireworks/crackers only mount on desktop/tablet widths (>768px) and are hidden on mobile, exactly as before.
