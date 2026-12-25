# Soft painted backdrops for the pictures that are single objects (a key, a bus, an elephant ...).
# They are cut from empty corners of the app's own paintings, lightly blurred, so an object looks like
# it stands in the same painted world as the people. Used from CSS (block 117), one small file each.
#   python3 src/art/backs.py REPO OUTDIR
import sys, os
from PIL import Image, ImageFilter, ImageEnhance, ImageOps
repo, out = (sys.argv + [".", "."])[1:3]
N = 288
# name: (painting, x0, y0, x1, y1 in shares, mirror?, blur, brightness, colour)
B = {
  "table":  ("tren", .715, .335, 1, .80, True, 1.6, 1.04, .95),
  "room":   ("rong", .795, .50, 1, 1, True, 3.0, 1.09, .92),
  "park":   ("k-congvien", .30, .22, 1, .92, False, 2.2, 1.07, .9),
  "hill":   ("k-que", .30, .36, .96, 1, False, 2.0, 1.07, .9),
  "sky":    ("k-troi", .04, .02, .96, .94, False, 1.4, 1.04, .95),
  "sea":    ("k-bien", .16, .08, 1, .92, False, 1.8, 1.04, .95),
  "street": ("k-cay", .34, .34, 1, 1, False, 1.8, 1.08, .9),
}
def make(name):
    p, x0, y0, x1, y1, mir, bl, br, co = B[name]
    im = Image.open(os.path.join(repo, "img/p/x-c-%s.webp" % p)).convert("RGB"); W, H = im.size
    if name == "room":   # the window wall of the empty classroom on top, a wooden floor below
        c = Image.open(os.path.join(repo, "img/p/x-c-khongai.webp")).convert("RGB"); wall = c.crop((0, int(.055*c.size[1]), int(.475*c.size[0]), int(.375*c.size[1]))).resize((400, 270), Image.LANCZOS)
        fl = im.crop((int(.80*W), int(.70*H), W, H)); w, h = fl.size; two = Image.new("RGB", (w*2, h)); two.paste(ImageOps.mirror(fl), (0, 0)); two.paste(fl, (w, 0))
        im = Image.new("RGB", (400, 400), (236, 222, 206)); im.paste(wall, (0, 0)); im.paste(two.resize((400, 120), Image.LANCZOS), (0, 280)); mir = False
    else: im = im.crop((int(x0*W), int(y0*H), int(x1*W), int(y1*H)))
    if mir:
        w, h = im.size; m = Image.new("RGB", (w*2, h)); m.paste(ImageOps.mirror(im), (0, 0)); m.paste(im, (w, 0)); im = m
    w, h = im.size; s = min(w, h); im = im.crop(((w-s)//2, h-s, (w-s)//2+s, h)).resize((N, N), Image.LANCZOS)
    im = im.filter(ImageFilter.GaussianBlur(bl*N/256)); im = ImageEnhance.Brightness(im).enhance(br); im = ImageEnhance.Color(im).enhance(co)
    # a touch of light in the middle lifts the object off the scene
    g = Image.radial_gradient("L").resize((int(N*1.25),)*2).crop((N//8, N//8, N//8+N, N//8+N)); g = ImageOps.invert(g).point(lambda v: int(max(0, v-70)*.42))
    im.paste(Image.new("RGB", (N, N), (255, 253, 244)), (0, 0), g)
    return im
# which backdrop stands behind which object. t table, r room, p park, h hill, s sky, w water, d street, n plain (signs, arrows, numbers)
KIND = {
 "p": "dog dog-face cat cat-face black-cat bird duck chicken rooster parrot butterfly snail rabbit monkey monkey-face giraffe elephant sloth honeybee ant lizard paw-prints footprints hibiscus bouquet cherry-blossom seedling potted-plant wilted-flower lotus tanabata-tree four-leaf-clover herb ferris-wheel balloon baby boy girl child man woman person old-man old-woman older-person person-walking person-running person-standing person-bowing person-curly-hair person-cartwheeling person-juggling person-in-lotus-position person-raising-hand person-shrugging person-gesturing-no person-facepalming woman-dancing busts-in-silhouette bust-in-silhouette person-with-veil person-in-tuxedo wedding pregnant-woman pregnant-man breast-feeding round-pushpin bicycle soccer-ball basketball stadium womans-hat person-fairy ninja",
 "h": "horse cow cow-face goat pig pig-face water-buffalo tiger lion hippopotamus deer kangaroo snake turtle mouse-face rat mosquito cockroach mountain national-park deciduous-tree evergreen-tree palm-tree fallen-leaf maple-leaf leaf-fluttering-in-wind sheaf-of-rice man-farmer desert hole rock compass world-map fire firecracker triangular-flag railway-track station locomotive train headstone shinto-shrine telescope derelict-house carrot ghost jack-o-lantern",
 "s": "sun sun-with-face sun-behind-cloud sun-behind-small-cloud sun-behind-rain-cloud cloud cloud-with-rain cloud-with-lightning-and-rain wind-face cyclone snowflake dashing-away rocket airplane airplane-arrival airplane-departure dove sunrise sunrise-over-mountains sunset umbrella umbrella-with-rain-drops thermometer hot-face cold-face alien shooting-star star glowing-star rosette sparkles high-voltage crescent-moon full-moon globe-showing-americas globe-showing-asia-australia globe-showing-europe-africa globe-with-meridians thought-balloon speech-balloon left-speech-bubble flexed-biceps musical-note musical-notes heart-hands two-hearts red-heart grey-heart beating-heart heart-with-arrow statue-of-liberty party-popper fireworks trophy 1st-place-medal crown chequered-flag loudspeaker megaphone",
 "w": "fish crab squid spiral-shell ferry ship sailboat canoe water-wave ring-buoy beach-with-umbrella desert-island person-swimming bubbles hot-springs droplet sweat-droplets pouring-liquid thong-sandal shorts",
 "d": "bus minibus taxi oncoming-taxi automobile oncoming-automobile racing-car motorcycle motor-scooter pickup-truck delivery-truck ambulance police-car police-car-light police-officer motorway metro horizontal-traffic-light vertical-traffic-light stop-sign fuel-pump construction building-construction office-building department-store convenience-store hotel hospital bank school church hindu-temple classical-building factory house houses house-with-garden japanese-post-office cityscape postbox bridge-at-night night-with-stars wheel oil-drum barber-pole guard rescue-workers-helmet shopping-cart ladder brick",
 "r": "chair bed couch-and-lamp door window mirror toilet shower bathtub plunger broom sponge soap lotion-bottle toothbrush razor basket wastebasket television radio desktop-computer light-bulb electric-plug telephone-receiver elevator potted-plant coat dress jeans t-shirt running-shirt socks running-shoe top-hat billed-cap backpack luggage handbag clutch-bag purse shopping-bags hammer-and-wrench wrench carpentry-saw hook file-cabinet printer framed-picture chart-increasing chart-decreasing bar-chart bell bellhop-bell teacher man-teacher office-worker health-worker woman-health-worker mechanic judge cook person-getting-haircut person-getting-massage person-lifting-weights crutch broken-chain folding-hand-fan red-paper-lantern candle clapper-board performing-arts bookmark-tabs studio-microphone microphone headphone level-slider",
}
FOOD = "avocado bacon baguette-bread banana beer-mug bento-box beverage-box birthday-cake bottle-with-popping-cork bowl-with-spoon bread bubble-tea burrito candy chestnut chopsticks clinking-beer-mugs clinking-glasses coconut cooked-rice cooking croissant cucumber cup-with-straw curry-rice cut-of-meat dumpling ear-of-corn egg fondue fork-and-knife-with-plate french-fries fried-shrimp garlic glass-of-milk grapes green-apple green-salad hot-beverage hot-pepper ice jar kitchen-knife leafy-green lemon lime mango melon mushroom onion pancakes peach peanuts pie pineapple popcorn pot-of-food potato poultry-leg red-apple rice-ball sake salt shallow-pan-of-food shaved-ice shortcake shrimp soft-ice-cream spaghetti spoon steaming-bowl takeout-box tangerine teacup-without-handle tomato tropical-drink watermelon wine-glass"
def kind(f, sym):
    if f in sym or f.endswith(("-circle", "-square")) or f.startswith(("keycap", "input-", "red-question", "white-question", "red-exclamation", "hundred", "red-triangle")): return "n"
    for k, v in KIND.items():
        if f in v.split(): return k
    if f.endswith("-face") or f.startswith(("face-", "smiling-face", "star-struck", "rolling-on")) or f in "ear eye eyes nose mouth foot leg tooth brain lungs anatomical-heart bone hugging-face".split() or "hand" in f or "thumbs" in f or "finger" in f or f in "raised-fist speaking-head index-pointing-up".split(): return "s"
    return "t"        # food and small things stand on a table
NAMES = {"t": "table", "r": "room", "p": "park", "h": "hill", "s": "sky", "w": "sea", "d": "street"}
def write(r, folder, p):
    global repo; repo = r
    for n in B: make(n).save(os.path.join(folder, "bg-%s.webp" % n), quality=78, method=6)
    sl = {v for k in ("map", "emo", "tile", "ico") for v in p.get(k, {}).values() if not v.startswith("x-")}
    p["bg"] = {f: kind(f, p["sym"]) for f in sorted(sl) if kind(f, p["sym"]) != "t"}   # not in the list = table
    import collections; print("backdrops", dict(collections.Counter(p["bg"].values())), "table", len(sl) - len(p["bg"]))
if __name__ == "__main__":
    os.makedirs(out, exist_ok=True)
    for n in (sys.argv[3:] or B): make(n).save(os.path.join(out, "bg-%s.webp" % n), quality=78, method=6)
    print(sum(os.path.getsize(os.path.join(out, "bg-%s.webp" % n)) for n in B if os.path.exists(os.path.join(out, "bg-%s.webp" % n)))//1024, "KB")
