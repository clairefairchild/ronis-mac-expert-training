# Mac Expert 3D training draft

Independent static project for `training.ronismacbar.com`. It does not import from or build RMB Suite. The only dependency is a vendored Three.js ES module, version 0.170.0, distributed under the MIT license. All station geometry and UI are original primitives. No assets from `models.ronismacbar.com` are copied.

## Scope

One playable first-person Mac Bowl lesson with a guided 3D demonstration, 19-step practice, decision feedback, movement, touch controls, a training ticket, and a six-chapter course map. Other chapters are labeled planned. This is a prototype, not an LMS completion or food safety certification.

## Sources

- Current Mac Expert chapter/lesson order: `data/courses.json` in the RMB Suite source, course post 7422 and lesson 7496. The sequence is One of Us, Don't Be Dirty, The Product, The Menu, Order Taking, MacCares.
- `source/making-a-mac-bowl.srt`: English captions retrieved for the 166-second Making a Mac Bowl lesson. Available transcript covers 00:00 to 02:00 and stops mid-sentence, so this draft deliberately does not teach post-oven handling.
- Original lesson: https://ronismacbar.com/training/mac-expert/lessons/making-a-mac-bowl/
- The cheddar, brisket, five-topping training ticket is a simulated example. Cheddar and brisket are in the video; five toppings were chosen to exercise the explicit more-than-four-toppings rule, not to represent a menu recipe.

The lesson's sequence grounds noodle and cheese leveling, the spatula from the cleaning well, three pushes and one pullback with bowl rotation, coating, full meat portion, meat distribution, half topping portions when there are more than four, edge-first topping coverage, matching cheese layer, shaker timing, and oven entrance depth.

## Run locally

`python3 -m http.server 8080` from this directory, then open http://localhost:8080/. No install or build is needed.

## Deployment / rollback

Publish this repository with GitHub Pages from the root of `main`; map the custom domain using the domain's authoritative DNS provider. Roll back by reverting the Pages commit or disabling the custom domain. Do not update this site during a live trivia embargo; check authoritative schedule and run state immediately before any publishing/configuration write.
