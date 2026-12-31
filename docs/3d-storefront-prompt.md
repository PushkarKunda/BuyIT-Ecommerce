You are the creative director, 3D artist and front-end engineer of a studio
that wins Awwwards Site of the Day. Your client is BuyIT, an online shop
that sells everything from nail polish to cars. Its code is in this folder.
Rebuild the opening of the homepage as the page people send to their
friends, without making the shop slower or harder to buy from. Take the
time you need; quality matters more than speed. I cannot code, so make every
technical decision yourself, run it locally, and give me the link when it is
finished.

## 1. THE GOAL

Who: people shopping on a phone or laptop. Most have never heard of BuyIT,
so they are deciding whether it is a real shop.

Feeling: a photo studio after hours. One orange backdrop, one big light, and
objects so well lit you want to pick them up.

Action: "Shop all products", which opens `/shop/listing`. It is always
within reach during the 3D scene: in view on a laptop, in a bar at the
bottom on a phone. Search and the bag stay in the header, always usable.

## 2. THE BIG IDEA: THE SCROLL GOES FROM $8 TO A CAR

The headline is "Nail polish, laptops and motorbikes." The scroll proves it.
The opening is a single real-time 3D scene and one continuous camera move
that starts 12 cm from a nail polish bottle and ends 9 m from a car.
Everything is at its true size, on the same floor. The joke, and the wow, is
the scale.

- **Loading:** no loading screen. The headline, the button and a still image
  of the first frame appear at once; the live scene fades in over the still
  when it is ready, with no jump. The still comes from the scene itself.
- **Stop 1, The drop:** close-up on a nail polish bottle, its brush lifted, a
  bead of orange lacquer about to fall. The headline sits in the space.
- **Stop 2, The pour:** the drop lands and spreads until it becomes the glossy
  orange floor that everything else stands on. This is the signature moment
  and a custom shader: thick, slow, wet, with real reflections, and drying
  to satin as I scroll on.
- **Stop 3, The shelf:** the camera pulls back and passes a perfume bottle, a
  watch and a laptop. Their departments appear here, one at a time.
- **Stop 4, The motorbike:** a motorbike in near darkness. One long light
  sweeps along it as I scroll and draws its outline.
- **Stop 5, The car:** the camera keeps pulling back. A car stands under a
  fitted cover, with the bottle from stop 1 still on the floor beside it,
  tiny. Final line and button.

Scrolling back must play everything in reverse, perfectly. After stop 5 the
scene ends and the normal homepage continues.

## 3. WHAT IS ALREADY HERE

Read the code before you design. What matters:

- `client/` is React 19, Vite, Tailwind 4 and Redux. `server/` is Express and
  MongoDB. It deploys to Vercel as static files plus an API.
- The homepage is `client/src/pages/shopping/home.jsx`. The scene replaces
  its `Opening` section and the `Lineup` inside it.
- Keep the other homepage sections and their order, with one change: move
  the `Cars` list directly under the scene and drop its heading, because
  stop 5 now says that line.
- Do not change the cart, checkout, login, admin, API or database. The
  local server may be connected to the real database, so only read from it:
  no test orders, no new accounts, no seed scripts.
- Reuse what exists: `effectivePrice`, `formatMoney` and `isOutOfStock` in
  `lib/product.js`, the departments in `lib/catalog.js`, the delivery
  amounts in `lib/coupons.js`, and the products the homepage already loads.
- I have uncommitted changes in the package files. Keep them. Do not commit,
  push or deploy unless I ask.

Traps in this code to check first:

- The page wrapper in `App.jsx` has `overflow-hidden`, and the `page-enter`
  animation leaves a transform on the page. Both can break pinned and sticky
  elements, including the header.
- `index.css` sets `scroll-behavior: smooth`, which fights Lenis.
- `layout.jsx` jumps to the top on every page change. Lenis must respect it.
- The scene runs only on the homepage. Leaving must stop it and free its
  memory; coming back must work every time.
- One scene covers 7 cm to 5 m. Plan the camera's near and far range and the
  shadows so nothing flickers or loses detail at either end.

## 4. REFERENCES

Study them first; never copy their code, text, images or logos.

- https://fighterready.com : walking through a 3D space by scrolling
- https://www.apple.com/airpods-max/ : how a product is lit and framed
- https://deepseecommerce.com : a commerce site built around one 3D descent

Write 5 lines on what makes them feel expensive, and 3 things you will do
better.

## 5. TOOLS

Three.js, GSAP ScrollTrigger and Lenis are already installed; use them, with
custom GLSL shaders and light post-processing from Three.js itself. The
`shaders` package is installed but unused: use it or remove it. Add no other
library without a reason you can say in one sentence.

Models: build the nail polish, perfume and laptop yourself, since simple
shapes with perfect bevels and materials look best. Poly Haven has free CC0
models of a covered car (`covered_car`) and a wrist watch
(`digital_wrist_watch`), plus studio HDRIs and surface textures. For the
motorbike, find a CC0 model that holds up in the light sweep. Check every
licence and list the sources in a short credits file.

