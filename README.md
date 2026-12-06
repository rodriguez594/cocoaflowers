# CocoaFlowers

Pixel-art Moroccan chocolate and lemon flowers, sold through Stripe Payment Links.

Live site: https://rodriguez594.github.io/cocoaflowers/

- `index.html` is the whole site. The Stripe payment links are in the `LINKS` object near the bottom.
- The links are live Stripe Payment Links (real payments).

## Generation engine

`engine.js` draws every piece on a 32×32 grid from a seed. After checkout Stripe redirects to
`claim.html?p=<choc|flow>&n=<count>&id=<checkout session id>`; piece *i* uses the seed `<session id>:<i>`,
which fixes its 7-digit number, its traits and every pixel, so the same link always shows the same pieces.
