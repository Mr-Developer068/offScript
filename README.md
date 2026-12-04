# OFFSCRIPT — frontend-only sneaker store (HTML + CSS + vanilla JS)

## Run locally
Open `index.html` in a browser, or serve the folder:
`python3 -m http.server 8000` then visit http://localhost:8000
(Fonts load from Google Fonts; offline it falls back to Impact / system fonts.)

## Images
`assets/images/*.jpg` were screenshots of the Figma design (labels, buttons and stickers baked in, ~170px wide).
They have been cleaned (baked-in UI removed, borders cropped) and upscaled 4x. They are still derived from
low-res screenshots, so for pixel-perfect results replace each file with a clean Figma export (same filename,
no overlays, @2x/@3x). `hero.jpg` keeps its "100% your own thing" sticker as part of the photo.

## Features
Sticky header + mobile hamburger, hero, marquee, category cards (filter + scroll), two product sections,
a Shop All section (category chips, Sale filter, sorting), live search (name/category/colour),
product modal with required size selection, cart drawer (qty, remove, subtotal, free-shipping bar),
wishlist drawer (add to bag with size), demo checkout with validation, newsletter with duplicate handling,
toasts, IntersectionObserver reveals, reduced-motion support.
localStorage keys: `os_cart`, `os_wish`, `os_subs`, `os_orders`.

## Limitations
Demo only: no payments or backend. Placeholder images. Shipping fee (₹99 under ₹2,999) is illustrative.