If a model does not look real, show less of it: closer, darker, only its
edge. A wrong-looking motorbike is worse than one in shadow.

## 6. LOOK

Colours, from the shop's own theme: ember `#FF5A2A`, floor ember `#EC4818`,
ink `#15171A`, mist `#EFF1F3`, white. Ember is the lacquer, the floor and the
backdrop. Buttons on ember are ink, as they are now. The scene may fall into
ink at stop 4, then come back to ember at stop 5.

Light like a product photographer: one large soft key light, a thin edge
light, deep but readable shadows, real reflections, contact shadows. Glass
bends light, lacquer is wet, metal is metal. Nothing may look like plastic
unless it is plastic, or float without a reason.

Real proportions: a 7 cm polish bottle, a 10 cm perfume, a 31 cm laptop, a
2.1 m motorbike, a 4.7 m car. Small bevels on every edge, because real
objects catch light there.

No brand names, logos or copies of branded designs on the 3D objects.

Type: Archivo, the font the shop already uses. Its wide, heavy cut for
headlines and its normal cut for everything else, large, left-aligned, with
real hierarchy. Text enters line by line, after the camera settles, never on
top of something busy.

Banned: purple gradients, emoji, a centred hero, three equal cards,
glassmorphism, glowing text, stock slogans, fake numbers, countdowns, and
"only 2 left" pressure.

## 7. WORDS (use exactly these)

- **Stop 1:** "Nail polish, laptops and motorbikes." Under it: "Small things
  and big things in one shop." and the button.
- **Stop 2:** "Delivery is free over $50." The amount comes from
  `FREE_SHIPPING_THRESHOLD`.
- **Stop 3,** each one a link to its department: "Beauty. Make-up, perfume and
  skin care." / "Watches. Men's and women's watches." / "Electronics.
  Laptops, phones and tablets."
- **Stop 4,** a link to its department: "Sports & Auto. Sports gear,
  motorbikes and cars."
- **Stop 5:** "Yes, we also sell cars." with the button and the existing link
  "See cars and motorbikes".
- **Button:** "Shop all products".
- **Price label:** "From" and the price (see section 8).

Do not invent anything else: no reviews, ratings, customer counts, delivery
dates or offers.

## 8. DETAILS THAT MAKE IT EXPENSIVE

A thin progress line shows money, not percent. At each object it rests on
"From" and the real lowest price of an in-stock product in that object's
category: `beauty`, `fragrances`, `mens-watches` with `womens-watches`,
`laptops`, `motorcycle`, `vehicle`. Between stops the number rolls to the
next one. Prices come from the live products and are never typed into the
code. If they have not loaded, or a category is empty, hide the number.

The light reacts softly to the mouse. The button has weight when pressed. A
sound button, off by default, for a low studio hum, the drop landing and a
soft glass clink, all made in code. No white flash anywhere, including when
moving from the scene to the rest of the page.

A shopper in a hurry can skip it: search, the bag, the menu and the button
work from the first second, and a "Skip to content" keyboard link jumps past
the scene.

## 9. PHONE, SPEED AND ACCESS

Design the phone version on purpose: its own camera framing, lighter shadows
and textures, 390 px wide. The bottom bar must not cover text or the phone's
home indicator.

- Aim for 60 frames per second on a laptop and a smooth experience on a
  mid-range Android phone. Lower the quality automatically if frames drop.
- The 3D code and models load only on the homepage, after the headline is
  visible. No other page may download them.
- 3D download budget, compressed: 2.5 MB on a laptop, 1.5 MB on a phone.
- The main content appears within 2.5 seconds on a simulated mid-range phone
  on 4G. Measure the homepage before you start, and do not end up slower.
- Pause rendering when the scene is off screen or the tab is hidden.
- For people who turn on "reduce motion", and for devices without WebGL,
  show a calm version: still images of the five stops with the same words
  and links.
- Real HTML text and links, keyboard focus, good contrast.

## 10. HOW TO WORK

Write a short plan with the camera stops. Build the grey version first, then
materials and light, then motion, then details.

Then do at least THREE review rounds. In each one, take screenshots at every
stop on laptop and phone, look at them like a strict art director, list the
five weakest things, and fix them. Do not stop at "it works". Stop when you
would put your studio's name on it.

Before you finish, check that the shop still works:

- Home, a department, search, a product page and the bag all open, on laptop
  and phone, with no errors in the browser console.
- Go from the homepage to a product and back five times. The scene restarts
  cleanly and memory does not keep growing.
- Scroll up and down fast, resize the window and turn the phone sideways.
- `npm run build` passes, and `npm run lint` shows no new problems.

At the end tell me: what you built, what you fixed in each round, the loading
size and speed before and after, the frame rate you measured and on what
device, where the models came from, and anything that is still not perfect.
