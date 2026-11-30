# Mac Expert: The Lunch Rush

Separate static training game draft at `training.ronismacbar.com`. GitHub Pages serves the root of `main`. No RMB Suite code or deployment.

## Game

A colorful three-quarter-view restaurant shift with arriving guests, an order queue, counter, illustrated prep line and conveyor oven. Tap a station to move the employee, then choose an action. A guided first guest teaches the path; the second is timed. The bowl visibly fills, errors get immediate corrective feedback, and the shift scores both orders. Keyboard-accessible HTML buttons mirror each station. The five-topping cheddar/brisket ticket is a simulated training scenario, not a recorded customer order.

The station arrangement and equipment identities are informed by the furnished Tallahassee SketchUp design and its equipment catalog. The drawn scene is game art, not a verified as-built depiction or placement survey. It is intentionally illustrated instead of rendering a first-person gray corridor.

## Source scope

- `source/making-a-mac-bowl.srt` is the supplied caption excerpt through 02:00. The game covers scoop, ladle, mixing, meat, topping, cheese, shaker and oven entrance rules. It teaches no post-oven handling.
- Design source: `clairefairchild/rmb-model-viewer`, `public/projects.json`, `ronis-renovation-001-sketchup`, SHA-256 `294d57381532eb8e33a80f82a51ed7e2869a3022b02a859150d15f6e8d484104`. `ronis-design.glb` remains in the repository as a reference asset but is not downloaded at runtime. The design itself is explicitly not verified as-built.
- Equipment catalog: `public/equipment.json` in the same source repository. It includes prep tables and the Anvil Pizza Conveyor Oven design reference; installed equipment identity is not established.

## Local and rollback

Run `python3 -m http.server 8080` in the repository. No build or dependencies. The previous Three.js files remain temporarily for rollback but are unused. Revert the deployment commit to restore the previous draft. Before pushing, follow the Website trivia deployment preflight and authorization gates, then verify GitHub Pages and the custom domain in a browser.
