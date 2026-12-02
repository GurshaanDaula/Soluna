# Soluna Foundation website

A static, multi-page website for the Soluna Foundation, written in plain HTML, CSS and JavaScript. It has no build step and no dependencies.

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Home: mission, focus areas, approach, call to action |
| `about.html` | Story behind the name, mission, vision, values, who we serve |
| `programs.html` | All focus areas, with a filter by audience, plus an FAQ |
| `get-involved.html` | Donation picker and volunteer sign-up form |
| `partners.html` | Partner types, how partnership works, partner enquiry form |
| `contact.html` | Contact form, contact details, accessibility & privacy |

## Structure

```
DESIGN.md               design system: colours, type, spacing, components (read first)
css/styles.css          design tokens (match DESIGN.md) and all styles
js/main.js              nav, header theme, program filter, donation picker, forms (+ no-motion fallbacks)
js/motion.js            smooth scroll and scroll animations (GSAP ScrollTrigger + Lenis, from CDN)
js/orb3d.js             3D sun/moon for the home hero (three.js, from CDN)
assets/img/             original logo (PNG), the SVG sun mark (header, favicon) and moon mark
```

## Run locally

```
python -m http.server 8080
```

Then open http://localhost:8080.

## Before launch

- **Contact details:** the email, phone and address on `contact.html` are placeholders.
- **Forms:** validation runs in the browser, but nothing is sent anywhere yet. Connect the forms to a handler such as Formspree, Netlify Forms or your own backend (see `initForms` in `js/main.js`).
- **Donations:** the picker shows amounts in CAD. It needs a payment provider such as Stripe, CanadaHelps or PayPal before it can take gifts. The impact examples are illustrative.
- **Charity number:** if the Foundation is registered, add its registration number to the footer.
