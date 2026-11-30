# Mac Expert: The Rush

Separate static training draft for `training.ronismacbar.com`. No RMB Suite import, build, or deployment. GitHub Pages serves the root of `main`.

## Playable scope

Making a Mac Bowl has a guided first guest, then a timed independent order. Move through the first-person Tallahassee design with keyboard or touch, use station markers/rail, assemble a visible bowl, correct errors, and replay the shift. The 5-topping cheddar/brisket ticket is a simulated training scenario. Other chapters are planned, not playable. This is not LMS completion or a food safety certification.

## Sources and provenance

- `source/making-a-mac-bowl.srt` is the supplied caption excerpt, covering only 00:00 to 02:00. No post-oven handling is taught. The lesson supplies the scoop, ladle, mixing, meat, topping, cheese, shaker, and oven entrance rules.
- Source project: `clairefairchild/rmb-model-viewer`, `public/projects.json`, slug `ronis-renovation-001-sketchup`, SHA-256 `294d57381532eb8e33a80f82a51ed7e2869a3022b02a859150d15f6e8d484104`. `ronis-design.glb` is a copy of its 15.3 MB furnished SketchUp GLB. The GLB also contains the separated reference shell. At runtime, roots on the reference side (bounding center z > 3 m) are excluded. The unrelated Roll-Em-Up project is not used.
- `public/equipment.json` of the model project was reviewed for equipment identities. The design GLB contains modeled equipment, including conveyor oven and prep areas, but its equipment placement and materials are design references, not verified as-built. Specific station interaction anchors are authored overlays grounded near the modeled line, not claims about exact installed positions. The design oven is named Anvil Pizza Conveyor Oven, which does not establish the installed oven model.
- Three.js 0.170.0, `GLTFLoader.js`, and `BufferGeometryUtils.js` are MIT-licensed. See `THREE-LICENSE.txt`.

## Run locally

`python3 -m http.server 8080` and open `http://localhost:8080/`. No install or build.

## Deploy and rollback

GitHub Pages publishes root of `main`, custom domain `training.ronismacbar.com`. Before push, follow website trivia embargo preflight. Revert the deployment commit to roll back. Confirm Pages and the live URL after any push.
