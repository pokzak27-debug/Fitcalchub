# FitCalculatorHub

Run `python3 build.py` to generate the Netlify publish directory. This fingerprints shared assets, embeds the small stylesheet on the home page, and leaves the source HTML usable without a build.

Preview with `python3 -m http.server --directory dist 8000`. Run the calculator tests with `node --test tests/*.test.cjs`.

Google Tag Manager starts after the first page interaction or after eight seconds. The home page does not load AdSense directly, keeping automatic ad placement out of its initial layout. Other pages retain their AdSense account and load the script after the page load event.
