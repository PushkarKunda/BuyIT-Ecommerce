# The 3D opening

The homepage opening is one real-time scene and one camera move, driven by
scroll. The brief is in [3d-storefront-prompt.md](3d-storefront-prompt.md).

## What makes the references feel expensive

1. One subject at a time, given most of the screen and nothing to compete with.
2. The light moves more than the object does.
3. The camera never cuts, so you always know where you are.
4. Very few words, set large, that arrive once the picture has settled.
5. Materials that behave: metal streaks, glass bends, dark areas stay dark.

What we do better:

1. The shop works from the first second. There is no loading screen.
2. The scroll says something true about this shop: real sizes, real prices.
3. A slow phone, or someone who prefers less motion, gets the same words,
   pictures and links as still images.

## Camera stops

One unit is one metre. Everything is at its real size on one floor.

| Stop | Scroll | Camera distance | On screen |
|---|---|---|---|
| 1 The drop | 0% | 0.23 m | Nail polish, brush lifted |
| 2 The pour | 23% | 0.4 m | Lacquer spreads into the floor |
| 3 The shelf | 38%, 50%, 63% | 0.3 m to 1 m | Perfume, watch, laptop |
| 4 The motorbike | 80% | 5.4 m | Darkness, one light sweeping |
| 5 The car | 95% | 11.6 m | Covered car, everything else tiny beside it |

## Files

- `client/src/components/shopping/opening/index.jsx`: words, links, price
  line, and the choice between live scene and still images.
- `scene.js`: renderer, light, camera and the scroll timeline.
- `objects.js`: the polish, perfume and laptop, plus model loading.
- `floor.js`: the lacquer shader and the floor reflection.
- `sound.js`: the optional sound.
- `client/public/opening/`: models and still images.

The still images are frames of the scene. If you change how the scene looks,
capture them again, or the picture will jump when the live scene fades in.

## Model credits

All CC0 (public domain).

- Covered car: Poly Haven, https://polyhaven.com/a/covered_car (cover recoloured)
- Wrist watch: Poly Haven, https://polyhaven.com/a/digital_wrist_watch (strap bent into a loop, new dial made in code)
- Motorbike: Mint (AI-generated model), https://mint.gg/free-3d-models/naked-street-motorcycle
- Nail polish, perfume, laptop and studio light: made in code for BuyIT.

## Seeing it on a computer with reduced motion

People who turn off animations get still images. To see the live scene
anyway, add `?3d` to the address: `/shop/home?3d`.
