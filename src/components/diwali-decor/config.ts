/**
 * DIWALI DECOR — SINGLE ACTIVATION SWITCH
 * ---------------------------------------
 * All festive hero visuals live in this folder:
 *   - RopeLantern.tsx        (pullable lamp, left)
 *   - HeaderLightStrip.tsx   (light-bulb line, left)
 *   - HeroDiyaDuo.tsx        (two glowing diyas, left of the marquee)
 *   - DiwaliFireworks.tsx + CrackerStationArt.tsx
 *                            (rocket crackers on the right + bursting particle canvas in the hero background)
 *
 * When this flag is false, none of the above components render and their CSS/animations
 * are never loaded. Layout placeholders are kept, so nothing shifts.
 *
 * To show the decor again (e.g. during an occasion), ask the agent to
 * "activate diwali decor" — it only needs to set this value to true.
 * To hide it again, set it back to false.
 *
 * Positions, sizes and animations are defined in the component files and their
 * sibling CSS files. Do not edit those when simply toggling the decor.
 */
export const DIWALI_DECOR_ENABLED = false;
