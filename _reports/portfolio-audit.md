# Portfolio review after Cinema and Garden

The local checkpoint is `checkpoint/cinema-garden` at `7b4f5bd`. The changes below are on `portfolio/polish`. Neither branch has been published.

## What changed

- Restored the bee on 1% of desktop page loads above 768 px. Scroll past 400 px to reveal it. Its stylesheet loads only for selected visits. On localhost, use [the guaranteed preview](http://127.0.0.1:4173/?bee#About). Reduced motion disables the flight, hovering and wings.
- Gallery filters now survive reloads through the URL. Direct artwork anchors take priority. Horizontal swipes move between filtered images. The viewer reserves image space during loading.
- Added social preview images for all seven content pages and excluded the 404 page from indexing.
- The portrait now uses 33,004 and 63,290 byte WebP variants. The source PNG is 1,470,143 bytes. The original and legacy gallery scripts remain in Git but are excluded from the Jekyll output.
- Reviewed résumé and gallery copy. Kept the original education timeline and left conflicting B.Tech project dates unpublished.

## Verification

| Check | Result |
| --- | --- |
| Local Jekyll build | Passed. The Cayman theme still reports Sass deprecation warnings. |
| Rendered pages | One H1 on each of eight pages. All 236 internal references resolved, including repeated shared links. |
| Local browser layout | No detected horizontal overflow across eight routes in Garden at 320, 390, 840 and 1440 px. |
| Automated accessibility | axe-core 4.10.3 reported no violations in the tested WCAG A/AA rules on eight routes in desktop Cinema and mobile Garden. Third-party requests were blocked and iframe content was excluded. |
| Animation | One 1440 × 900 headless Edge run with the bee enabled. No measured gaps above 50 ms through the remaining growth cycle after page load or during four seconds of settled vines. The largest observed gaps were 45 ms and 6.5 ms. No long tasks were reported. |
| Navigation | Bee returned to the top, hid and focused the brand. Reduced motion produced zero bee animations. The bee stayed hidden at 390 px. |
| Gallery and print | All 12 thumbnails decoded. The 2D filter persisted on reload. A simulated touch swipe advanced to the next matching image. Résumé printed to one A4 page in Edge. |
| External requests | 60 of 63 returned 200. The two IEEE paper links returned 202. LinkedIn declined automated checks. No forms were submitted. |

The generated assets folder measured 829,331 bytes versus 6,546,313 bytes in the original pre-redesign build. This compares files on disk and excludes remote downloads. It does not measure page transfer size.

## Before publication

- Confirm current degree status, education dates and the LinkedIn profile. The student project dates previously listed as 2018–2022 differed from the 2020–2024 education entry.
- Check the IEEE links and contact flow as a visitor. Instagram and Sketchfab depend on external services. Instagram can change its embed dimensions.
- Check scrolling and animation on a physical phone, and measure field performance after publication. Local timing and automated scans do not establish real-world performance or full accessibility conformance.
- Preserve the independent Anirudh portfolio and the existing custom domain. No deployment has been performed.
