## Four-corner wheel articulation gate — Build 1282

- Makes the production imported-vehicle wheel validator require exactly four recovered wheel nodes before it evaluates or mutates any wheel pivot. Partial or oversized recovery results fail closed and retain the complete static GLB fallback.
- Keeps the four-corner count configurable for isolated validator fixtures, while the live GLB loader explicitly requests four. Existing per-wheel checks still verify unique nodes/pivots, centred tyre geometry, local-X spin, stable pivot centres, unchanged chassis meshes and no unexpected visible mesh descendants.
- Adds regression coverage for three-wheel and five-wheel recovery sets, asserting rejection occurs before any pivot mutation. This is a structural runtime safeguard, not proof of visual correctness for every supplied car on device.

## Vegetation visibility integrity diagnostics — Build 1279

- Extends the existing read-only vegetation snapshot with missing detail-mesh counts, invalid LOD fade values and mismatches between controller visibility intent and actual mesh/proxy visibility flags.
- Counts detailed and far-density representation mismatches without changing either representation, the crossfade algorithm, visibility update cadence or GPU resources.
- Tightens completed-sweep reporting so an idle/reset cursor with stale or absent processed-work data cannot be mistaken for a completed pass.
- Adds regression fixtures for valid crossfade state, missing meshes, invalid fade values, mismatched visibility flags, stale cursor state and completed sweeps. These are controller-state diagnostics, not screenshot-based visual validation.

## Vegetation diagnostics in autonomous QA reports — Build 1277

- Connects the live vegetation visibility snapshot to SimBot's exported QA report and AI repair packet, including batch coverage, proxy/crossfade state, sweep time, deferred work and budget status.
- The QA report reads the existing telemetry callback only; it does not schedule visibility updates, move the player, alter the renderer or create autonomous test cars.
- Unavailable or throwing world-state reads degrade to `null` through the existing safe-read boundary, so QA export remains usable during startup and map transitions.
- Adds regression coverage for report inclusion, repair-packet serialization, safe unavailable state and unchanged passive QA controls.

## Time-sliced vegetation visibility telemetry — Build 1276

- Adds a read-only snapshot of vegetation visibility batch coverage, active/hidden batches, far-density proxy visibility and active complementary crossfade transitions.
- Exposes the latest round-robin slice's processed/changed counts, elapsed wall time, deferred work and budget-exceeded state so mobile and PC QA can distinguish a healthy incremental sweep from an incomplete backlog.
- Integrates the snapshot into `window.__macroDriftRuntime.snapshot()` without changing the visibility scheduler, update budget, scene graph, render path or player physics.
- Adds regression coverage for empty state, missing sweep data, proxy/crossfade counts and completed/deferred sweep reporting. Values describe visibility-controller state, not measured GPU savings or visual proof.

## Weather colour scratch reuse — Build 1275

- Moves recurring wet-road-marking and fog/background blend colours into a per-world reusable Three.js scratch set, removing repeated colour-object construction from the open-world weather update loop.
- Keeps dynamic night fog/background colours updated with `setHex` before blending; static mist and wet tint colours are reused without changing the existing response strengths or blend order.
- Scratch colours are recreated with each world build, so map transitions cannot retain stale scene state. The mobile atmosphere sampling path and player simulation are unchanged.
- Refreshes the main module cache token. Regression and runtime performance validation are pending; visual weather review across maps remains outstanding.

## Apply golden-hour atmospheric fog tint — Build 1274

- Connects the previously calculated PC atmospheric golden-hour fog colour to the live scene fog, so the sunrise/sunset grade now affects both exposure and actual atmospheric colour.
- Applies a restrained blend controlled by the symmetric horizon-strength signal; noon and deep night use zero tint. Existing day/night and weather fog colour are calculated first, then receive the small golden-hour contribution.
- Reuses one Three.js colour scratch object per world scene, resets it with the other world-environment state and avoids allocating a new colour every frame.
- Extends regression coverage for symmetric tint strength, neutral noon/midnight and the blend upper bound. Existing mobile fog path and PC fog-range calculations remain unchanged.
- Visual review across map biomes, weather and target PC graphics tiers remains outstanding.

## Symmetric sunrise and sunset atmospheric grading — Build 1273

- Corrects the separate PC atmospheric fog/exposure grade to use the same bounded solar-elevation horizon model as Build 1272.
- Sunrise and sunset now receive equal golden-hour atmospheric contribution; high noon and deep night remain neutral. The ordinary day/night fog transition remains intact, so the full fog colour still follows daylight independently of the warm horizon tint.
- Invalid solar samples fall back to a neutral noon state. Rain/mist attenuation, exposure bounds, fog-density scaling and existing shader integration are unchanged.
- Adds regression coverage for sunrise/sunset symmetry, noon/midnight neutrality, daylight separation and malformed-input safety. No new render pass, scene object, material or per-frame allocation is introduced.
- Actual in-game visual review and target-PC colour calibration remain outstanding.

## Symmetric sunrise and sunset cinematic lighting — Build 1272

- Replaces the one-sided dawn warmth window with a solar-elevation model that treats sunrise and sunset symmetrically.
- Golden-hour warmth now peaks close to the horizon and fades toward both high noon and deep night, preventing a dawn-only tint and avoiding warm colour grading during midnight.
- Keeps the existing graphics-tier warmth scaling, weather veil, key/fill balance and shadow-softness response intact; no additional lights, render passes, per-frame scene objects or GPU allocations are introduced.
- Adds regression coverage for sunrise/sunset symmetry, noon/midnight neutrality, profile-scaled warmth and invalid-input safety.
- This is a deterministic lighting-grade correction. Actual monitor calibration, weather transitions and target-PC visual approval remain outstanding.

## Wheel pivot visual isolation — Build 1271

- The live four-wheel rig gate now traverses every wheel pivot subtree and rejects any unexpected visible mesh that would rotate with the tyre.
- The recovered wheel mesh is the only permitted tyre mesh; the intentionally visible heat-responsive-brake-ring is the sole named auxiliary-mesh exception.
- Hidden procedural wheel parts and all descendants below hidden parents remain ignored, preserving the imported-GLB fallback and wheel recovery lifecycle.
- Regression fixtures cover visible unwanted mesh rejection, the brake-ring exception and hidden subtree handling.
- This is a fail-closed diagnostic safeguard, not proof that the four original GLBs have passed browser visual review or that the outstanding rotating-part issue is fully resolved.

## Commercial storefront wayfinding — Build 1270

- Market buildings receive deterministic shop identities derived from their stable district IDs and local building index.
- Each existing storefront fascia now carries one readable CanvasTexture sign face, oriented toward the building approach and rendered inside its existing 500 m detailed-architecture LOD group.
- Sign materials are cached by label and reused; the backing fascia, glazing, awnings, building collision, far silhouette proxy and visibility hysteresis remain unchanged.
- The sign faces add no lights, collision bodies, per-frame simulation or additional world actors.
- Regression coverage checks deterministic labels, bounded text, outward-facing plane orientation, detail-group ownership and the entrypoint cache token. Close-range browser/target-PC legibility review remains outstanding.

## Outer settlement landmark identity

- Adds one distinct, road-facing civic landmark to each of the eight outer settlement pockets: service-depot canopy/sign, clocktower, garden pergola and stunt gateway, repeated according to the existing district identity.
- Landmark components are generated deterministically from settlement IDs and positions, oriented toward the regional centre/feeder-road approach, and terrain-sampled individually at render time.
- The complete plan is capped at eight landmarks and uses static box scenery with shared materials; it adds no collision bodies, traffic actors, lights or per-frame simulation.
- Each landmark now carries one high-contrast, readable district plaque generated from a cached CanvasTexture per landmark family. The sign face names the settlement identity and uses a restrained amber border for legibility at approach distance.
- Regression coverage checks deterministic plans, all four distinct landmark families, one plaque per settlement, finite terrain-aligned component transforms, hard caps and canvas-text runtime wiring. Close-range target-PC visual review and GPU profiling remain outstanding.

## Rear-view mirror closing-traffic awareness

- Rear-mirror contact samples now calculate longitudinal closing speed from relative player/vehicle velocity in the player's yaw frame; malformed or missing velocity remains explicitly unknown.
- Approaching contacts above the defined threshold receive a high-contrast marker and a `CLOSING` status suffix. Stationary, receding and unknown-speed contacts do not trigger the warning.
- The existing 10 Hz canvas mirror remains a lightweight stylized rear-road view; this adds no second 3D camera, traffic simulation, collision work or per-frame allocation outside the existing contact pass.
- Regression tests cover relative-speed sign, yaw rotation, thresholding and missing velocity. Real driving visibility and alert thresholds need a PC gameplay pass.

## Gamepad fault recovery and haptic cleanup

- A transient Gamepad API polling exception now clears the remembered controller, returns a neutral input snapshot and resets the active rumble actuator instead of leaving stale connected/haptic state.
- Controller action callbacks and synchronous/asynchronous haptic failures are contained so optional controller integrations cannot interrupt the main driving input loop.
- Regression coverage exercises polling failure, haptic reset, callback exceptions and synchronous actuator failures. Physical controller compatibility and haptic feel still require real-device validation.

## Analogue drift grip and traction-control recovery

- Carries the existing right-side drift gesture's 0–1 analogue ratio into the physics engine instead of reducing it to a binary handbrake signal.
- The ratio selects a continuous lateral-grip target between normal tyre grip and the configured drift grip. Keyboard/gamepad handbrake without an analogue ratio preserves the established fixed drift-grip behaviour.
- Traction-control cut is now blended back in as drift grip recovers after the handbrake is released, rather than returning as an abrupt binary target.
- Adds snapshot visibility and regression coverage for ratio clamping, retained analogue input and finite traction-control recovery. The actual feel still needs a PC handling pass with a controller and keyboard.

## Rear-view mirror traffic awareness

- Replaces the single-rival-only mirror with a perspective road scene whose vanishing point shifts subtly with steering.
- Projects every rival and the latest sampled ambient-traffic vehicle behind the player into mirror space, with depth-scaled silhouettes and distinct rival/traffic accents.
- Adds a pure contact collector with bounds checks, yaw-relative lateral projection, range culling and deterministic ordering. Adds tests for multiple contacts, forward/out-of-range culling, yaw transforms and malformed samples.
- Ambient traffic samples are retained on the existing traffic world resource for mirror rendering; this does not add new traffic simulation or collision work.

## Gamepad input and haptics integration

- Adds browser Gamepad API polling with left-stick steering, analogue right/left trigger throttle and brake, low-speed reverse, handbrake and boost.
- Merges controller input into the existing keyboard/touch/joystick composition path. Pedal demands combine by maximum; the stronger steering demand wins; discrete controls are additive.
- Start/pause and camera buttons use press-edge detection; shoulder buttons call the existing gear-shift path and are blocked during race countdown and photo mode.
- Dual-rumble feedback is rate-limited and bounded, driven by drift slip, rough surface, boost and airborne state. Unsupported actuators fail safely; disconnect returns neutral input.
- Adds deterministic tests for analogue values, reverse gating, press edges, disconnect, malformed input and haptic limits. Physical controller mapping and haptic feel require real-device testing.

## Speed-reactive wind audio loop

- Replaces the per-launch looping wind source with one owned loop managed by `gameSfx.setWindLevel`. Gain follows squared normalized vehicle speed and fades when stopped, paused or in photo mode.
- Creates the loop lazily after the SFX archive loads and speed exceeds a small threshold. Repeated updates reuse the same source; disable and disposal paths fade/stop and disconnect it.
- Removes per-start loop creation to prevent stacked ambience after restarts. Browser audio device and mix-level validation remain outstanding.

## Race launch input timing

- Removes the extra post-GO lock from the race physics input gate. Player driving input becomes eligible on the exact transition where the countdown reaches GO, while the visual GO indicator continues its short fade.
- Countdown input remains locked until GO; race countdown duration and vehicle launch model are unchanged.

## Post-map vehicle audio integration: distinct car voice profiles

- Adds explicit audio signatures for the four selectable vehicle identities: outlaw, timeAttack, kei and jdm. Each profile selects its own firing-order harmonic cadence and turbo frequency range; unknown IDs safely fall back to the established outlaw profile.
- Connects the live selected vehicle ID to the existing engine-audio update path, so switching the garage vehicle also switches the active voice profile without creating parallel audio engines.
- Adds regression coverage for profile cadence, profile differentiation and unknown-ID fallback. Existing V8 default cadence and audio pause/throttle behaviour remain covered.
- This is procedural Web Audio synthesis, not recorded engine captures or a claim of acoustically authentic vehicle recordings. In-game listening and balance checks on PC remain outstanding.

## Post-map controls integration: joystick response foundation

- Ports the diagonal-only joystick sensitivity recovery from the supplied post-map patch series without replacing the current input architecture. Cardinal-axis response remains unchanged; diagonal response scales continuously from 1.0× on an axis to at most 1.22× at 45 degrees, then clamps each shaped axis to [-1, 1].
- Exposes the shaped horizontal value as an explicit `steer` field while preserving the existing throttle, brake, reverse, drift and drive payloads.
- Adds focused Node regression tests for cardinal compatibility, diagonal gain and symmetry, finite handling of malformed inputs, and reverse/brake thresholds.
- This is a source-level input improvement only. Physical controller/touch feel still requires hands-on validation; no performance or gameplay deployment claim is made.

## Build 392: downstream culvert gravel settling basins

- Adds a shallow, flattened gravel basin at the downstream end of each terrain-following culvert scour ribbon. Basins inherit the channel heading and sample the authoritative terrain elevation at their centres.
- Uses one shared low-poly sphere geometry and one bounded InstancedMesh batch (maximum 16 basins per map). Existing culvert pipes, collars, headwalls, wingwalls, outlet aprons, riprap and scour ribbons remain unchanged.
- Adds deterministic planner and renderer integration regression coverage, with separate reporting for malformed-channel skips and valid channels omitted by the instance cap. These are static visual details only; they do not simulate water, sediment transport, drainage capacity or alter terrain, collision, traffic or vehicle physics.
- Close-range target-PC visual inspection and GPU profiling remain outstanding.

## Build 391: flared culvert wingwalls

- Adds four short splayed precast concrete wingwalls around the two ends of each selected cross-road culvert, transitioning the embankment into each headwall.
- Wingwalls are terrain-datum aligned with the existing culvert headwalls and rendered through one bounded InstancedMesh batch (four per culvert). Existing pipe sleeves, annular mouth collars, headwalls, aprons, riprap, scour channels and collision registration remain intact.
- Adds renderer integration regression coverage and updates this map. Visual infrastructure detail only; no hydraulic simulation or vehicle-physics changes. Target-PC visual inspection and GPU profiling remain outstanding.

## Build 390: precast culvert-mouth collars

- Adds an annular precast concrete collar at both mouths of each selected cross-road drainage culvert. The open ring follows the pipe axis and sits around, rather than across, the pipe opening.
- Both collars per culvert share one InstancedMesh batch; existing pipe sleeves, headwalls, outlet aprons, riprap, scour channels and collision registration remain unchanged.
- Adds renderer integration regression coverage and updates this system map. Visual infrastructure detail only; no hydraulic simulation or vehicle-physics changes. Close-range target-PC appearance and GPU profiling remain outstanding.

## Build 389: retaining-wall drainage weep outlets

- Adds three small dark drainage outlets near the base of every existing retaining-wall panel, placed on its outward-facing side and oriented with the wall segment.
- All outlets share one bounded InstancedMesh batch (three instances per existing panel); wall geometry, capstones, piers, collision registration, road offsets and wall heights are unchanged.
- Adds renderer integration regression coverage and updates this map. Visual detail only; outlets do not create water simulation, collision or vehicle-physics changes. Close-range target-PC appearance and GPU profiling remain outstanding.

## Build 388: retaining-wall continuous capstones

- Adds a continuous precast capstone to each existing full-scale roadside retaining-wall segment, slightly overhanging the panel and spanning the structural piers.
- Capstones use a contrasting concrete material and one additional InstancedMesh batch per map; existing wall panels, piers, collision capsules, road offsets and height profiles remain unchanged.
- Adds renderer regression assertions and updates this system map. Visual architecture detail only; no terrain, road, collision or vehicle-physics changes. Close-range target-PC appearance and GPU profiling remain outstanding.

## Build 387: planted outer-settlement sidewalk fixtures

- Adds deterministic, junction-cleared low-profile concrete planters along the eight outer-settlement street fabrics, positioned within the existing sidewalk band and bounded to 48 units per map.
- Each planter has a concrete tub, soil insert and three compact foliage crowns. Terrain height is sampled per planter; body, soil and foliage use three shared InstancedMesh batches (three draw calls) rather than per-plant scene objects.
- Regression tests cover deterministic placement, sidewalk offset, junction clearance, malformed paths, caps and renderer integration. Visual-only content: no road collision, pedestrian simulation, traffic or vehicle-physics changes. Close-range target-PC appearance and GPU profiling remain outstanding.

## Build 386: tactile stud-to-plate contact correction

- Corrects the Build 385 tactile crossing studs so each 12 mm-high hemispherical stud rests on the 25 mm concrete plate top; the previous transform left a visible 7 mm air gap.
- Keeps the two bounded instanced batches, 12-stud layout, terrain sampling, materials and crossing placement unchanged. Adds a renderer regression assertion for the stud center offset and vertical scale.
- Visual geometry correction only: no collision, pedestrian simulation, road, traffic or vehicle-physics changes. Close-range appearance and target-PC rendering still require in-game inspection.

## Build 385: tactile pedestrian crossing surfaces

- Adds paired tactile warning pads at both curbside ends of every generated outer-settlement zebra crossing. Each pad sits just inside the existing curb line, inherits the main-street orientation, and uses terrain-sampled elevation.
- Each pad has a shared buff concrete plate and a 3-by-4 raised-stud pattern. At the 160-crossing cap, the renderer remains bounded to two instanced meshes for up to 320 pads and 3,840 studs.
- Adds deterministic planner, pairing, dimension, cap/truncation and renderer integration tests. Updates the settlement streetscape runtime report.
- Visual-only pedestrian accessibility detail: no collision, traffic control, pedestrian actors, road geometry or vehicle-physics changes. Target-PC close-range visual inspection, z-fighting review and GPU profiling remain outstanding.

## Build 384: instanced settlement drainage grates

- Replaces per-grate scene meshes with two bounded instanced batches: one plate batch and one five-rib batch. At the planner's 120-grate cap, this reduces up to 720 individual grate/rib meshes to two meshes/draw calls, subject to material passes and renderer state.
- Reuses one unit-box geometry with per-instance transforms, samples terrain height once per grate, preserves existing curbside placement/orientation/materials and keeps drainage visual-only.
- No collision, traffic, road graph or vehicle-physics changes. Adds renderer integration regression checks for both batches and matrix upload flags; planner tests continue to cover deterministic layout, junction clearance and caps.
- Target-PC visual parity, shadow behavior, GPU time and actual draw-call profiling remain unverified and require in-game inspection on PC.

## Build 383: settlement transit information panels

- Adds legible passenger information panels to the existing outer-settlement bus shelters: stop IDs, local-loop route codes, a simple route schematic and service-information heading.
- Each panel is a small shared-geometry plane with its own generated 256×384 CanvasTexture; all signs are bounded by the existing 32-shelter cap. Texture anisotropy is clamped to the renderer capability.
- Route labels are environmental wayfinding only. No timetable, real transit route, traffic actor or simulated bus service is claimed or introduced.
- Adds deterministic sign-plan tests for stable IDs, shelter pairing, orientation, offsets, malformed input and hard caps. Target-PC readability, material response and GPU/frame-time measurements remain outstanding.

### Open-world performance research applied

- Preserve bounded static content and shared geometry/material patterns; evaluate visibility and draw-call cost at realistic high-speed traversal distances. Epic's World Partition guidance recommends instancing/HLOD representations for repeated distant static scenery and profiling grid/range choices against actual actor counts: https://dev.epicgames.com/community/learning/knowledge-base/r6wl/unreal-engine-world-building-guide
- HLOD reference: https://dev.epicgames.com/documentation/unreal-engine/world-partition-hierarchical-level-of-detail-in-unreal-engine

## Build 382: rural roadside utility distribution lines

- Adds deterministic wooden utility poles along eligible long open-world road segments, with galvanized crossarms, three ceramic insulators, occasional distribution transformers and sagged three-conductor overhead wires.
- Pole placement alternates road sides deterministically, stays beyond the shoulder with endpoint clearance, and uses terrain-sampled bases. Poles, arms, braces, insulators and transformers are bounded instanced batches; all wire spans share one line geometry.
- Infrastructure is visual-only: no collision bodies, road graph changes, traffic actors or vehicle physics changes. A hard 144-pole cap bounds geometry and wire vertices per map.
- Regression coverage checks deterministic planning, road clearance, inherited orientation, valid bounded spans, caps, malformed inputs and renderer integration. Target-PC visual inspection, wire visibility and frame-time/GPU profiling remain outstanding.

## Runtime visual correction — terrain-aware tire spray and soft particle edges

- Replaces square default point sprites in wet-weather tire spray with a shared radial-alpha CanvasTexture, preserving the bounded 64-particle pool and its existing weather/speed emission gate.
- Samples the active open-world terrain at each wheel spray origin so particles begin at the local ground elevation instead of a fixed world-space Y coordinate. Invalid or unavailable samples safely fall back to the origin baseline.
- Adds deterministic simulation coverage for elevated terrain placement, malformed sampler fallback, and runtime radial-sprite wiring. This addresses visible square spray artifacts and incorrectly elevated/embedded spray; it does not by itself certify vehicle chassis grounding or terrain-detail quality.
- Full regression and exact-commit GitHub Pages deployment, including original vehicle GLB delivery verification, remain required.

## Runtime scope correction — shared vegetation up-vector

`grassUp` is initialized once at the top of `buildWorld()` so fern, tree, shrub, talus, lichen and roadside-grass batches all resolve the same world-up vector. The regression test now verifies the declaration is in the enclosing function scope and precedes all uses; declaration-order-only checks are insufficient for JavaScript block scope.

## Build 381: farmstead machinery-yard placement clearance

- Moves machinery hardstands along the farmstead's local forward axis instead of centering them directly beside the building. This separates the 12 m-deep yard from the greenhouse and livestock-paddock placement bands that previously shared the same side corridor.
- Preserves inherited farmstead yaw, bay layout, terrain sampling and static batching. Adds regression coverage for the measured along-axis clearances and rotated lots.
- No collision, road, traffic or vehicle handling changes. Target-PC visual verification remains outstanding.

## Build 380: farmstead agricultural machinery yards

- Adds a compact paved machinery hardstand beside eligible farmsteads, with three marked equipment bays, wheel stops and protective corner bollards.
- Yard geometry inherits farmstead orientation, samples terrain elevation and reuses shared streamed static geometry/materials. Bounded to four yards per architecture cell.
- Decorative scenery only; no machinery actors, collision, traffic, road graph or vehicle physics changes.
- Regression tests cover deterministic farmstead filtering, bay/marking geometry, wheel stops, bollards, orientation, caps, malformed records and runtime integration. Target-PC visual inspection and frame-time profiling remain outstanding.

## Runtime fix: forest fern up-vector initialization

- Fixes the forest-understory fern instancing path by explicitly creating a world-up vector before aligning each fern frond to its sampled terrain normal. This resolves the runtime `Can't find variable: grassUp` failure when forest ferns are present.
- Adds a regression test that checks the up-vector is initialized before quaternion alignment. No vehicle, terrain, road, vegetation placement or gameplay behavior is otherwise changed.
- Full regression suite and deployed browser validation are required before publication.

## Build 379: physically complete static material batch keys

- Replaces the partial static-box material cache signature with a stable signature covering physical transmission, thickness, IOR, attenuation, clearcoat, sheen, iridescence, emissive state, alpha/depth/render state, normal scale and supported material texture maps.
- Prevents visually different materials from being incorrectly canonicalized into one InstancedMesh batch, including transmissive greenhouse glass and emissive signal lenses.
- Preserves reuse for equivalent materials and the existing instanced static-box rendering path. No geometry, collision, road or vehicle handling changes.
- Regression tests cover stable identity, physical glass differences, emissive/render-state differences, texture maps, normal scale, invalid inputs and runtime integration. Target-PC GPU profiling remains outstanding.

## Build 379: farm-field irrigation channels

- Adds paired shallow irrigation channels along the inside edge bands of each eligible cultivated farm field. Channel axes inherit the field orientation and remain inside the prepared soil footprint, outside the crop-row centers.
- Each channel uses a dark compact bed and a narrow blue-green water surface. Ground elevation is sampled at runtime; the feature is decorative scenery, not a simulated water-flow or farming mechanic.
- Uses shared materials and the existing streamed static box batching path, with a hard eight-channel cap per architecture cell and finite planner validation.
- Regression tests cover deterministic paired placement, field-edge bounds, inherited orientation, malformed-field filtering, configuration limits and runtime integration. No collision, road, traffic or vehicle handling changes. Target-PC visual inspection and GPU/frame-time profiling remain outstanding.

## Build 378: farmstead cultivated crop fields

- Adds a bounded cultivated field lot beside each eligible farmstead, offset diagonally away from the greenhouse, livestock paddock and water-tower zones.
- Each field includes a prepared soil footprint, eight raised crop rows and repeated crop clumps with varied height and leaf accents. Field and row axes inherit farmstead orientation; ground height is sampled at runtime.
- Uses shared static materials and the streamed box batching path, with a four-field cap and bounded plant count per architecture cell. No collision, road, traffic or vehicle handling changes.
- Regression tests cover deterministic farmstead filtering, lot offset/orientation, row and crop counts, caps, malformed records and runtime integration. Target-PC visual inspection and frame-time profiling remain outstanding.

## Build 377: greenhouse crop rows and transmissive glazing

- Upgrades greenhouse glazing to shared physically based transmissive glass so the interior remains visible. Uses a single shared material with restrained transmission; MeshPhysicalMaterial is more expensive per pixel than standard materials, so this is limited to bounded farmstead greenhouse cells.
- Adds three raised planting beds per greenhouse with bounded repeated crop placements, stems and paired leaf clusters. Crop rows inherit greenhouse orientation and remain within the planned footprint.
- Reuses shared materials and the existing static box batching path; bed and plant counts are capped per streamed architecture cell. No collision, road, traffic or vehicle handling changes.
- Regression tests cover deterministic greenhouse filtering, bed/plant counts, footprint bounds, caps, malformed records and runtime integration. Target-PC transparency sorting, visual inspection and frame-time profiling remain outstanding.

## Build 376: settlement intersection signal infrastructure

- Adds paired traffic-signal assemblies and approach stop-line markings at connected intersections where a settlement main street meets another street in the same settlement network.
- Signal poles and stop lines are deterministically planned from existing street geometry, terrain-sampled at runtime and emitted through shared static geometry/material batches. Signal lenses use emissive materials; visual infrastructure only, with no traffic AI, road graph, collision or vehicle handling changes.
- Regression covers intersection filtering, paired placement, road-edge clearance, stop-line dimensions, caps, malformed records and runtime integration. Target-PC visual inspection and performance profiling remain outstanding.

## Build 376: farmstead glass greenhouses

- Adds a full greenhouse structure beside eligible farmsteads, with a concrete base, glazed side/end walls, framed entry door, pitched glass roof, ridge beam and repeated structural bays.
- Greenhouses inherit farmstead orientation and are deterministically offset beyond the building footprint. Geometry uses shared materials, terrain-sampled placement and the existing streamed static box batching path.
- Regression tests cover deterministic farmstead filtering, lot separation, inherited orientation, roof geometry, dimensions, caps, malformed records and runtime integration. No collision, road, traffic or vehicle handling changes; target-PC visual and frame-time profiling remain outstanding.

## Build 375: transit boarding platforms and tactile paving

- Adds a paved boarding platform beneath every valid settlement bus shelter, extending beyond the shelter footprint for passenger waiting and boarding space.
- A contrasting tactile warning strip runs along the platform's road-facing edge, with repeated raised ribs. Pad orientation and dimensions inherit the shelter plan; terrain elevation is sampled at runtime.
- Uses shared static materials and box batching; no road graph, collision, traffic or vehicle handling changes.
- Regression tests cover deterministic shelter pairing, platform expansion, tactile strip geometry, orientation, caps, malformed records and runtime integration. Target-PC accessibility/visual review and performance profiling remain outstanding.

## Build 374: settlement bus shelters

- Adds one compact roadside bus shelter to each eligible outer settlement street network, with a steel-framed roof, four posts, glazed rear screen, bench and route-sign panel.
- Shelters are placed beside long street segments with endpoint and junction clearance, inherit road orientation and use terrain-sampled placement. Shared materials and static box batching keep the detail lightweight; no collision, road, traffic or vehicle handling changes.
- Regression tests cover deterministic one-per-settlement selection, roadside placement, orientation, dimensions, caps, malformed paths and runtime integration.

## Build 373: farmstead barn facade detail

- Adds double sliding barn doors to eligible farmsteads, with vertical timber planks, heavy door framing, paired wall lanterns and a high louvered loft vent.
- Facade details inherit building orientation and use terrain-sampled placement with shared materials and the existing static box batching path. Decorative only; no collision, road, traffic or vehicle handling changes.
- Regression tests cover deterministic farmstead filtering, door/vent dimensions, orientation, caps, malformed records and runtime integration.

## Build 372: workshop and mechanic service-bay canopies

- Adds steel canopies over workshop and mechanic loading bays, including roof plates, fascia trim, four support columns, longitudinal beams and repeated roof ribs.
- Canopies inherit building facade orientation and use terrain-sampled placement. Geometry uses shared materials and the existing static box batching path; no collision, road, traffic or vehicle handling changes.
- Regression tests cover deterministic service-building filtering, facade offsets, width/height bounds, orientation, caps, malformed records and runtime integration.

## Build 370: farmstead livestock paddocks

- Adds a small fenced livestock paddock to eligible farmsteads, with two horizontal timber rail courses, regularly spaced posts, a vehicle-width gate opening and a metal water trough.
- Paddocks inherit farmstead orientation and are terrain-sampled before rendering through shared static box materials. Decorative scenery only; no collision, road, traffic or vehicle handling changes.
- Regression tests cover deterministic farmstead filtering, bounded rail/post generation, gate opening, trough dimensions, orientation, caps, malformed records and runtime integration.

## Build 371: farmstead hay storage

- Adds compact outdoor hay-bale storage to eligible farmsteads: two bounded stacks per farmstead, with multiple bale rows and raised compact storage pads.
- Bale geometry/material is shared and rendered with per-cell instanced meshes; pads use the existing static box batching path. Each bale samples terrain height and inherits farmstead orientation. Decorative scenery only; no collision, road, traffic or vehicle handling changes.
- Regression tests cover deterministic farmstead filtering, stack layout, pads, orientation, caps, malformed records and runtime instancing. Target-PC visual inspection and frame-time profiling remain outstanding.

## Build 369: farmstead elevated water towers

- Adds one elevated water tower to each eligible farmstead, with a cylindrical tank, conical cap, four steel support legs, a square platform and two levels of structural cross-bracing.
- Tank and cap use shared geometry/materials and per-cell instanced meshes; supports reuse the existing static box batching path. Tower placement is terrain-sampled and offset to the farmstead's side, complementing the paired grain silos without altering roads, collision or vehicle handling.
- Regression tests cover deterministic farmstead filtering, off-footprint placement, orientation, caps, malformed records and runtime instancing. Target-PC visual inspection and frame-time profiling remain outstanding.

## Build 368: farmstead grain silos

- Adds paired grain silos behind eligible farmstead buildings, oriented to the farmstead footprint and positioned using the terrain sampler.
- Silo bodies and conical roofs use shared geometry/materials and per-cell instanced meshes, limiting draw-call growth; concrete pads use the existing static box batching path. No collision, road, traffic or vehicle handling changes.
- Regression tests cover deterministic paired placement, farmstead-only filtering, rotated offsets, caps, malformed/undersized records and runtime instancing. Target-PC visual inspection and frame-time profiling remain outstanding.

## Build 367: industrial rooftop mechanical plant

- Adds deterministic paired HVAC housings and a raised exhaust stack to workshop, mechanic and garage roofs. Placement follows each building's local orientation and scales with building height and footprint.
- Roof units use shared materials and the existing streamed static architecture detail batch; no collision, road, traffic or vehicle handling changes. The planner filters malformed/undersized buildings and enforces a bounded per-cell count.
- Regression tests cover deterministic supported-building filtering, paired unit offsets, roof clearance, exhaust dimensions, caps, malformed records and runtime integration. Target-PC visual inspection and frame-time profiling remain outstanding.

## Build 366: workshop and mechanic loading docks

- Adds deterministic raised loading platforms for supported workshop and mechanic buildings, with short approach ramps, paired dark dock bumpers and high-visibility edge markings.
- Dock geometry follows each building's facade orientation and is terrain-sampled at the site before being emitted through the existing streamed static geometry batch. Shared materials avoid per-building material growth; no collision, road, traffic or vehicle handling changes.
- Regression tests cover deterministic supported-building filtering, facade offsets/orientation, ramp and bumper parameters, caps, malformed records and runtime integration. Target-PC visual inspection and frame-time profiling remain outstanding.

## Build 365: workshop and garage service-bay aprons

- Adds deterministic paved service aprons in front of workshop and garage building bays, with paired alignment markings and protective bollards. The planner filters supported building kinds and rejects malformed or undersized sites.
- Aprons inherit each building's front orientation and sit beyond its facade; all components use the existing streamed static geometry batch and shared materials. No collision, road, traffic or vehicle handling changes.
- Regression coverage checks deterministic workshop/garage filtering, dimensions, orientation, caps, malformed records and runtime wiring. Target-PC visual inspection and frame-time profiling remain outstanding.

## Build 364: market display-window awnings

- Adds deterministic, bounded striped fabric awnings above both display windows of each planned market storefront. Five alternating fabric panels form each shade, with compact side supports and a slight outward pitch.
- Awnings inherit the storefront's front orientation and planned facade offset, and are emitted through the existing static box batching path with shared fabric/support materials. No dynamic lights, collision, traffic, road or vehicle handling changes.
- Regression coverage checks deterministic output, storefront-only generation, paired display coverage, orientation/offset inheritance, caps, malformed input and runtime wiring. Target-PC visual inspection and GPU/frame-time profiling remain outstanding.

## Build 363: commercial storefront facade detail

- Adds a bounded storefront facade kit to market buildings in each detailed architecture LOD cell: two display glazing bays, framed sills, a fascia sign panel and vertical masonry piers.
- Facade details align to each building's front orientation and use the existing shared static geometry batching path with materials shared across LOD cells. The planner is deterministic, market-only and capped per cell; no collision, traffic, road or vehicle handling changes.
- Regression coverage checks deterministic planning, market-only filtering, facade placement/rotation, cap validation, malformed records and runtime wiring. Target-PC visual inspection and frame-time profiling remain outstanding.

## Build 362: landmark plaza public seating

- Adds paired, deterministic public benches to supported landmark forecourts, positioned within the plaza footprint and rotated to face the destination approach.
- Each bench uses a timber seat/back and two metal supports, with independent terrain sampling at the bench and supports. Geometry is emitted through the existing shared static box batching path; no dynamic bodies, collision, traffic or vehicle handling changes.
- A strict global bench cap and validated inset protect bounded generation. Runtime diagnostics expose bench count; regression covers determinism, plaza bounds, rotation, malformed inputs, caps and runtime wiring. Target-PC visual inspection and frame-time profiling remain outstanding.

## Build 361: destination landmark identity monuments

- Adds a restrained, three-part civic identity monument to each supported landmark forecourt (lookout, heritage arch and observatory), positioned within the plaza and aligned to the destination approach.
- Uses deterministic bounded planning and the existing shared static box/material path; no extra draw-call-per-object scene nodes, lights, collision bodies, road changes or vehicle-physics changes.
- Runtime diagnostics expose monument counts and truncation. Regression covers determinism, landmark filtering, rotated alignment, bounds, malformed records and runtime wiring. Target-PC visual inspection and frame-time profiling remain required.

## Build 360: destination landmark forecourts

- Adds deterministic pedestrian forecourts to supported destination landmarks (lookouts, heritage arches and observatories), with a paved plaza pad, aligned approach path, paired planter edges, four approach bollards and a central plinth.
- Each component is independently terrain-sampled and rendered through shared static box/material batches. Placements are bounded, destination-specific and derived from the existing architecture plan; no road graph, vehicle collision or handling changes.
- Runtime exposes forecourt count and truncation. Regression covers determinism, landmark filtering, rotated approach alignment, bounds and runtime wiring.
- Target-PC visual inspection, landmark/building overlap review and frame-time profiling remain outstanding.

## Build 359: settlement market stalls

- Adds deterministic small market-stall placements along outer settlement main streets. Candidate sites are offset beyond the carriageway and pedestrian pavement, with endpoint margins, junction-approach exclusion, minimum spacing and a strict global fixture cap.
- Renders timber counters, raised canopies, four supports, front valances and sign panels using shared static materials and the existing box-batching path. Each support samples its own ground height; no new lights, collision bodies or traffic simulation are added.
- Runtime reports stall count and truncation. Regression covers deterministic placement, pavement clearance, spacing, malformed/non-market paths, caps and runtime wiring.
- Target-PC visual inspection, stall/building overlap review and frame-time profiling remain outstanding.

## Build 359: property driveways and road-edge access

- Adds deterministic short private driveways for residential, farmstead, garage and workshop buildings, connecting front entrances to the nearest eligible road edge within a bounded distance.
- Driveways are split into short terrain-sampled pavement segments and rendered through the existing static box batching path. A hard cap limits generated access routes; runtime diagnostics expose route and segment counts.
- Regression tests cover deterministic planning, eligible building types, connection range, malformed road data, configuration bounds and runtime integration. No road graph, vehicle collision or handling behaviour is changed. Target-PC visual review and profiling remain pending.

## Build 358: residential property fences and entrance gates

- Adds deterministic perimeter fencing for residential and farmstead buildings, with two horizontal rail courses, intermediate posts at bounded spans, corner posts and a vehicle-width entrance opening.
- Entrance leaves are hinged in an open position so drive access remains clear. Fence, post and gate geometry is terrain-sampled and rendered through the existing static box batching path.
- Regression tests cover deterministic plans, bounded lot counts, gate transforms, rail courses, malformed settings and runtime integration. No road, vehicle collision or handling systems are changed. Target-PC inspection and profiling remain pending.

## Build 357: settlement curbside parking bays

- Adds deterministic, alternating curbside parking stalls along existing settlement streets. Bays sit beyond pedestrian pavements, with spacing, end margins and connected-junction clearance.
- Renders terrain-sampled paved stall pads and painted edge/end markings through existing static box/material batching. Counts and truncation are exposed through runtime diagnostics.
- Tests cover deterministic placement, pavement clearance, side alternation, junction exclusion, malformed paths, settings, caps and runtime integration. No road width, road graph, collision or handling changes.
- Target-PC visual inspection, parking usability review and frame-time profiling remain outstanding.

## Build 356: settlement curbside drainage

- Adds deterministic drainage-grate placements along outer settlement street curbs, with spacing and junction-clearance checks and a strict fixture cap.
- Renders dark metal grate plates with raised cross-ribs, terrain-sampled and routed through existing static geometry/material batching. Drainage props are decorative and do not alter road collision or vehicle handling.
- Regression tests cover deterministic finite output, curbside placement, junction clearance, invalid settings, output caps and runtime integration.
- Target-PC close-up inspection and frame-time profiling remain outstanding.

## Build 354: settlement pedestrian furniture

- Adds deterministic bench-and-litter-bin pairs along outer settlement pavements, alternating sides and clearing street-junction approaches. Furniture positions derive from the existing settlement street fabric and pavement width rather than an independent placement grid.
- Renders benches from seat, backrest and support geometry, with bins nearby. Every component uses the existing shared static box/material batching path and samples terrain height at its own ground contact position.
- Fixture counts and truncation are reported; planner tests cover deterministic output, pavement-band placement, junction clearance, invalid settings and caps. No vehicle collision, road graph or handling changes are introduced.
- Target-PC visual inspection and frame-time profiling remain outstanding.

## Build 353: outer-settlement street lighting

- Adds deterministic alternating street-lamp fixtures along the eight outer settlement street fabrics. Pole positions sit within the pedestrian pavement band, offset beyond the carriageway edge; fixture placement skips street junction approaches to preserve crossing visibility.
- Each fixture is represented by a pole, cantilever arm and emissive lantern head. The static components use the existing shared box/material batching path. Lantern heads use emissive materials rather than spawning a point light per fixture, avoiding an unbounded dynamic-light cost.
- Fixture counts are capped and exposed through runtime diagnostics. Tests cover deterministic placement, alternating sides, pavement-band offsets, invalid settings and output caps.
- Target-PC night-scene visual inspection, shadow tuning and frame-time benchmarking remain outstanding; this change does not claim measured lighting performance.

## Build 352: outer-edge settlement curbs

- Adds a continuous low curb along the outer edge of every modular settlement pavement section. Curb modules inherit the exact pavement section centreline, orientation, terrain-height sampling and length, keeping the kerb aligned across module joins and uneven ground.
- Uses the existing shared static box/material batching path and reports curb counts. Curb geometry is separately capped and does not add vehicle colliders or alter road widths, road graph, or player handling.
- Regression coverage checks curb-to-pavement lateral alignment, matching section lengths, finite dimensions, cap reporting and invalid curb settings. Target-PC visual review and performance profiling remain outstanding.

## Build 351: terrain-sampled modular settlement pavements

- Refines Build350's long pavement slabs into short paired modules, each no longer than the configured 12 m sampling span. Every module is placed at its own sampled terrain height by the existing runtime integration, allowing pavements to follow rolling settlement ground rather than spanning a long segment at one elevation.
- Preserves street-edge offsets, two-sided coverage, deterministic zebra-crossing intersections, and the shared static-box/material batching path. The module planner is bounded at 2,400 pavement pieces and reports truncation explicitly if a caller lowers its cap.
- Does not change road widths, road graph, player collision, or vehicle handling. Tests cover subdivision, paired side placement, deterministic crossings, invalid inputs, caps and malformed paths. Target-PC visual review and performance profiling remain outstanding.

## Build 350: outer-settlement pedestrian streetscape

- Adds continuous two-sided pedestrian pavements to the existing outer-settlement street fabric, offset from each road edge and sized from the authored street width.
- Detects interior intersections between settlement paths and lays deterministic zebra-crossing stripes across the main street at connected junctions. Crosswalks are restricted to the same settlement, deduplicated by intersection position and bounded by planner caps.
- Wires the planner into playable open-world composition. Pavements sample the terrain contact height at each segment centre; crossing paint samples the road centreline. Static geometry uses the existing shared box/material batching path; it adds no vehicle colliders and does not change road widths, road graph or player handling.
- Regression tests cover two-sided offsets, intersection detection, deterministic output, invalid geometry and output caps. Target-PC visual review and performance profiling remain outstanding.

## Build 349: slope- and altitude-driven mountain surface geology

- Adds a deterministic per-vertex material blend to the continuous mountain belt. The rock layer increases on steep facets and at higher elevations, while gentler lower terrain retains the destination's base mountain colour.
- Computes area-weighted normals from the exact indexed terrain topology and emits a linear-colour vertex buffer; no extra terrain mesh, texture download, shader pass or draw call is introduced. The existing destination-specific mountain and rock palette remains authoritative.
- Wires the layer buffer into the live mountain mesh using vertex colours and keeps the existing terrain geometry, topology, bounds, road cuts and collision systems unchanged.
- Regression coverage checks flat-versus-steep response, high-altitude exposure, deterministic bounded colours and malformed topology. Visual tuning and GPU profiling on target PC hardware remain outstanding.

## Build 348: slope-aware mountain geology contact

- Changes cliff-toe, talus-apron and exposed rock-strata base offsets from vertical-only lifts to small offsets along the exact rendered terrain-facet normal. This keeps geology seated on inclined facets instead of creating avoidable sideways penetration or hovering on steep slopes.
- Keeps cliff upper silhouettes, deterministic strata topology, palette, collision layout and existing fallback paths unchanged. Invalid/out-of-belt samples continue using finite legacy fallback positions.
- Extends geometry regression checks to validate three-dimensional normal-aligned contact offsets. Runtime remains wired through the active mountain belt plan from Build347. Target-PC visual inspection and GPU profiling remain outstanding.

## Build 347: exact-facet mountain cliff and rock-strata conformity

- Adds optional exact mountain surface sampling to cliff-toe, talus-apron and exposed-rock-strata lower vertices. Their contact edges now anchor to the same rendered triangle heights as the continuous mountain belt rather than relying on independent absolute elevation guesses.
- Wires the active `mountainBelt` plan into both cliff-transition and rock-strata planners in playable-world composition. Cliff faces retain their existing upper silhouette, material palette, deterministic facet layout and collision registration; strata retain their layered profile and deterministic topology.
- Adds geometry-level regression tests that compare emitted contact vertices directly with the shared exact-facet sampler, plus runtime wiring assertions. Target-PC visual inspection and GPU profiling remain outstanding.

## Build 347: exact-facet mountain cliff and rock-strata conformity

- Adds optional exact mountain surface sampling to cliff-toe, talus-apron and exposed-rock-strata lower vertices. Their contact edges now anchor to the same rendered triangle heights as the continuous mountain belt rather than relying on independent absolute elevation guesses.
- Wires the active `mountainBelt` plan into both cliff-transition and rock-strata planners in playable-world composition. Cliff faces retain their existing upper silhouette, material palette, deterministic facet layout and collision registration; strata retain their layered profile and deterministic topology.
- Adds geometry-level regression tests that compare emitted contact vertices directly with the shared exact-facet sampler, plus runtime wiring assertions. Target-PC visual inspection and GPU profiling remain outstanding.

## Build 346: exact-facet riparian runtime conformity

- Adds an optional shared mountain terrain surface plan to riparian sedge/shrub placement. Candidate ground elevation and slope filtering use the exact rendered mountain triangle rather than a finite-difference approximation when the mountain plan is supplied.
- Wires the active `mountainBelt` plan into the playable-world riparian vegetation planner, preserving the legacy height callback for other callers and retaining stream waterline, road-clearance, deterministic placement and regional instance batching constraints.
- Adds regression coverage comparing emitted plant elevations and slope eligibility directly with the exact shared triangle sampler, plus runtime wiring and legacy fallback checks. No target-PC visual inspection or GPU performance claim is made; those checks remain outstanding.

## Build 345: runtime wiring for exact mountain stream surfaces

- Passes the active `mountainBelt` mesh plan into the playable world’s stream-detail, natural-pool shore and wet-rock/foam planners. This activates the exact rendered-facet sampler added in the preceding planner milestones rather than leaving those inputs opt-in only.
- Retains legacy terrain-height callbacks as compatibility fallbacks; the exact surface plan is authoritative for mountain bank/stone placement. Existing stream flow, water surface, pool footprint, waterfall and collision construction remain unchanged.
- Updates module cache keys so the deployed browser loads the new planner/runtime contract.
- Adds no autonomous production QA simulation and makes no target-PC visual or GPU performance claim. Runtime visual inspection and target-PC profiling remain outstanding.

## Build 344: exact-facet mountain stream-bank conformity

- Extends the shared exact mountain triangle sampler to stream detail bank ribbons and rounded bank-stone ground placement through an optional `terrainSurfacePlan` input. Sampled bank and stone elevations now follow the same rendered terrain facets used by the mountain mesh.
- Keeps the legacy `terrainHeightAt` callback supported for non-mountain callers. Invalid or out-of-belt exact queries are counted separately and retain finite path-relative fallback positions; waterfall sheet routing remains based on the already validated stream path.
- Adds regression checks for exact bank-vertex and stone-ground elevation agreement, invalid-sample handling, deterministic output and existing waterfall direction/limits.
- This planner-level integration is opt-in; actual world composition callers must pass the active mountain terrain plan. No target-PC visual or GPU performance gain is claimed; profiling remains outstanding.

## Build 343: exact-facet mountain waterline conformity

- Adds a direct `terrainSurfacePlan` input to mountain stream-pool shore and wet-rock/foam planners. When supplied, all bank vertices query the shared annular mountain sampler, using the exact rendered triangle interpolation instead of requiring a separately approximated height callback.
- Preserves the existing `terrainHeightAt` callback as a backward-compatible fallback for non-mountain callers. Invalid/out-of-belt facet queries are counted and use the established finite fallback heights; geometry remains finite.
- Adds regression coverage comparing generated wet-rock vertices and pool shore vertices against the shared exact-facet sampler. Existing deterministic placement, patch limits, foam toggles and invalid-sample tests remain.
- Integration boundary: the new exact plan input is opt-in; world composition must pass the active mountain terrain plan to use it. This milestone does not claim existing runtime callers have been migrated or target-PC visual/performance gains measured. Target-PC inspection and water/shore GPU profiling remain outstanding.

## Build 342: exact-facet mountain ecology conformity

- Migrates conifer, broadleaf and alpine-scrub placement to the shared exact mountain-belt triangle sampler. Candidate height, normal and slope now come from the same rendered facet used by the visible terrain mesh rather than a duplicate interpolation and finite-difference gradient.
- Terrain shelter and local-relief suitability probes now use the same exact-facet height query, with radial neighbour probes clamped to the annular belt bounds. Existing altitude ecotones, grove clustering, deterministic sampling, road-envelope clearance and species density weights are preserved.
- Accepted ecology records retain the queried upward unit normal and facet slope alongside the existing altitude, road-edge, shelter and roughness diagnostics.
- Regression checks compare accepted candidate height, normal and slope against the shared sampler, alongside existing deterministic, road-clearance, ecotone, shelter and roughness tests.
- This is a terrain-conformity integration, not a claim of measured visual or performance improvement. Target-PC visual inspection and vegetation/GPU profiling remain outstanding.

## Build 341: exact-facet mountain vegetation conformity

- Migrates alpine tree and shrub candidate elevation and slope filtering from a separate bilinear height field and finite-difference gradient to the shared exact mountain-belt triangle sampler.
- Accepted vegetation records now retain the rendered facet's upward unit normal and slope alongside their world position. Tree/shrub placement remains seeded and deterministic, preserves the existing altitude window, acceptance rates and population caps, and rejects out-of-belt candidates.
- Adds regressions for exact height/normal/slope agreement, facet-slope rejection, seed determinism, malformed grids and count caps.
- This is a terrain-conformity integration; no measured visual-quality or target-PC performance gain is claimed. Target-PC visual inspection and vegetation/GPU profiling remain outstanding.

## Build 340: exact-facet mountain meadow conformity

- Mountain meadow candidate elevation, surface normal and slope acceptance now use the shared exact triangle query introduced in Build 339. The query uses the same radial/angular cell mapping and diagonal split as the visible mountain-belt mesh, avoiding the previous 3 m central-difference approximation that could disagree with the rendered facet.
- Grass and wildflower instances retain the queried unit normal, and steepness rejection uses that same facet slope. Existing deterministic candidate ordering, altitude/patch weighting, exposed-peak rock clearance, road-envelope rejection, count caps and instance record shape remain intact.
- The meadow planner wraps its validated terrain vertex array in the surface-query contract; no duplicate terrain mesh or per-candidate geometry is allocated. Invalid/out-of-belt queries are rejected safely.
- Regression now checks meadow normals against the shared exact sampler and confirms accepted plants satisfy the facet-slope limit, alongside existing deterministic placement, road clearance and rock-clearance tests.
- This changes terrain conformity and slope filtering for mountain meadow placement, but does not claim a measured visual improvement or target-PC performance gain. Target-PC inspection and vegetation/GPU profiling remain outstanding.

## Build 339: exact mountain surface normal sampling

- Adds a shared query for the continuous annular mountain belt that returns the rendered triangle's interpolated height, upward-facing unit surface normal and local slope.
- Uses the exact diagonal split and barycentric interpolation of the belt mesh, so queried heights match the visible triangles rather than a separate bilinear approximation. Normals are calculated from the same triangle vertices used by the rendered surface.
- Returns null outside the annular terrain or for invalid plan/input data. Height is relative to the established road datum; normal and slope use the rendered mesh coordinate frame.
- Regression covers both triangle halves, height agreement with the existing sampler, unit/upward normals, slope bounds and invalid/out-of-range queries.
- Build 340 migrates mountain meadow placement and slope acceptance to this shared query, so meadow normals and slope now match the exact rendered mesh facets. Other terrain consumers remain unmigrated; target-PC inspection and profiling remain outstanding.

## Build 338: terrain-roughness-driven mountain ecotones

- Adds a deterministic local terrain-roughness proxy to mountain ecology, derived from the RMS height deviation across four cardinal samples 42 m from each candidate. The normalized roughness is bounded to [0,1] and is explicitly a local relief descriptor, not a soil-depth, geology or hydrology simulation.
- Conifers and broadleaf trees receive modestly reduced acceptance on highly broken terrain; alpine scrub receives a modest increase. This composes with the existing altitude, road-edge and topographic-shelter suitability factors, producing more coherent forest pockets on smoother slopes and scrub on rugged exposed terrain without hard biome boundaries.
- Accepted ecology records retain `terrainRoughness` and `roughnessSuitability` for deterministic diagnostics. Existing road-envelope rejection, slope limits, grove clustering, destination population caps and instance-batch interfaces remain unchanged.
- Tests cover smooth/rough discrimination, malformed samples, bounded species responses, per-record diagnostics and seed determinism.
- Model boundary: this is a bounded terrain-relief ecology proxy, not measured soil properties or a climate model. Visual density balance and GPU profiling still require target-PC inspection.
- No vehicle GLBs, wheel geometry, road geometry, world topology or production gameplay simulation is changed.

## Build 321: rate-aware critically damped chassis attitude

- Replaces the body pitch/roll first-order blend with a closed-form critically damped second-order response. The chassis now tracks suspension-derived pitch and roll targets with explicit angular-rate state, avoiding the instantaneous rate reset implicit in simple smoothing.
- Uses an exact constant-target solution for each physics substep, with independently configurable pitch/roll natural frequencies, angle limits and a shared angular-rate limit. The closed form is stable under variable frame deltas and does not overshoot a fixed target.
- Resets angular rates on vehicle reset and exposes body pitch/roll rates in the engine snapshot for telemetry and later suspension calibration. Existing terrain attitude and four-wheel contact attitude remain separate additive contributions.
- Tests cover monotonic no-overshoot response, frame-step equivalence, independent pitch/roll signs, zero-step preservation, large-delta bounds, invalid inputs and tuning response speed.
- Model boundary: this is a rate-aware chassis attitude response layer driven by the existing suspension-derived target, not a full six-degree-of-freedom rigid-body chassis solver. It does not yet feed vertical sprung-mass forces back into wheel normal loads; target-PC calibration and visual inspection remain required.
- Research context: Rajamani, *Vehicle Dynamics and Control*, 2nd ed. (2012), chassis pitch/roll dynamics; Gillespie, *Fundamentals of Vehicle Dynamics* (SAE, 1992), sprung-mass response and damping. The implementation uses the exact critically damped second-order step for a constant target, with game-tunable natural frequency rather than claiming measured vehicle modal parameters.
- No map content, original vehicle GLBs, wheel geometry, production QA fleet or visual mesh articulation changes.

## Build 320: transient lateral tyre-force relaxation

- Adds independent per-corner first-order lateral-force lag between the steady-state progressive tyre-force target and the force applied to the chassis. Each wheel retains its own previous lateral force and advances toward its current target using the exact exponential response (F_{y,n+1}=F_{y,n}+(F_{y,ss}-F_{y,n})(1-e^{-\Delta t/\tau})).
- Uses the rolling-distance relaxation relationship \(\tau=L_{rel}/|V_x|\), with a bounded minimum transport speed to avoid the classical model's low-speed singularity. Default relaxation length is 0.35 m and remains a game-tuning parameter, not a measured value for the supplied tyre asset.
- Clamps prior and lagged force to the current corner's remaining combined-slip capacity before chassis projection. A wheel that becomes airborne or loses all grip therefore sheds contact force immediately instead of transiently exceeding its new friction limit.
- The relaxed force—not the instantaneous target—feeds chassis lateral/longitudinal projection and tyre yaw moment. Engine snapshots expose each corner's target force, applied force, response fraction and maximum settling error.
- Tests cover exact exponential response, speed/reverse dependence, low-speed floor, zero-step state, grip-limit clamping, monotonic convergence, per-corner integration and immediate contact/grip loss.
- Research basis: Rajamani, *Vehicle Dynamics and Control*, 2nd ed., §13.11, first-order lateral force lag and \(\tau=L_{rel}/|V_x|\); Chalmers, *Vehicle Dynamics Compendium*, §2.4.3.4, relaxation distance and low-speed caveats; Maurice, Berzeri & Pacejka (1999), *Pragmatic Tyre Model for Short Wavelength Side Slip Variations*, *Vehicle System Dynamics* 31(2), 65–94, DOI 10.1076/vesd.31.2.65.2096. The first-order model is a practical approximation; experimental tyre forces may exhibit higher-order underdamped behaviour.
- Longitudinal tyre-force relaxation, aligning-moment dynamics and measured per-compound relaxation lengths are not implemented in this milestone. Target-PC calibration remains required. No map content, original vehicle GLBs, wheel geometry or production QA fleet changes.

## Build 319: full four-wheel contact-force vectors

- Extends the four-corner tyre solver to resolve each wheel's local longitudinal and lateral force into chassis-frame longitudinal/lateral components. Front-wheel braking force is rotated into chassis axes; rear drive force remains aligned with the chassis.
- Resolves each wheel's chassis longitudinal and lateral force components, sums the steering-induced longitudinal correction and lateral force, and computes yaw moment from all four contact patches. Left/right rear torque-vectoring differences now create the corresponding chassis yaw moment; symmetric rear traction cancels.
- Uses the actually delivered per-wheel brake forces, scaled to the chassis braking limit at low speed, rather than the unbounded hydraulic request. The same delivered forces feed wheel angular dynamics, combined-slip capacity, tyre stress and contact-force integration.
- Engine applies the additional steered-force longitudinal correction and lateral force once, while preserving the existing aggregate powertrain/drag/rolling acceleration. Tyre yaw dynamics receives yaw moment from both longitudinal and lateral contact-force components.
- Corrects the sign passed from chassis yaw rate into lateral wheel-load transfer: with the engine's positive-right yaw convention, positive yaw rate produces rightward centripetal acceleration and transfers load to the right-side tyres. The same convention is used for the predicted braking load target, preventing brake-force imbalance from feeding a spurious yaw moment.
- Engine snapshots expose per-wheel longitudinal tyre force and chassis-frame longitudinal/lateral force vectors. Regression covers symmetric axle cancellation, left/right torque steer, front brake steering projection and engine force-vector integration.
- This remains a planar contact-force model: vertical contact forces and transient suspension loads are solved separately, and no full multibody wheel assembly, tyre carcass deformation, or measured Pacejka coefficients are claimed. Target-PC calibration remains required.
- No map content, vehicle GLBs, wheel geometry or production QA fleet changes.

## Build 318: transient four-corner suspension load transfer

- Adds a bounded response state between the quasi-static longitudinal/lateral/aerodynamic wheel-load solution and the tyre-force, wear and thermal consumers. Per-corner normalized loads now move toward the acceleration-derived target with a configurable exponential response time instead of changing instantaneously at each 120 Hz physics substep.
- Uses the existing suspension corner state as the persistent load-share memory, preserving the established rear-left, front-left, rear-right, front-right ordering and avoiding a second unsynchronized load state. The default response time is 12 ms; configuration may tune it within a bounded range. On brake-pedal onset, it uses the already predicted brake-allocation load target so front-axle braking capacity is not delayed by the smoothed hydraulic pressure state.
- Normalizes every output, enforces a small positive corner-share floor, handles invalid/missing state, and reports a bounded settling-error diagnostic in the engine snapshot. A zero-duration step preserves the previous distribution.
- Regression covers initial static balance, progressive transfer, convergence, response-time ordering, normalization, minimum corner support, invalid inputs and zero-step behaviour. Existing handling/engine tests remain the integration gate.
- Model boundary: this is a compact transient sprung-load response approximation, not a complete coupled heave/pitch/roll multibody solver. The time constant and corner floor are gameplay parameters requiring telemetry calibration on target PC; no measured vehicle data is claimed.
- Research context: Gillespie, *Fundamentals of Vehicle Dynamics* (SAE International, 1992), for longitudinal/lateral load transfer and sprung-mass response; Rajamani, *Vehicle Dynamics and Control* (2nd ed., 2012), for coupled chassis and tyre force dynamics. This implementation deliberately adds a bounded first-order transient to the existing quasi-static load target rather than claiming a full suspension modal solution.
- No vehicle GLBs, wheel geometry, map content, production QA fleet, or visual mesh articulation is changed.

## Build 317: tyre-moment-driven chassis yaw dynamics

- Replaces the separate kinematic bicycle yaw-rate override with a persistent chassis yaw-rate state driven by the four-corner tyre yaw moment. Steering now creates yaw through front contact-patch slip and lateral tyre force; rear tyre forces naturally oppose established rotation.
- Corrects contact-point velocity signs for the engine's heading convention: wheel longitudinal velocity includes yaw-rate times lateral offset, while wheel lateral velocity subtracts yaw-rate times longitudinal offset. The chassis yaw moment is the negative of the conventional forward/left planar moment because the engine's positive yaw turns the forward axis toward world +X.
- Drift/handbrake friction reduction is now axle-specific: rear tyres receive the reduced coefficient while the front tyres retain their surface/thermal/load grip budget. This prevents the handbrake from unintentionally removing the front axle's ability to generate countersteer force and yaw-restoring moment.
- A bounded arcade countersteer assist supplements the physical tyre yaw moment only when steering input opposes an established drift yaw rate. It pulls the yaw-rate state toward the new steering target without replacing the four-corner force calculation; the assist torque is separately exposed in telemetry.
- Adds an analytic damped yaw-rate integrator for approximately constant tyre moment during each fixed 1/120-second substep. It computes yaw-rate and angular displacement from tyre moment, bounded yaw inertia, and configurable damping. Airborne motion uses stronger angular damping when tyre contact capacity is zero.
- Derives default yaw inertia from the vehicle mass, wheelbase and track width; optional configuration overrides allow later vehicle-specific calibration. Engine snapshots expose yaw rate, yaw moment and yaw acceleration.
- Regression covers sign conventions, torque/inertia response, closed-form damping integration, rate limits, front steering yaw, rear-tyre yaw opposition, forward/reverse steering, airborne damping, and the existing 30/60/120 FPS handling matrix.
- Research basis: Rajamani, *Vehicle Dynamics and Control*, 2nd ed., Chapter 2, yaw moment balance (I_z\dot r=\ell_fF_{yf}-\ell_rF_{yr}); Berntorp & Di Cairano, MERL TR2018-025, local tyre velocities from chassis lateral velocity and yaw rate. The game remains a bounded progressive-force model rather than a measured Pacejka implementation.
- Target-PC calibration of yaw inertia, damping and tyre cornering stiffness remains outstanding. No map content, vehicle GLBs, wheel geometry, or production QA fleet changes.

## Build 316: four-corner steering and lateral tyre-force model

- Replaces the single aggregate lateral-force calculation with four independent tyre-frame calculations in the engine's established rear-left, front-left, rear-right, front-right order.
- Computes each contact-patch velocity from chassis longitudinal/lateral velocity plus yaw-rate contributions at the wheel's longitudinal and lateral offsets. Front tyre velocities are transformed into their steered wheel frames; rear wheels retain zero steer angle.
- Calculates per-corner slip angle and progressive lateral force using that corner's dynamic normal-load share and the remaining lateral capacity from the existing combined-slip friction-circle solver. The four lateral force components are projected back into chassis lateral acceleration.
- Reports each corner's local slip angle, lateral force and grip utilization, plus aggregate lateral force and a diagnostic yaw moment. Corner slip angles feed the existing per-wheel tyre stress/wear/thermal path on the next physics step.
- The aggregate chassis yaw-rate model remains kinematic in this milestone: the diagnostic yaw moment is exposed for validation but is not yet integrated into yaw acceleration. The force model also retains the current progressive saturation law; this is not a Pacejka-calibrated tyre model. Coefficients and target-PC handling require calibration.
- Tests cover symmetric baseline behaviour, front steering geometry, yaw-induced corner velocity differences, per-wheel combined-slip capacity, load transfer, airborne/zero-grip behaviour, reverse and invalid inputs, engine snapshot telemetry, and tyre-stress propagation.
- Research basis: Rajamani, *Vehicle Dynamics and Control*, 2nd ed., Chapter 2 (wheel slip angles from front steering angle and local wheel velocity; front/rear lateral forces and yaw moment); Berntorp & Di Cairano, MERL TR2018-025 (per-axle slip angles from lateral velocity and yaw rate); SAE/vehicle dynamics literature on combined longitudinal/lateral tyre slip. See the references in this build's research review.
- No map content, original vehicle GLB, wheel geometry, production QA fleet, or rendering asset is changed.

## Build 315: physics-driven visual wheel rotation

- Connects the four independent wheel angular velocities introduced in Build314 to the existing four validated visual wheel pivots. The wheel presentation module now advances each pivot by its own signed angular velocity multiplied by frame delta, rather than rotating all wheels from chassis speed magnitude.
- Reverse wheel rotation is now visually signed; driven-wheel spin and brake-lock differences can be represented independently at the four corners.
- Preserves the existing fallback for older snapshots without angular-velocity telemetry, preserving compatibility with garage previews and isolated presentation tests.
- Visual wheel order is verified against the engine convention: rear-left, front-left, rear-right, front-right. The existing imported-GLB wheel pivot validation remains the gate; no body panels, fenders, brake rings, or other non-wheel meshes are added to the rotating set.
- Regression covers per-corner rotation rates, reverse rotation direction, legacy speed fallback, steering-only front pivots, suspension travel and brake-glow behaviour.
- This connects existing wheel simulation telemetry to presentation; it does not claim a full deformable tyre or wheel-mesh contact model. In-game visual inspection on target PC remains outstanding.

## Build 314: independent wheel angular dynamics and kinematic slip

- Adds four signed wheel-angular-velocity states in the established rear-left, front-left, rear-right, front-right order. Grounded wheels progressively couple toward local road speed; drive torque beyond delivered tyre force spins the relevant driven wheel, while brake demand beyond delivered contact force can lock an individual corner. Airborne wheels retain rotational inertia and can spin independently.
- Extends rear differential output with per-wheel requested drive-force demand before tyre-capacity saturation. Extends brake allocation with the ABS-adjusted per-wheel brake-force demand, keeping ABS pressure reduction distinct from true tyre-force saturation.
- Calculates signed kinematic longitudinal slip from wheel peripheral speed versus chassis longitudinal speed, with low-speed denominator protection and bounded outputs. This measurement is now merged into the existing per-wheel tyre stress/thermal/wear pipeline; the previous force-utilisation proxy remains as an additional stress signal.
- Engine snapshots expose four wheel spin RPM values, angular velocities and kinematic slip ratios. Existing scalar engine-coupled wheel RPM and vehicle-speed/gear behaviour remain unchanged; no original GLB geometry or wheel presentation is modified.
- Regression covers grounded speed coupling, independent driven rear wheel spin, ABS-adjusted braking demand, brake saturation/lock tendency, airborne wheel inertia, reverse travel, malformed inputs and live engine telemetry.
- Model boundary: this is a lightweight wheel-rotation submodel, not a full rigid-body tyre solver. Wheel inertia and contact relaxation are bounded gameplay parameters and require target-PC calibration against telemetry. Per-wheel lateral kinematic slip and steering-angle geometry are future refinements.
- Research basis: Pacejka, *Tire and Vehicle Dynamics* (3rd ed.) for longitudinal slip ratio and force/torque relationships; SAE J670 vehicle dynamics terminology for wheel/vehicle longitudinal slip conventions; Milliken & Milliken, *Race Car Vehicle Dynamics* for tyre force and wheel rotational response. No unverified claim of laboratory-calibrated coefficients is made.
- This is a driving-simulation fidelity change only; no map content, production QA fleet, or source vehicle assets are changed.

## Build 313: per-wheel force-derived tyre stress

- Adds a pure four-corner stress estimator using the live engine's individual drive-wheel forces, brake-wheel forces, dynamic normal loads and local surface grip. Wheel ordering remains rear-left, front-left, rear-right, front-right.
- Converts each corner's longitudinal force demand into a bounded friction-capacity utilisation measure. Excess utilisation contributes a local slip/stress proxy; the aggregate drivetrain slip-deficit estimate is apportioned by each driven wheel's actual force share rather than copied equally to free-rolling wheels.
- Local brake demand is derived from each wheel's brake force and friction capacity. Lateral slip-angle stress is adjusted by each corner's changing normal load, with bounded sensitivity.
- Feeds the four local stress records into that tyre's independent tread-wear and thermal models. This means driven rear tyres, braking-heavy corners, and lightly loaded/low-grip corners can accumulate different wear and heat instead of receiving an identical whole-car abuse value.
- Exposes read-only per-wheel stress telemetry in the engine snapshot for diagnostics. The estimator explicitly remains a force-utilisation proxy: the engine does not yet integrate each wheel's angular speed, so it does not claim true kinematic slip-ratio measurement.
- Regression covers symmetric force distribution, driven-corner differences, load and grip sensitivity, local braking stress, malformed/extreme inputs, and live engine wiring. No vehicle GLBs, wheel geometry, map content or production QA cars are changed.
- Research basis: Pacejka, *Tire and Vehicle Dynamics* (3rd ed., 2012), for tyre force/load and combined-slip modelling; the US EPA MOVES3 tyre-wear technical report for road-surface and operating-condition effects; and the SAE literature on tyre wear sensitivity to wheel load, slip and braking. The gameplay stress estimator is a bounded engineering approximation, not a validated Pacejka tyre model or measured wear prediction.
- Target-PC calibration and comparison against wheel-force/telemetry data remain outstanding.

## Build 312: surface-aware tyre abrasion and ambient thermal coupling

- Extends the existing per-wheel wear model with explicit abrasion coefficients for the complete driving surface vocabulary: asphalt, wet asphalt, concrete, grass, dirt, gravel, rock, sand, mud, snow and ice, while preserving the legacy indoor/test surfaces.
- Rough aggregate surfaces now consume tread condition faster than baseline asphalt under equal slip/load/compound; wet asphalt receives a lower wear coefficient to represent the lubricating effect of water. These are relative gameplay tuning coefficients, not absolute laboratory wear rates.
- Tread temperature above the selected compound's optimum-plus-margin adds a smooth, bounded wear multiplier (maximum 1.22). Existing slip, lateral scrub, load and compound wear terms remain active; invalid temperature inputs are sanitized.
- The live engine now forwards its current ambient climate to all four independent tyre thermal states. Configured ambient initializes tyre temperatures, live input climate affects passive cooldown, and tyre servicing resets the four temperatures to current ambient.
- Regression covers surface coefficient ordering, wet/dry and gravel/asphalt wear ordering, hot-tread wear bounds, ambient cooling, engine-level climate propagation, configured initialization, service reset and malformed ambient inputs.
- Research: the US EPA MOVES3 tire-wear technical report describes road roughness as a major wear-rate factor and notes lower wear in wet versus dry conditions (https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=P1010M43.txt); *A Comprehensive Review of Tire Abrasion: Mechanisms, Parameters, and Wear Rates in the Era of Vehicle Electrification* (2026) discusses interacting effects of roughness, load, slip and temperature (https://doi.org/10.1002/appl.70172); National Academies, *Tires and Passenger Vehicle Fuel Economy*, reviews tire temperature response to ambient conditions and running time (https://www.nationalacademies.org/read/11620/chapter/5). The in-game coefficients are deliberately bounded and qualitative pending vehicle-specific calibration.
- This is a simulation fidelity change only: no vehicle assets, wheel geometry, production QA vehicles or map content are changed. Target-PC handling and thermal calibration remain outstanding.

## Build 311: terrain-conforming exposed tree-root flares

- Adds radial exposed root flares around established mature trees, using the same destination-specific tree species profile and authoritative terrain-height sampler as the trunk system.
- Each flare is built from two tapered segments, sampled at the trunk base, mid-root and distal tip. Segment endpoints conform to local ground elevation; finite-difference slope rejection prevents roots crossing steep or invalid terrain samples.
- Root paths are tested against the existing road-safety envelope and settlement/district buffers before geometry is emitted. Small saplings are excluded; deterministic per-map spokes and destination-specific bark palettes avoid random changes between runs.
- Runtime batches shared tapered-cylinder geometry into the existing 500 m vegetation cells, with bounded close-range visibility and no per-root scene nodes, collision bodies, vehicle physics changes or production QA fleet.
- Runtime diagnostics report emitted segments, invalid hosts, road/district/slope rejections, invalid height samples and budget truncation. Regression covers determinism, terrain endpoint conformance, slope/invalid-sample rejection, district exclusion, scale threshold, hard budgets, eleven palettes and runtime integration.
- Research context: Stokes et al., *The role of roots in the stability of trees* (1996), and Nicoll & Ray, *Adaptive growth of tree root systems in response to wind action and site conditions* (1996), describe how root architecture and root-soil interaction contribute to tree anchorage. The game feature is an exposed visual root-flare treatment, not a structural root mechanics or windthrow simulation.
- Target-PC visual inspection and GPU profiling remain outstanding; no performance claim is made.

## Build 310: living-tree trunk epiphytes

- Adds deterministic moss mats and crustose-lichen patches to the existing destination-specific tree trunks. Colonies follow the tapered trunk profile and inherit the exact terrain-conforming base elevation and scale of their host tree.
- Uses host canopy form and a vertical trunk microhabitat split: moss is concentrated in lower, more sheltered trunk bands; lichens occupy a broader and generally higher bark band. Destination palettes and stable per-map seeds vary the surface without per-tree materials.
- Renders one shared low-poly ellipsoid geometry through instanced meshes partitioned into the existing 500 m vegetation cells. Close-range visibility is bounded; no individual scene nodes, collision bodies, tree physics or production QA vehicles are added.
- Runtime diagnostics report total colonies, moss/lichen counts and invalid host trees. Regression covers determinism, trunk surface placement, vertical bands, all eleven destination palettes, malformed hosts, hard budgets and runtime integration.
- Research basis: Ódor et al., *Patterns and drivers of species composition of epiphytic bryophytes and lichens in managed temperate forests* (2013), https://doi.org/10.1016/j.foreco.2013.07.001, describes host-tree and microclimate controls; *Bryophyte community composition is influenced by microhabitat and cover of vascular plants and lichens in New Zealand montane forest* (2023), https://doi.org/10.1080/0028825X.2023.2284205, examines trunk aspect and microhabitat; *Are lichens biocompasses? Revisiting an old prediction using new techniques* (2025), https://doi.org/10.1111/plb.70055, reports radial microclimate-related patterns. This implementation uses simplified host-form and vertical-zone proxies; it does not claim species-level ecological simulation.
- Target-PC visual inspection and GPU profiling remain outstanding; no performance claim is made.

## Build 309: forest-floor fruiting bodies and deadwood shelf fungi

- Adds deterministic fungal ecology to the existing canopy-conditioned forest floor: ground fruiting bodies are sampled from accepted shaded duff/moss patches, while shelf fungi attach along accepted terrain-conforming fallen logs.
- Destination-specific cap and bracket palettes, bounded clustered placement, stable per-map seeds, and minimum local spacing keep the detail varied without turning the forest floor into uniform decoration.
- Ground mushrooms use the authoritative terrain-height sampler and finite-difference slope rejection; both ground and log fungi respect road and district envelopes. Invalid terrain samples are rejected instead of placing floating growth.
- Runtime renders mushroom stems/caps and flattened shelf brackets as instanced geometry partitioned into the existing 500m vegetation cells. Close-range visibility distances bound the fine detail; no individual scene node per fungus, no new collision bodies, no test-car simulation and no changes to driving physics.
- Regression covers determinism, destination palettes, road/district clearances, terrain conformance, steep/invalid sample rejection, deadwood attachment, output budgets and runtime integration.
- Research basis: Pouska et al., *The relation of fungal communities to wood microclimate in a mountain spruce forest* (2016), https://doi.org/10.1016/j.funeco.2016.01.006, reports fruit-body associations with wood moisture/temperature and decay; Kolényová et al., *Microhabitat diversity – A crucial factor shaping macrofungal communities and morphological trait expression in dead wood* (2024), https://doi.org/10.1016/j.funeco.2024.101360, documents non-random microhabitat associations across log decay stage and vertical position. The current game implementation uses canopy cover and log attachment as visual placement proxies, not a species succession or moisture simulation.
- Target-PC visual inspection and GPU profiling remain outstanding; no performance claim is made.

## Build 308: mountain stream road-crossing arch culverts

- Adds a deterministic crossing planner for the existing four routed mountain streams and regional road descriptors. It locates transverse stream/road centreline intersections, rejects road-parallel routes, deduplicates adjacent road-segment hits, and enforces a hard crossing budget.
- Generates a continuous stone arch-barrel mesh at accepted crossings. The arch opening spans the stream bed, while the barrel is extruded along the watercourse through the road corridor. The arch crown is clamped below the road datum and crossings are rejected when the sampled water surface cannot retain the required vertical clearance; no forced or visually plausible-but-blocked opening is emitted.
- Runtime builds one combined vertex/index mesh per map and records accepted, rejected-clearance and candidate counts. Existing stream flow audit and road-clearance logic remain authoritative. The structure is visual-only beneath the road surface; it adds no new player collision bodies, no test-car simulation, no terrain-elevation edits and no vehicle-physics changes.
- Regression covers transverse intersection detection, arch topology and index bounds, stream/bank span, under-deck crown clearance, insufficient-water-clearance rejection, parallel/non-intersecting rejection, adjacent segment deduplication, deterministic budgets and malformed inputs.
- Research basis: Génevaux et al., *Terrain Generation Using Procedural Models Based on Hydrology* (2013), https://doi.org/10.1145/2461912.2461996; Grenier, *Real-time Terrain Enhancement with Controlled Procedural Patterns* (2023), https://onlinelibrary.wiley.com/doi/full/10.1111/cgf.14992. The implementation follows the project's existing downhill stream network and road safety envelopes rather than introducing an independent water simulation.
- Target-PC visual inspection and GPU profiling remain outstanding; no performance claim is made.

## Build 307: terrain-following culvert scour channels

- Added a bounded scour-channel planner for the downstream side of existing cross-road culverts. Each culvert mouth seeds a channel ribbon whose direction is derived from finite-difference terrain gradients and blended with the outward-from-road direction so channels do not turn back beneath the carriageway.
- Each channel samples the authoritative terrain height along a 24 m tapered ribbon, with a shallow cross-section, darker wet trough, gravelly shoulders and deterministic surface variation. Geometry is combined into one indexed vertex-coloured mesh per destination rather than separate channel scene nodes.
- Integrated the mesh beside existing headwalls, pipe sleeves, gravel aprons and riprap. The mesh is a visual surface dressing placed just above the sampled terrain; it does not excavate terrain elevation, simulate water flow, add collision bodies or change vehicle physics.
- Hard channel, row and column budgets bound mesh size. Regression covers terrain-gradient direction, outward-flow constraints, determinism, invalid samples, geometry/index bounds, budget validation and runtime integration. Target-PC material inspection and GPU profiling remain outstanding.
- Research basis: [Génevaux et al., Terrain Generation Using Procedural Models Based on Hydrology (2013)](https://doi.org/10.1145/2461912.2461996) discusses hydrology-derived terrain structures; [Grenier, Real-time Terrain Enhancement with Controlled Procedural Patterns (2023)](https://onlinelibrary.wiley.com/doi/full/10.1111/cgf.14992) explores spatially varying erosion features and flow-guided patterns.

## Build 306: flow-aligned procedural ground erosion

- Added a world-space, anisotropic erosion/rill field to the shared open-world PBR ground shader. A slowly varying directional field rotates elongated noise bands, domain warping bends the channels, and a narrow groove plus wider sediment shoulder adds layered visual breakup.
- Destination ground profiles now supply bounded erosion strengths: softer soil and vegetated biomes receive stronger channels, while hard concrete and exposed rock receive restrained treatment. Existing macro/meso/micro noise, biome tint, wetness, puddles and roughness response remain active.
- The effect is shader-only: no extra textures, terrain vertices, meshes, draw calls, collision changes, road changes or vehicle-physics changes. It is not a hydrology simulation and does not claim to alter actual terrain elevation.
- Regression validates all eleven destination strengths, bounded values, profile diversity, shader uniform wiring and erosion-field usage. Target-PC material inspection and GPU profiling remain outstanding.
- Research basis: [Grenier, Real-time Terrain Enhancement with Controlled Procedural Patterns (2023)](https://onlinelibrary.wiley.com/doi/full/10.1111/cgf.14992) uses cascaded spatially varying erosion patterns guided by water flow and slope; [Génevaux et al., Terrain Generation Using Procedural Models Based on Hydrology (2013)](https://doi.org/10.1145/2461912.2461996) uses hydrology-inspired terrain features and continuous multiscale representations.

## Build 305: exposed rock-face lichen

- Added deterministic, destination-palette lichen colonies derived from accepted roadside outcrops. Small low-profile patches cluster across the upper exposed rock surface, inheriting each parent rock's sampled elevation, tilt and orientation.
- Colonies are grouped by palette and 500 m spatial cell, rendered with shared low-poly icosahedron geometry and instanced batches through the existing vegetation visibility/streaming path. They add no collision bodies or per-colony scene nodes.
- Regression covers deterministic placement, bounded counts, parent linkage, palette selection, finite transforms, invalid records and runtime instancing integration. Target-PC visual inspection under actual rock lighting and GPU profiling remain outstanding; no performance claim is made.
- No production QA test-car fleet or background simulation is introduced.

## Build 303: fractured rock weathering

- Refined the shared stratified outcrop mesh with seeded, continuous radial fracture channels. Narrow darkened mineral seams interrupt the ring silhouette, while higher-frequency vertical and angular perturbations break up regular strata and add small-scale geological irregularity.
- Fracture depth and colour attenuation are generated into the existing position/vertex-colour buffers; no additional runtime material, shader, geometry object, or per-rock scene node is introduced. Existing indexed source geometry is still converted once to flat-shaded non-indexed geometry and instanced across 500 m cells.
- Regression verifies deterministic output, darkened notched strata across multiple rings, finite bounded geometry, seeded silhouette variation and ring ordering. Target-PC visual inspection, lighting/material validation, terrain silhouette review and GPU profiling remain outstanding; no performance gain is claimed.
- No production QA test-car fleet or background simulation is introduced.

## Build 302: terrain-conforming roadside talus

- Added deterministic talus-fragment placement derived from the accepted Build301 outcrop set. Each parent outcrop seeds a small bounded cluster of angular fragments, with seeded size/orientation variation and a modest bias from the parent terrain tilt.
- Every candidate samples the authoritative terrain height and local gradient; invalid and excessively steep sites are rejected. Fragments preserve sampled elevation, remain outside road safety envelopes and destination-district buffers, and use spatial-hash minimum spacing with a hard per-map budget.
- Rendering reuses Build301's shared faceted rock geometry/material and 500 m instanced vegetation-cell streaming. Talus fragments cast/receive no shadows and create no collision bodies or per-fragment scene nodes.
- Added regression for determinism, bounded density, terrain conformity, steep/invalid rejection, road/district clearances, configuration validation and runtime streamed-instancing wiring. No production QA test-car fleet or background simulation is introduced.
- Target-PC visual inspection, terrain seam review, collision feel review and GPU/startup profiling remain outstanding; no performance gain is claimed.

## Build 301: terrain-conforming layered rock outcrops

- Replaced the generic dodecahedron roadside boulder with one shared stratified faceted rock mesh. Five irregular radial rings create a broader fractured base, stepped weathering bands and a tapered crown; per-vertex linear colour bands provide geological variation while per-instance destination palettes retain regional character.
- Rock candidates now sample the authoritative terrain height and four surrounding height probes. Invalid samples and slopes above the configured limit are rejected; accepted rocks retain their sampled ground datum and tilt with the local terrain gradient instead of being placed from a flat zero-height assumption.
- The shared custom BufferGeometry is rendered through the existing 500-metre InstancedMesh vegetation batches. Existing road-envelope/district clearances, spacing, scenery collision proxies, destination palettes and bounded biome budgets remain in place. No production QA/test-car fleet or background simulation is introduced.
- Regression covers deterministic stratified mesh buffers, bounded tessellation, seeded silhouette variation, vertex colour bands, terrain-height conformity, slope alignment/rejection, invalid sample handling and main-scene instancing integration.
- Target-PC visual inspection, shader/material validation in the deployed renderer, collision feel review and GPU/startup profiling remain outstanding; no performance gain is claimed.
- Research basis: [SideFX procedural rock formations](https://www.sidefx.com/tutorials/procedural-rock-formations-1/) describes layered geometric shaping and instancing; [Project Elderwood cliffs](https://www.sidefx.com/tutorials/project-elderwood-cliffs/) covers terrain-conforming clustered rock masses; [Three.js BufferGeometry](https://threejs.org/docs/pages/BufferGeometry.html) documents typed position/index/colour attributes; [Three.js InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html) supports shared geometry with per-instance transforms.

## Build 300: terrain-aligned forest deadwood

- Added deterministic fallen-log placement around mature forest trees, with destination-specific weathered-wood palettes, bounded density and seeded orientation/length variation. Candidate logs are rejected when their endpoints approach road safety envelopes, their midpoint conflicts with destination districts, or sampled terrain is invalid/too steep.
- Each accepted log samples ground elevation and slope at both ends, retaining endpoint positions so the rendered cylinder follows the local terrain grade rather than floating on a flat datum.
- Rendering uses one shared cylinder geometry/material and per-cell InstancedMesh batches in the existing 500-metre vegetation streaming path. Logs cast no shadows, receive scene shadows, and add no collision bodies or per-log scene nodes. No production QA/test-car fleet is introduced.
- Regression covers determinism, destination palettes, bounds, road/district clearances, terrain endpoint alignment, steep/invalid sample rejection, configuration limits and streamed instancing integration. Target-PC visual inspection, GPU profiling and startup-cost measurement remain outstanding.

## Build 298: wind-responsive forest understory

- Instanced fern fronds now consume the same destination foliage wind uniforms as roadside grass and tree canopies. Low-frequency gust sway and higher-frequency flutter are applied in the vertex shader, with squared height weighting that anchors each frond base and bends the upper leaflets more strongly.
- The shader is compiled once per shared fern material and registered in the existing foliage-wind material collection, so runtime weather updates drive the fronds without per-instance scene nodes or CPU transform updates.
- Fern placement, pinnate geometry, tinting, cell partitioning, visibility/LOD, terrain conformity and road/district clearances are unchanged. No production QA test-car fleet or background simulation is introduced.
- Regression asserts the shared wind-uniform contract, vertex-height weighting, material registration and stable shader cache key. Target-PC gust-motion inspection, shader compilation validation and GPU profiling remain outstanding.

## Build 297: detailed pinnate fern-frond geometry

- Replaced the understory's generic cone-shaped fronds with one shared, custom pinnate fern mesh: a tapered central rachis and eight paired leaflets per frond. Front and reverse faces are authored explicitly so the fronds remain visible from both sides.
- The geometry is generated once per destination and reused by the existing five-frond-per-plant InstancedMesh batches. Per-plant transforms, canopy tinting, 500-metre cell partitioning, visibility/proxy integration, placement density and terrain/road/district constraints are unchanged.
- Added pure geometry tests for paired leaflet topology, finite vertex data, dimension/count bounds, invalid settings and runtime instancing integration. This improves near-field fern silhouette detail without adding scene nodes or per-plant geometry allocations. Target-PC visual inspection, overdraw measurement and GPU profiling remain required.
- No QA test-car fleet or production background simulation is introduced.

## Build 296: canopy-aware forest-floor understory

- Added deterministic fern-cluster placement around the existing regional tree canopy distribution. Candidate density is weighted by a local canopy-cover estimate and the same multi-scale grove field used by forest placement, so shaded forest patches gain understory while exposed clearings remain comparatively open.
- Each candidate samples the authoritative terrain height and central-difference slope. Invalid or steep samples are rejected; road safety envelopes, destination-district buffers, regional bounds, tree-trunk spacing and a bounded Poisson-style plant spacing pass are preserved.
- Fern fronds are rendered as instanced geometry in the existing 500-metre spatial cells and use the established vegetation visibility/proxy pipeline. They add no per-plant scene nodes, collision bodies or autonomous test cars.
- Regression covers determinism, canopy association, road/district clearances, spacing, terrain conformity, steep/invalid samples, count limits and main-scene integration. The canopy influence is a lightweight local approximation, not a physically based solar/light simulation. Target-PC visual inspection and GPU/startup profiling remain required.
- Research basis: [Silbernagel and Moeur's canopy-gap modelling](https://www.sciencedirect.com/science/article/pii/S0378112700005569) links understory patterns to mapped canopy openness; [ecologically sound procedural natural environments](https://onlinelibrary.wiley.com/doi/full/10.1155/2017/7057141) separates plant-position generation from species assignment and organizes vegetation into spatial LOD; [Deussen et al., Realistic Modeling and Rendering of Plant Ecosystems](https://www.graphics.stanford.edu/papers/ecosys/econofig.pdf) discusses ecosystem-aware plant distributions and efficient rendering at scale.

## Build 295: deterministic forest groves and natural clearings

- Replaced the forest planner's spatially uniform candidate acceptance with a seeded, smooth multi-scale density field. Broad and secondary value-noise bands form connected tree groves, lower-density clearings and irregular transitions across the full regional landscape.
- Grove scale and strength are validated, configurable planner inputs. Candidate rejection remains deterministic and occurs before the existing rank/spacing pass; the final tree count cap, 24-metre minimum spacing, terrain-height/slope sampling, road safety envelope, district clearances, species grouping, instanced batching and scenery collision registration remain intact.
- Planner diagnostics expose grove rejection count, mean sampled candidate density, scale and strength. A zero-strength setting restores uniform candidate acceptance for controlled comparisons.
- Regression covers repeatability, bounded density, spatial variation, grove rejection, count/spacing constraints and invalid settings. This changes actual forest placement, not the QA system. Target-PC visual review of grove scale and clearing composition, plus memory/GPU profiling, remain outstanding.

## Build 295: complementary dithered vegetation LOD transitions

- Far-density tree proxies now fade in across the existing detail-distance band while full-detail instances fade out with the complementary screen-space dither pattern. Both representations use the same pixel-space noise threshold with inverted discard tests, avoiding a hard binary geometry swap.
- The fade uses a bounded smoothstep distance weight. Detailed and proxy instances retain their existing deterministic spatial sampling, instance transforms, shared material, wind animation, cell visibility budgets and hysteresis for whole-cell streaming.
- Per-object render callbacks update the shared material's fade and role uniforms immediately before each draw; no per-batch material clones or additional geometry are introduced. Shader insertion preserves pre-existing foliage material hooks and extends the program cache key.
- Regression covers fade endpoints/midpoint, malformed ranges, complementary shader coverage, shared-material uniform binding, visibility transition rollback, and runtime integration. Target-PC inspection with the actual renderer/anti-aliasing settings and GPU profiling remain required.
- Research basis: [Cesium's complementary dithered LOD transitions](https://cesium.com/blog/2022/10/20/smoother-lod-transitions-in-cesium-for-unreal/) describes paired inverse screen-space masks; [Three.js Material](https://threejs.org/docs/pages/Material.html) documents shader compilation hooks and per-object render callbacks.

## Build 294: complete removal of the autonomous QA test-car fleet

- Removed the production QA fleet runtime, per-map autonomous test-car simulation, scheduler, route/survey planners, checkpoint persistence, debug globals and fleet telemetry. The removed fleet no longer spawns or simulates during normal gameplay.
- Deleted the fleet-only runtime modules and dedicated tests, removed the retired fleet cache tokens from both game entrypoints, and clear the legacy fleet checkpoint keys at startup to prevent old saved fleet state from resuming.
- Added regression guards against reintroducing the production QA fleet. Player vehicles, vehicle physics, and the separate ambient road-traffic gameplay system are preserved.
- Full regression passed with 1,752 tests and zero failures. The exact merged commit passed GitHub Pages deployment and original vehicle GLB delivery verification.

## Build 292: shared terrain datum for complete tree transforms

- Tree species grouping now preserves the terrain planner's sampled ground elevation alongside position, scale, rotation and palette. Canopy instance placement consumes that retained elevation, matching the trunk base and avoiding a second terrain-height query during scene construction.
- This removes duplicate height sampling and prevents canopy/trunk vertical disagreement if a height sampler is stateful, boundary-sensitive or updated between planning and rendering. Legacy tree records without a finite sampled elevation receive a finite zero fallback.
- Tree distribution, species silhouettes, palettes, slope rejection, road/district clearances, collision proxies, instance batching, wind animation and vehicle physics are unchanged. Regression checks datum preservation through species grouping, legacy fallback and the main-scene canopy transform.
- Target-PC visual inspection and performance profiling remain required.

## Build 291: terrain-conforming forest placement

- Regional tree candidates now sample the active open-world ground-contact height and a four-metre central-difference slope before acceptance. Tree transforms retain the sampled ground elevation, so trunks use the same terrain datum used during placement rather than re-sampling later during rendering.
- Rejects steep or invalid terrain candidates while preserving deterministic seeded distribution, 24-metre tree spacing, road safety envelopes, district clearances, biome density budgets and instanced vegetation batching. Placement reports slope rejections, invalid samples and maximum accepted slope.
- The slope filter is bounded by configurable thresholds and sample spacing; it does not modify terrain, road routing, collision envelopes, tree species, or vehicle physics. Regression covers flat/sloped/steep/invalid terrain, deterministic output and malformed settings.
- Target-PC visual inspection and performance profiling remain required.

## Build 290: terrain geomorph normal continuity

- Added a per-vertex `terrainCoarseNormal` target beside the existing coarse-height target. Each target normal is interpolated from the same next-coarser parent triangle and normalized; perimeter skirts inherit their corresponding edge target normal.
- The terrain vertex shader now blends fine and coarse normals using the exact same morph factor as vertex elevation. This reduces lighting changes that would otherwise disagree with the morphing terrain silhouette during distance-based LOD transitions.
- Isolated the geomorph shader on a cloned terrain-LOD material. Roadside earthworks continue using the unmodified natural-ground material and therefore do not receive missing terrain-only vertex attributes.
- Runtime geometry accounting and telemetry now include the additional Float32 normal buffer, including missing/type/finite-value checks. Production byte budgets and all-destination fixtures account for its 12 bytes per vertex.
- Regression covers parent-triangle normal interpolation, normalized finite surface/skirt targets, shared-edge convergence between fine morph normals and adjacent coarse normals, runtime buffer integrity and all eleven destinations. Terrain elevations, chunk topology, road geometry, collision, wheel contact and vehicle physics are unchanged.
- Research basis: [GPU Gems 2, Geometry Clipmaps](https://developer.nvidia.com/gpugems/gpugems2/part-i-geometric-complexity/chapter-2-terrain-rendering-using-gpu-based-geometry) blends fine and coarser normals during LOD transitions; [Adaptive GPU-based terrain rendering](https://www.cg.informatik.uni-siegen.de/sites/www.cg.informatik.uni-siegen.de/files/data/Publications/2008/schmiade08terrain.pdf) stores both normal levels for consistent geomorph shading. Target-PC visual inspection and GPU profiling remain required.

## Build 286: shared road-cut bank profile and seam alignment

- Centralized the longitudinal taper, deterministic height wave and lateral bank profile in one pure sampler shared by the cut-bank and exposed-strata planners. The cut bank retains its inner toe, full-height crest and 72%-height outer edge; strata now query that same profile at their actual lateral offsets, with only the existing small deterministic seam relief layered above it.
- Corrected the cut-bank planner to honor its configured vertical datum instead of a hard-coded local constant. Added valid/invalid terrain sample counts, finite fallback elevation and generated height bounds to cut-bank diagnostics.
- Runtime cache keys advance for both dependent modules. The geology planner validates that its authored lateral band stays within the configured cut-bank profile.
- Road routes, asphalt, shoulders, collision, drainage, and player wheel-contact physics are unchanged. Tests verify the shared profile at every generated cut-bank row and strata vertex, vertical datum handling, terrain fallback/diagnostics, deterministic seam relief and runtime wiring. Target-PC visual inspection and performance profiling remain required.

## Build 285: terrain-locked exposed road-cut geology

- Layered rock seams now sample the active destination's authoritative terrain-height callback at every seam vertex, then apply the same vertical datum and bank-height profile as the adjacent cut-bank mesh.
- The geology and cut-bank planners share the same deterministic road seed and bank-height wave, aligning the exposed strata to the rendered bank instead of using a fixed world-space Y plane. Seam micro-variation remains deterministic.
- Invalid terrain samples use a finite configurable fallback and are counted; minimum/maximum generated seam elevations are reported for diagnostics. Geometry remains bounded by the existing six-road, three-layer default and stays outside the asphalt/shoulder clearance envelope.
- No road routing, road surface, collision, drainage, or player wheel-contact logic changes. Regression covers sloped terrain alignment, deterministic geometry, invalid-sample fallback, input validation, and runtime sampler/cache-version integration. Target-PC visual inspection and performance profiling remain required.

## Terrain-conforming remote lookout access aprons — Build 283

- Remote lookout aprons are now split into bounded segments that sample the authoritative ground-height callback at each segment's corners. Each segment receives a terrain-relative centre height plus pitch and roll derived from the local longitudinal and cross-slope.
- Edge strips follow each segment's orientation and height rather than spanning the full apron as a flat slab. Invalid terrain samples fall back to a finite local height and are counted in the plan.
- Deterministic placement, the eight-apron cap, existing trail/deck overlap and road-clearance envelopes are retained. This changes only the visual access aprons; it does not alter terrain, trail routing, collision, road geometry or vehicle contact.
- Regression coverage checks sloped and flat terrain, determinism, invalid-sample fallback, bounded geometry and malformed inputs. Target-PC visual inspection remains necessary to assess seams and slope transitions.

## Slope-aware clustered roadside meadows — Build 275

- Reworked roadside grass placement into denser, deterministic candidate sampling with a smooth world-space density field. The field creates irregular meadow patches rather than evenly spaced roadside tufts; a bounded Poisson-style spacing pass keeps individual clumps separated.
- Candidate points are filtered against the existing road-clearance envelope and destination district footprints, then checked against the authoritative ground-height sampler using central-difference slope estimates. Steep or invalid terrain samples are rejected before instance creation.
- Runtime continues to use the existing instanced grass geometry, biome-specific blade profiles, wind shader and vegetation visibility batches. No per-tuft meshes, collision bodies, road geometry, vehicle contact or terrain height are changed.
- Regression coverage checks determinism, density caps, road/district clearance, spacing, slope rejection and invalid terrain samples. This is a roadside vegetation-density improvement, not a claim of complete off-road biome coverage.

## Paired terrain-conforming roadside swales — Build 274

- Expanded runoff channels from one alternating side per selected road to paired shallow swales on both sides of each selected road, preserving the six-road selection cap.
- Samples the authoritative landscape-apron height field at every cross-section vertex. The swale bottom is lowered relative to local terrain while both edges stay terrain-conforming; depth fades to zero near segment ends to avoid abrupt exposed end faces.
- Both sides are generated from the same road envelope and use the existing bounded BufferGeometry path, with no additional per-channel mesh or draw call. Existing culvert placement, player road surface and wheel-contact datum are unchanged.
- Added regression coverage for paired side placement, asphalt clearance, terrain-relative cross-sections, endpoint fade, deterministic output, and malformed input handling.

## Culvert outlet aprons and riprap dressing — Build 273

- Added deterministic compact gravel aprons beyond both pipe mouths of each selected cross-road culvert. Each apron follows the culvert axis and samples the same authoritative terrain-height callback used by the drainage system.
- Added bounded, seeded low-profile riprap stones around both outlet aprons to visually anchor the concrete headwalls into the roadside ground. The outlet plan produces no collision bodies and does not claim water-flow or hydraulic-capacity simulation.
- Runtime batches apron slabs and riprap instances to avoid per-stone draw calls. Existing pipe spans, headwall collision placement, road geometry and tyre-contact datum remain unchanged.
- Decoupled drainage rendering from the optional exposed-road-geology mesh guard, so culvert infrastructure and outlet dressing are not suppressed when a selected road set has no geological seam mesh.
- Regression coverage checks both outlet sides at varied road headings, deterministic bounded stone placement, terrain-relative heights, invalid-input handling and runtime integration.

## Cross-road culvert placement and outlet alignment — Build 272

- Corrected the regional drainage culvert plan so each pipe is centred on its selected road and its axis runs perpendicular to the road centreline, crossing the carriageway and reaching both roadside outlets. The previous placement offset the pipe centre to one shoulder, leaving both headwalls on the same side.
- Pipe span is derived from carriageway width plus the configured inner-bank reach, with a minimum requested span. Runtime uses one unit-length instanced cylinder scaled per culvert; the pipe crown is buried just below the authoritative terrain datum.
- Both concrete headwalls and their collision segments now sit at opposite ends of the crossing, with compact road-aligned wall widths. Existing bounded culvert counts, deterministic candidate selection, road geometry and vehicle wheel-contact datum are unchanged.
- Regression coverage checks cross-road orientation, both-side outlet positions, terrain-relative burial, deterministic planning, scaled runtime geometry and headwall collision alignment. Visual drainage flow and hydraulic capacity are not simulated by this change.

## Roadside terrain blend continuity — Build 271

- Unified the landscape apron, district-pad, microrelief fade and road-band relaxation blend curve on quintic smootherstep. This curve has zero first and second derivatives at both blend endpoints, reducing curvature discontinuities where roadside relief and district grading fade in or out.
- The same bounded monotonic curve is now used by the exported fade helper and all internal terrain transitions.
- No road centreline, road elevation, wheel-contact datum, terrain extent, relief amplitude or streaming budget changes. Road corridors remain flat and the existing grade limiter remains authoritative.
- Regression coverage checks monotonic bounded output and near-zero first/second derivatives at both endpoints, alongside the all-destination road grade, crossfall and terrain-sampler checks.

## Destination-specific geomorphic terrain detail — Build 270

- All eleven destination landforms now add a deterministic sub-ridge detail layer on top of their existing large-scale terrain shapes: glacial moraine texture, coastal cliff undulation, canyon tributary erosion, ridge roughness, highland hummocks, dune ripples, river-terrace texture, harbour grading, prairie micro-relief and alpine peak breakup.
- Detail is sampled in absolute world coordinates using the same continuous fBm fields at every point, preserving identical shared-edge heights across terrain chunks and LOD levels. It changes the authoritative landform sampler rather than adding visual-only decoration, so rendered terrain and systems sampling that function receive the same profile.
- Detail amplitude is intentionally restrained and final normalized height remains clamped to [0, 1]. Tests cover all eleven profiles, deterministic bounded output, local continuity and non-flat fine-scale variation.
- This improves terrain shape variation; it does not claim surveyed real-world elevation accuracy or target-PC frame-time validation.

## Terrain pads, grounded scenery and shader-order corrections — Build 269

- Open-world district centres now receive deterministic level terrain pads sampled from their natural centre height. A smooth radial blend returns to the authored terrain; road-clearance vertices are excluded, and overlapping pads resolve deterministically by strongest local influence. The shared height sampler and rendered terrain grid use the same padded vertex data.
- Regional terrain LOD meshes are offset to the same -0.13 m ground datum as the base apron mesh, preventing the coarse LOD surface from floating above the road/ground layer.
- Streamed building detail, distant building proxies and destination window glow are raised by the sampled terrain height beneath each placement. Existing tree trunk and canopy ground sampling remains intact.
- Road marking instances receive deterministic per-mark wear tint while retaining the existing weather/night material response. Open-world earthwork verges now use the natural-ground grass material profile to blend into the surrounding landscape.
- Foliage translucency is injected after Three.js declares `outgoingLight` and before opaque output. Ground macro/meso/micro noise and puddle inputs are declared in `color_fragment`, before their later roughness-stage use. The shader program cache key is advanced to invalidate the prior ordering.
- Regression tests cover pad flatness/fade/road preservation, architecture base-height offsets, foliage shader insertion order and terrain shader declaration order.
- The supplied archive's old sky-dome, terrain, vegetation and facade changes were reviewed against the current code. Features already superseded by the current weather/lighting, species, architecture and terrain systems were not blindly reapplied; only compatible improvements were ported.

## Per-wheel terrain contact and collision-source coverage — Build 268

- The isolated QA fleet now records normalized surface categories reported by individual wheel-contact samples, separately from the vehicle-centre terrain surface and landform categories.
- Collision-source labels are retained as bounded provenance coverage, allowing map QA to distinguish observed rendered-world static-grid contacts from route-geometry or other reported collision paths without conflating their counts.
- Wheel-surface and collision-source categories have independent per-agent caps of 16, survive the existing version-1 checkpoint format, and are excluded from generic spatial/route coverage totals.
- Per-agent telemetry and per-map snapshots expose distinct observed wheel-surface and collision-source counts. Regression coverage exercises normalization, cap enforcement, map aggregation and checkpoint tamper rejection.
- These are observations emitted by the QA simulation callback, not proof that every wheel contacted the correct physical material or that every map collision source is complete and accurate.

## Persistent terrain surface and landform coverage — Build 267

- Each isolated QA agent now records the observed terrain surface at the vehicle and the sampled landform category as separate normalized coverage keys. Values are derived only from runtime terrain samples; the fleet does not invent or infer categories.
- Surface and landform coverage have independent per-agent caps of 16 each, separate from the existing terrain survey-cell, road-node and spatial-cell limits. Category strings are trimmed, lowercased, sanitized and length-bounded before storage.
- Per-agent telemetry reports distinct observed surface and landform counts. Per-map snapshots aggregate unique categories across agents, and the category keys survive the existing version-1 checkpoint round trip.
- Checkpoint validation rejects category-cap violations before restore callbacks. Regression tests cover normalization, per-agent bounds, map aggregation and restored coverage.
- These metrics report observed category diversity only; they do not prove that every terrain type or landform in a destination has been surveyed or that its collision/tyre-contact material is correct.

## Bounded persistent autonomous-QA coverage — Build 266

- Per-agent checkpoint coverage now has independent hard caps: 32 road-graph nodes, 128 rendered/biome terrain survey cells and 256 general spatial cells.
- New coverage is deduplicated before insertion and stops growing when its category reaches the cap; road, terrain and spatial evidence remain separate rather than competing for one undifferentiated limit.
- Checkpoint validation rejects over-cap category data before invoking any agent restore callback. Existing checkpoint schema remains version 1 and the current telemetry fields are unchanged.
- Regression coverage drives an agent through more than each configured terrain/spatial allowance, checks the retained totals, round-trips the checkpoint and rejects tampered over-cap checkpoints.
- This bounds persistent coverage growth for long-running 200-agent-per-map fleets; it does not cap step/error counters or prove the underlying map geometry is complete.

## Imported-map semantic evidence provenance — Build 265

- Classification now records each semantic label with its origin: mesh name, ancestor name, mesh/ancestor metadata, material name or material metadata. Normalized labels remain available for backward-compatible summaries.
- Every mesh records the semantic layers matched by its evidence and an explicit reason: one semantic layer, conflicting semantic layers, or no semantic match. A road-like material can therefore be distinguished from a road-like node or source metadata label.
- The scene audit aggregates source frequencies and classification-reason counts while preserving per-mesh evidence. This is diagnostic only; it does not promote material-only geometry into a tyre-contact or collision surface.
- Regression coverage verifies source provenance, contradictory road/terrain signals and audit aggregation. The next fresh Waikiki 07 repair packet can identify exactly which source field caused a classification rather than treating all labels as equivalent.

# MACRO DRIFT — Living Project System Map

## Imported-world semantic evidence — Build 263

- The scene audit now preserves each mesh's normalized source labels, classifier confidence and material count alongside its full hierarchy, material names, semantic layer and transformed world-space bounds.
- A compact label-frequency and confidence summary makes ambiguous GLB exports inspectable: the next Waikiki 07 repair packet can show whether road-like names/materials exist but fail the semantic classifier, rather than hiding that evidence inside the traversal.
- This is read-only forensic evidence. It does not relabel ambiguous meshes, assume a road surface from material names, generate collision, or claim tyre contact. Road collision remains gated on verified surface geometry and alignment.
- Tests cover label preservation, confidence aggregation, deterministic evidence ordering and material-count provenance.


> Maintained in the repository. Refresh the complete file/test inventory with `node scripts/generateProjectSystemMap.mjs`. This map distinguishes implemented source, automated checks, runtime proof and planned direction; a module existing is not proof that its feature is finished.

## Imported-world scene forensics — Build 262

- The imported GLB traversal now records each mesh's full named hierarchy, material names, semantic layer, triangle/vertex counts and transformed world-space bounds after the canonical 6.25-unit scale and Z-up to Y-up transform.
- `src/importedMapSceneAudit.js` aggregates scene and per-layer bounds, hierarchy depth, duplicate node names, missing bounds and degenerate bounds. These measurements expose whether a nominal road layer is actually present, spatially located and represented by non-degenerate geometry.
- The audit is diagnostic and read-only: it does not modify source geometry, classify ambiguous layers by guesswork, create road collision, or claim tyre-contact integration. Generated road ribbons and collision registries remain separate systems.
- Runtime evidence is emitted in the existing `imported-map-geometry-ready` startup event as `sceneAudit`; browser repair packets can inspect the exact mesh hierarchy and bounds instead of relying only on layer counts.
- Automated tests cover per-layer spatial aggregation, missing/degenerate bounds, duplicate names and provenance preservation. Actual Waikiki 07 source geometry still requires a fresh browser repair packet before concluding whether roads are missing or merely mislabelled.

## Map selection and page lifecycle diagnostics

- The nine-map preference validator is synchronized with the active destination catalogue; Agumbe and Waikiki 07 must round-trip through player preferences.
- Map-card clicks are handled independently from race launch and explicitly prevent the browser's default button action.
- `src/pageLifecycleDiagnostics.js` records map-card input, handler completion/failure, pagehide, beforeunload, pageshow, visibility changes, runtime errors and unhandled promise rejections.
- Lifecycle events are kept in a bounded session-scoped ring buffer so evidence immediately before a document reload remains available in the next page instance.
- `window.__macroDriftRuntime.snapshot().pageLifecycle` exposes the persisted event trace alongside startup, vehicle and renderer diagnostics.
- This instrumentation diagnoses the reported full-page restart; it does not claim to prevent or resolve the underlying cause until the browser behaviour is reproduced and validated.

## Garage render forensics

- `src/garageRenderDiagnostics.js` records effective mesh visibility through ancestor chains, material visibility/opacity, mesh and triangle counts, world-space vehicle bounds, garage/menu state, and camera framing.
- The runtime repair packet exposes this snapshot so a garage issue can be separated into a hidden studio/rig, hidden ancestor, invisible material, missing geometry, or camera-framing problem.
- `src/garageVisibilityDiagnostics.js` records up to 32 actual DOM visibility transitions for the 3D studio and garage menu tab, including mutation-observer events. The packet includes current visibility plus transition history so a garage that opens and is subsequently hidden can be distinguished from a garage that never opened.
- These measurements are diagnostic evidence only; a visible mesh count does not guarantee a successful browser screenshot or prove all original PC vehicle assets render correctly.

## MSP road graph and autonomous QA coverage

- `src/mspRoadGraph.js` now uses an expanding spatial-cell index for exact nearest-node lookup; local queries inspect nearby buckets rather than scanning every road node.
- The isolated QA runtime builds the road graph lazily for each destination from the same generated road centreline segments used by the world layout.
- Each QA agent records its nearest graph node, distance and degree. Unique road-node IDs join the existing checkpointed spatial and terrain coverage sets, producing a per-map `roadGraphNodeCount` that survives checkpoint restoration. Each agent retains at most 32 distinct road-node IDs to bound checkpoint growth.
- Runtime snapshots expose topology diagnostics for every destination whose QA context has been initialized.
- This is graph-aware coverage measurement, not graph-based steering, navigation or traffic. Agent driving remains on the existing generated ribbon routes, and off-road probes remain active.

## Garage entry-point render synchronization — Build 255

- The Mods tab is a separate early-return path in `showMenuTab('mods')`; it reveals `#garageStudio` directly instead of following the regular menu-tab transition.
- Build 255 explicitly calls `syncGarageDisplay()` after revealing the studio on that path, matching the dedicated `openGarageStudio()` handler. This sets the display rig visible when either garage entry route is active and keeps it hidden when leaving the studio.
- Regression coverage asserts the Mods path reveals the studio before synchronizing the rig. Browser screenshot confirmation is still required; the fix addresses the missing visibility transition found in the repair packet.

## Original GLB scene extraction and mobile delivery

- `GLTFLoader.parseAsync()` returns a GLTF container; the vehicle pipeline must pass its traversable default `gltf.scene` to geometry inspection, cloning, fitting and wheel recovery.
- Build 251 normalizes the parser result at the fetch/cache boundary, rejecting malformed containers with the requested asset URL instead of silently treating a valid GLB as an unavailable vehicle.
- The mobile LOD path remains a separate static preview; original PC GLBs stay checksum-pinned and untouched.
- Runtime validation is still required on the published build for all four selectable cars. Automated scene-container tests do not replace live browser asset-delivery checks.

## Distant mountain profile safety

- `getDistantMountainHeightRange` maps each destination's relief value to a supported minimum/maximum height range before the distant mountain generator is called.
- Low-relief destinations (relief below 28) use a 40-unit minimum, matching the generator's validation floor; the former 35-unit caller value caused the reported startup exception.
- Regression tests cover low-relief imported destinations, threshold boundaries, built-in relief profiles and invalid/non-finite relief fallback.

## JDM wheel-articulation forensic gate — Build 259

- The pinned original JDM PC GLB is 746,862 triangles across 782 disconnected indexed-geometry components; its source SHA-256 is recorded in `docs/REFERENCE_GLB_WHEEL_CALIBRATION.md`.
- The original-asset CI recovery test reports four wheel regions with geometry isolation passing, and verifies each recovered wheel rotates around its own pivot without moving the chassis mesh. Multi-island recovery is additionally tested with synthetic wheel subassemblies and adjacent fender fragments; the latter must remain on the chassis. This is still not visual proof for every original-asset triangle.
- Build 259 extends the offline geometry report with each selected wheel seed component's root ID, triangle count, measured extent, and the number of competing components near its calibrated anchor. The report also retains the filtered candidate list and nearest-anchor distances.
- Initial Build 259 JDM measurements show 14–18 nearby candidate islands per wheel, while selected seed extents are substantially smaller than a full tyre/rim envelope. The one-seed-per-wheel assumption is therefore under review; a passing pivot test alone cannot certify the selected component is the complete wheel assembly.
- Build 259's original-asset report shows 8–13 JDM components within 60 mm of each calibrated wheel centre, indicating the single-seed recovery was discarding nearby wheel subassemblies. Live recovery now groups candidate components only within a strict 60 mm centre gate, then clips every triangle to the fixed calibrated tyre cylinder; ambiguous or farther islands remain on the chassis.
- These measurements expose a false-positive seed (for example, a compact body/fender island) before changing wheel segmentation. Keep the source GLB immutable; do not widen wheel envelopes or attach nearby components without evidence.
- Browser visual review remains a separate gate. On touch devices the runtime intentionally selects the static mobile LOD; PC articulation is exercised only on the original desktop GLB path.


## Imported map semantic layer diagnostics — Build 261

- Imported GLB mesh classification no longer depends on exact leaf-node names. It evaluates mesh names, ancestor group names, GLTF extras/userData labels, and material names for explicit road, trail, and terrain semantics.
- Ambiguous labels remain in the unclassified/other bucket rather than being guessed into a driveable layer. Geometry evidence is reported separately as per-layer mesh, triangle, and vertex totals.
- Startup diagnostics retain the legacy rendered/terrain/roads/trails/other/triangle counters and add classified/unclassified totals plus per-layer geometry summaries.
- This is a discovery and diagnostics improvement only. It does not register imported road meshes as tyre-contact surfaces or collision geometry, and does not claim road traversal until physics integration and vehicle QA verify it.
- Regression tests cover canonical and alias labels, inherited group labels, GLTF extras, material labels, ambiguous metadata, and geometry totals.

## Product north star

- **Latest architecture direction:** MSP (MACRO DRIFT Map System Project), the integrated architecture for building, streaming, simulating and validating nine active imported destinations.
- **MSP spatial foundation:** metre-based world coordinates, deterministic signed chunk identities and layer seeds; chunk-size candidates remain experimental until benchmarked.
- **Game:** premium, full-scale open-world driving and drifting experience.
- **Primary target:** high-end PC visual fidelity and performance. Mobile support is compatibility/secondary, not the quality target.
- **Active technology:** Three.js / WebGL browser build.
- **Long-term technology direction:** Unreal Engine migration when a Windows development environment is available; do not interrupt current Three.js delivery to pretend this migration has happened.
- **Player promise:** drive anywhere, not just on a small circuit; discover connected roads, varied terrain, settlements, mountains, water, weather and off-road routes.
- **Vehicle promise:** four original supplied GLB cars, embedded textures preserved, credible wheel/suspension/tyre/powertrain behaviour and satisfying drift control.
- **Quality rule:** build complete coherent milestones, integrate across systems, regression-test, inspect runtime and benchmark. Do not count isolated code additions as finished game content.

## Whole-game mind map

```mermaid
mindmap
  root((MACRO DRIFT))
    Product direction
      PC-first premium open world
      Free drive and drifting
      Full-scale destinations
      Original four-car garage
      Future Unreal migration
    Runtime
      Three.js renderer
      Main game orchestrator
      Game loop and lifecycle
      Input and player state
      Cameras and HUD
      Garage and persistence
    World
      9 active imported destination identities
      10 km by 10 km terrain envelope
      500 m terrain planning tiles
      Player-centred four-level terrain chunk LOD
      Hysteresis-stabilized LOD transitions
      Near-player prioritized terrain rebuild queue
      Reusable typed-array neighbour-relaxation workspace
      Change-seeded LOD continuity propagation
      Maximum two chunk geometry rebuilds per physics tick
      500 m spatial vegetation batches
      Distance and hysteresis visibility budgets
      Round-robin visibility scheduler: max 128 batches per physics tick
      Far-field vegetation density LOD proxies
      500 m cell-based building detail and silhouette LOD
      Deterministic representative instance sampling
      Connected regional road graph
        Inner distributor loop
        Eight radial arterials
        Outer regional loop
        Eight local access loops
        Feeder roads to destination streets
      Road network and shoulders
      Grade-limited procedural road-to-terrain tie-ins
        Flat road-clearance datum
        Configurable maximum roadside rise
        Quintic C2 fade continuity
      Bridges and roadside infrastructure
      Districts and architecture
      Mountains cliffs and geology
      Forests grass and wildflowers
      Streams pools waterfalls
      Discoveries and wildlife
      Weather day night and fog
      Coherent wind gust fronts and directional shear
      Rain and mist driven foliage turbulence
      Wind-coupled stream pool and waterfall surface glints
    Vehicle simulation
      Powertrain and torque distribution
      Transmission and clutch
      Tyres grip combined slip and wear
      Brakes ABS and thermal fade
      Suspension alignment and damping
      Aero and steering
      Drift recovery and stunt scoring
      GLB loading grounding and wheel diagnostics
    Visual presentation
      PC cinematic lighting
      Cascaded shadows
      Reflections and HDR post-processing
      PBR road and terrain materials
      Foliage translucency and wind
      Water rain spray and wetness
      Drift smoke heat haze and skid marks
    Validation and delivery
      Node regression suite
      Vehicle asset validation
      Wheel geometry diagnostics
      GitHub Actions
      GitHub Pages
      Browser runtime and PC benchmarks
```

## Imported Big Sur, Agumbe and Waikiki terrain integration

- The active map picker now exposes nine imported destinations: Big Sur, Agumbe and seven separately uploaded Waikiki-named models. The player-preference persistence allowlist must stay synchronized with these nine active IDs; `src/playerPreferences.js` validates persisted map IDs and falls back to Big Sur for any ID outside that set. Regression coverage in `tests/playerPreferences.test.mjs` checks all nine destinations round-trip through storage, including Agumbe and Waikiki 07. The previous eleven cards are no longer selectable; their legacy definitions remain internal for compatibility with existing map-generation modules.
- Each 3MF's named `Land` mesh was sampled into a compact elevation grid and committed as compressed source data under `src/importedHeightfields/`. Agumbe and Waikiki 07 use square 24 × 24 grids to match their 160 × 160 mm source footprints.
- Big Sur and Waikiki 01 use 64 × 64 elevation grids. Waikiki 02–06 use 24 × 24 grids at this initial integration stage; the coarse grids preserve broad relief while the existing procedural terrain system supplies higher-frequency detail. Higher-resolution sampling remains a quality task.
- Source model footprints are approximately 160 × 106.6 mm. The runtime maps the 160 mm dimension to 1,000 m and converts vertical millimetres at 6.25 m per mm.
- Imported relief is blended with the existing terrain apron. A road-distance fade protects the generated driving corridors from the imported terrain heightfield; the resulting sampler is shared by terrain LOD, road-grade/corridor audits and terrain-contact consumers.
- Each imported destination reuses a distinct proven regional-road, biome and landmark template, while keeping its own map identity, route, palette and elevation grid. Road/settlement generation uses the template's stable seed so the new identities retain the already-tested connected-settlement placement constraints.
- The game consumes the terrain elevation layer and has a lifecycle-safe GLTFLoader path for nine native map assets. The nine centred, Y-up GLB render meshes are committed in `MACRO_DRIFT_9_imported_3D_maps_25MB.zip` (19.72 MB). The archive uses ZIP-LZMA compression (method 14), so the Pages workflow extracts it with Python's standard-library `zipfile` rather than Ubuntu Info-ZIP; it verifies archive integrity, expected member paths, safe extraction paths, and then runs `scripts/verifyImportedMapAssets.mjs` to check GLB headers, lengths, manifest hashes and triangle counts. This makes the nine GLBs available to the deployed runtime after a successful Pages run. On each selected destination, the runtime loads its matching GLB into the active Three.js scene and now makes every source mesh renderable, including `Base`, `Roads` and `Paths & Trails`; startup diagnostics record rendered mesh counts by layer and total source triangles. This restores source geometry visibility but does not yet prove that the source `Base` is not occluded by procedural terrain, nor that source roads/trails align with the live MSP road graph or participate in tyre contact and collision. Procedural roads remain the current physics authority pending map-by-map coordinate, elevation and wheel-contact validation. Do not describe native road/collision integration or exact visual restoration as complete.

## Runtime architecture and data flow

```mermaid
flowchart TD
  HTML[index.html and CSS] --> MAIN[src/main.js]
  MAIN --> MAPS[src/maps.js: map definitions and road layouts]
  MAIN --> WORLD[buildWorld: selected-map lifecycle]
  WORLD --> TERRAIN[Terrain plan, height and surface samplers]
  TERRAIN --> HEIGHT[Shared rendered terrain height sampler]
  TERRAINLOD --> STREAM[Near-player prioritized terrain rebuild queue: max two chunk builds per physics tick]
  NATURE --> VEGETATIONLOD[Far-field density proxies: deterministic representative instance subsets]
  WORLD --> ARCHLOD[500 m building cells: detailed architecture to far silhouette proxies]
  ARCHLOD --> SCENE[Render-only LOD; full collision geometry retained]
  VEGETATIONLOD --> SCENE
  STREAM --> SCENE
  TERRAIN --> TERRAINLOD[100 regional terrain chunks: four LOD levels with transition hysteresis]
  NATURE --> SCENERYLOD[500 m spatial batches and distance-aware visibility budgets]
  TERRAINLOD --> SCENE
  SCENERYLOD --> SCENE
  WORLD --> ROADS[Roads, bridges, shoulders, structures and colliders]
  WORLD --> NATURE[Mountains, geology, vegetation, water and wildlife]
  WORLD --> WEATHER[Weather, day/night, wind, fog and wetness]
  WORLD --> SCENE[Three.js scene and render resources]
  MAIN --> ENGINE[src/engine.js: production vehicle physics]
  ENGINE --> TYRES[Tyre forces, grip, slip, pressure, wear and heat]
  ENGINE --> POWER[Engine, torque, differential and transmission]
  ENGINE --> BRAKES[Brake distribution, ABS and thermal state]
  ENGINE --> SUSP[Suspension, wheel loads, aero and steering]
  MAIN --> PLAYER[Input, camera, HUD and garage state]
  PLAYER --> ENGINE
  SCENE --> RENDER[PC graphics profile, shadows, reflections and post FX]
  ENGINE --> RENDER
  MAPS --> COVERAGE[15x14 unique-sector off-road sweep route planner]
  LEDGER --> COMPLETION[Separate sampled coverage and validation gate status]
  HEIGHT --> PLAYER[Player rendered ground elevation]
  TESTS[190 Node test files] --> CI[GitHub Actions]
  CI --> MERGE[Validated merge to main]
  MERGE --> PAGES[GitHub Pages deployment]
```

## Repository size and code families

Repository inventory at the time this map was authored: **217 JavaScript source modules** and **220 Node regression test files**. The generator maintains exact counts and a full file-level inventory.

| System family | Main entry points / representative modules | Responsibility |
|---|---|---|
| Game orchestration | `src/main.js` | Scene construction, selected-map lifecycle, input/state wiring, simulation tick, rendering, UI and integration. |
| Map definitions | `src/maps.js` | Seven active imported destination identities, route data, free-drive road spines, map/world scale. |
| World geometry | `src/mapTerrainSystem.js`, `src/mapDistrictSystem.js`, `src/mapStructureSystem.js`, `src/mapLandmarkSystem.js` | Terrain boundaries, districts, destination structures and landmarks. |
| Open-world terrain | `src/openWorldTerrain.js`, `src/openWorldTerrainBlend.js`, `src/openWorldTerrainRelief.js`, `src/terrainContact.js`, `src/openWorldTerrainLod.js`, `src/openWorldMountainBelt.js`, `src/terrainSlopeForces.js` | Shared 10 km terrain and 384 × 64 mountain heightfields, road-safe mountain blending, player contact sampling and grounded downhill gravity. |
| Roads and infrastructure | `src/openWorldRoad*.js`, `src/openWorldRetainingWalls.js`, `src/roadsideInfrastructure.js`, `src/roadsideLighting.js` | Road geometry, shoulders, barriers, markings, cuttings, drainage, reflectors, lamps and bridges. |
| World collisions | `src/openWorld*Collision.js` | Static collision proxies for scenery, cliffs, buildings, roadside assets and other world structures. |
| Architecture HLOD | `src/openWorldArchitecture.js`, `src/openWorldArchitectureLod.js`, `src/openWorldVegetationVisibility.js` | Full-detail building groups and one-box far silhouettes are partitioned into 500 m cells; visibility switches with hysteresis while collision plans retain full building dimensions. |
| Mountains and ecology | `src/openWorldMountain*.js`, `src/openWorldGeology.js`, `src/openWorldTreeSpecies.js`, `src/openWorldGrass.js`, `src/openWorldShrubs.js`, `src/openWorldWildflowers.js`, `src/openWorldInstanceBatches.js`, `src/openWorldVegetationVisibility.js` | Mountain belts, cliffs, strata, meadows, streams, forest, spatial instance batches and distance/hysteresis visibility. |
| Water and weather | `src/openWorldWeather.js`, `src/openWorldMist.js`, `src/openWorldStreamFlow.js`, `src/openWorldWaterfallFlow.js`, `src/openWorldTireSpray.js` | Weather states, wind, rain, fog, water motion, spray and wet-road response. |
| Discovery and world life | `src/openWorldDiscoveries.js`, `src/openWorldDiscovery*.js`, `src/openWorldScenicStops.js` | Discoverable sites, landscape transitions, wildlife, scenic stops and journal data. |
| Vehicle core | `src/engine.js`, `src/vehicle3dPhysics.js`, `src/macroDriftDrivingSystem.js`, `src/terrainSlopeForces.js` | Vehicle state, physical simulation, terrain-grade gravity and driving integration. |
| Tyres and suspension | `src/tire*.js`, `src/tyre*.js`, `src/wheelContactPhysics.js`, `src/suspension*.js`, `src/antiRollBar.js` | Tyre forces, contact patch, pressure, wear, heat, wheel loads, alignment and suspension response. |
| Powertrain and brakes | `src/v8Powertrain.js`, `src/transmission*.js`, `src/driveTorqueDistribution.js`, `src/brake*.js`, `src/absController.js` | Engine, gearing, torque delivery, differential behaviour, braking and thermal protection. |
| Vehicle assets | `src/referenceVehicleModels.js`, `src/vehicleWheelSegmentation.js`, `src/vehicleGrounding.js`, `src/vehiclePBR*.js`, `scripts/*Vehicle*.mjs` | Original GLB loading, wheel diagnostics, fit/grounding, PBR finish and mobile LOD pipeline. |
| PC visual quality | `src/pc*.js`, `src/postProcessing.js` | PC graphics profiles, adaptive resolution, GPU timing, cascaded shadows, reflections, fog, heat haze and volumetric smoke. |
| Player/gameplay | `src/inputControls.js`, `src/viewCameras.js`, `src/rivalAI.js`, `src/raceProgression.js`, `src/route*.js`, `src/stunt*.js` | Driving input, camera modes, rival drivers, race flow, routes, recovery and stunts. |
| QA and diagnostics | `src/collisionSpatialGrid.js`, `src/sessionDiagnostics.js`, `src/startupDiagnostics.js`, `src/simBot.js` | Offline regression tests and opt-in diagnostic tooling; no autonomous test-car fleet is created, scheduled, rendered or persisted during normal gameplay. |
| Build and validation | `scripts/*.mjs`, `tests/*.test.mjs`, `.github/workflows/*.yml` | Asset intake, code checks, regression tests, vehicle diagnostics and deployment. |

## Build294 — production test-car fleet removal

- Removed the production autonomous QA fleet integration completely: no 200-agent-per-destination logical cars, background vehicle engines, idle scheduling, map collision/terrain bindings, browser global, or fleet snapshot in the playable runtime.
- Deleted the now-retired fleet scheduler, runtime adapter, route planner, terrain survey planner, checkpoint store and their dedicated unit tests. Offline regression tests and explicit diagnostics remain the validation path.
- Game startup clears the former fleet checkpoint and backup keys from local storage so stale test-car state cannot be resumed.
- This does not remove player vehicles or alter the separate ambient road-traffic gameplay system.

## Destination roster

- Alpine Valley — `desk`
- Coastal Expressway — `pencil`
- Canyon Switchbacks — `domino`
- Midnight Forest — `watch`
- Lakeside Highlands — `painter`
- Sunset Coast — `vinyl`
- Redwood Pass — `carpenter`
- Old Town District — `scholar`
- Industrial Port — `mechanic`
- Golden Plains — `breakfast`
- Mountain Frontier — `attic`

## QA execution policy

- Normal gameplay does not create or run autonomous test cars. The former production 200-agent-per-destination QA fleet, its background physics engines, idle scheduler, map bindings and checkpoint persistence have been removed.
- Startup clears the retired `macro-drift.qa-fleet-checkpoint.v1` and backup keys from browser storage so stale fleet state is not retained or resumed.
- QA now relies on the offline Node regression suite and explicit diagnostic tooling; neither creates a persistent background fleet in the playable world. Ambient road traffic is a separate gameplay feature and is not part of the retired test-car fleet.
- Runtime budget is reserved for player physics, world streaming, rendering and environmental systems. Performance claims still require browser profiling on representative target PC hardware.

## Outer settlement discovery sites

- Every outer settlement now receives one deterministic roadside scenic stop, landmark structure and discovery entry on its own local street network.
- The original three destination-specific scenic discoveries and eight settlement-specific entries remain; eight remote-trail lookouts expand the journal to nineteen discoveries per destination.
- Settlement stops are selected only from their tagged local loop/feeder roads, preserve at least 145 m spacing from other discovery sites and avoid district centres.
- The existing discovery landmark, landscape transition, ecology and wildlife planners consume the expanded nineteen-stop plan. Scenic-stop guardrail/sign and landmark-plinth collision proxies cover all nineteen sites and enter the static spatial broadphase.
- All eleven destinations are tested for eight outer stops, eight remote lookouts, nineteen stable discovery identities and nineteen matching landmark sites.

## Remote trail lookout discoveries

- `src/openWorldRemoteTrailDiscoveryStops.js` places one deterministic roadside pull-off beside each of the eight remote access trails. Candidate search samples the full usable ribbon, both sides and several offsets, then checks district and reserved-stop clearance.
- The discovery journal preserves the original three inner and eight settlement entries, then appends eight named remote lookouts for nineteen stable destination-specific discovery IDs.
- All nineteen stops feed the existing landmark, landscape, ecology and wildlife planners. Scenic-stop guardrail/sign and landmark-plinth collision budgets cover all nineteen sites.
- Regression coverage includes deterministic placement, all-eleven-map spacing, stable discovery IDs/titles, physical landmark generation and collision footprints.

## Outer settlement local access roads

- Every outer settlement is connected to its corresponding outer regional-loop junction by a feeder road and a compact four-edge local street loop.
- Each settlement receives one 190 m × 140 m loop with 9.2 m road width, plus a direct feeder to the outward loop edge. Across eight settlements this adds 16 road ribbons and 40 road segments per destination.
- These roads join the authoritative destination road list, so road rendering, terrain road-envelope flattening, road-grade/corridor audits, vegetation clearance, markings, roadside systems and ambient traffic all consume the same geometry.
- The loop and feeder plans are deterministic and tested across all eleven maps. This creates actual connected settlement access; bespoke town landmarks and service interiors remain the next content pass.

## Spatially indexed world collisions

- Static terrain, vegetation, buildings, roadside structures, barriers and bridge supports are inserted into a 64 m uniform-grid broadphase once per destination rebuild.
- Each physics step queries only the player's nearby grid cells instead of scanning every static obstacle in the entire 10 km world. Colliders spanning unusually many cells use a bounded global fallback so they are never dropped.
- Query epochs deduplicate colliders that overlap multiple queried cells. The grid stores references to the original collision records; it does not duplicate geometry or alter contact resolution.
- Moving ambient traffic remains in a separate small dynamic layer updated with the sampled vehicle poses. Race-track collisions retain their original array path.
- The broadphase is covered by unit and runtime-wiring tests. Actual CPU savings and target-PC frame-time impact still require profiling.

## Ambient road traffic

- Each destination derives deterministic traffic paths from its authored regional road ribbons, with at most eight instanced vehicles on PC and four on mobile. Lane offsets, spacing, route direction and curvature-aware speed limits are deterministic.
- Body, cabin, wheels, headlights and taillights use five instanced render batches; traffic is not given independent rigid-body physics.
- Weather and night conditions modulate headlight response; endpoint braking, player-closing courtesy braking and turn indicators animate the rear lamps.
- Current traffic samples generate bounded oriented collision proxies that are included in the player vehicle collision set. This is gameplay traffic, not test-car simulation.
- Traffic logic and collision geometry have Node regression coverage; visible scale, collision feel and CPU/GPU cost still require browser inspection and representative target-PC profiling.

## Mountain road corridor continuity

- The 384 × 64 mountain belt keeps its own spatial road-envelope index for road flattening and terrain blending.
- One shared 128 m road-envelope index is built per destination and reused by mountain ecology, meadow and stream planners; all receive the same active `trackData.roads` descriptors.
- Forest and scrub placement stays at least 16 m from road envelopes, meadow grass/flowers at least 6 m, and stream-water mesh segments are omitted within 12 m of a mapped road crossing.
- Stream centreline paths and downhill-flow audits remain unchanged; only intersecting water triangles are removed, leaving a controlled road-crossing gap for drainage/culvert treatment.
- Road descriptors, shared-index wiring, vegetation clearance and stream-gap geometry have deterministic Node tests. Visual fit of every culvert and target-PC build-time savings still require inspection/profiling.

## Expanded roadside collision coverage

- Night road marker posts use bounded circle proxies derived from the exact marker plan, capped at 520 per destination.
- Mountain-stream stones use scale-derived circle proxies, capped at 256 per destination, and are generated from the same stream-detail plan as visible rocks. Stream-water edges now use bounded capsules derived from the exact inner bank vertices; per-path bank ranges prevent disconnected streams from being joined by false collision segments, and endpoint caps close each stream mouth. The set resets per map and enters the open-world static spatial grid.
- Both collider sets reset on map rebuild and enter only the open-world player collision set. Tests cover geometry alignment, malformed records, caps, reset and runtime wiring.
- Building foundations, barriers, bridge supports, retaining walls, road-cut banks, drainage headwalls, road reflectors, lamps, scenic-stop rails and discovery plinths are covered by plan-derived collision proxies. Full-scale road delineators now share the exact immutable plan used for their visible base/post/reflector meshes; open-world mode converts each post into a bounded 0.24 m collision circle (up to 160 per destination), resets the set on map rebuild and inserts it into the static spatial grid. Classic race retains its existing track collision path. Full terrain, water-boundary and all-prop collision continuity remain audit items.


## Current scale and world-density audit

- Open-world terrain is planned over a **10 km × 10 km** envelope in **500 m** planning tiles (20 × 20 tiles).
- Terrain rendering uses 100 player-centred 1 km chunks with four power-of-two detail levels (32/16/8/4 subdivisions) and 32 m edge skirts. LOD transitions use configurable 150 m hysteresis; all levels sample the same authoritative height field. Runtime changes are prioritized by player distance and capped at two chunk geometry rebuilds per physics tick; pending changes converge over subsequent ticks.
- Vegetation and ecology are spatially instanced into 500 m batches (distant ridgelines use 1 km batches) with family-specific distance visibility budgets and hysteresis. This is a rendering policy, not a change to physical collision or terrain sampling.
- Destination buildings are partitioned into 500 m cells. Within 1.8 km, full facade detail is shown; beyond the 2.1 km exit hysteresis, a single simplified silhouette box per building replaces the detail group, and cells outside the 5.7/6.3 km visibility hysteresis are hidden. Full building collider plans are built before visual partitioning and remain unchanged.
- Every open-world destination receives a deterministic connected regional road hierarchy: an inner distributor loop, eight radial arterials, an outer regional loop, eight local access loops and feeder links into authored destination streets. The outer loop reaches approximately 4.32 km from the centre (8.64 km across), with about 18–22 km of connected roads depending on the map seed. The road topology QA uses endpoint clustering plus a 128 m spatial-hash broad phase for interior X/T intersections, with a long-segment fallback; this avoids a full all-pairs scan for normal short sampled road ribbons. All eleven generated maps are covered by an integration regression for malformed segments, connected components and inner POI count.
- Roads retain a common level datum. The mountain heightfield is flattened across road envelopes so the mountain mesh cannot bury roads; off-road player physics now receives downhill gravity from the same sampled mountain surface.
- The 10 km × 10 km terrain envelope includes a 1.35–3.65 km annular mountain belt, denser region-scale ecology and eight additional road-clear outer settlement pockets per destination. These outer districts feed the existing architecture, vegetation, grass, geology and discovery-planning systems; detailed local landmarks, water boundaries and all-area collision coverage still need further completion.
- The fleet runtime allocates logical agents up front but creates physics engines lazily as agents are stepped. Six deterministic handling profiles exercise authored route segments, periodic nearby off-road probes, drift, braking and slalom behaviour. Coverage and collision telemetry currently use route-corridor samples and `buildTrackGeometry(map)` bounds; they do not yet exercise the complete generated 10 km × 10 km open-world road, terrain, settlement and scenery collision field. Expanding to true world-wide exploration is a remaining QA milestone; target-PC impact still requires measurement.
- Destination buildings now use four oriented foundation-edge collision segments per valid structure. Road safety barriers use oriented capsules and bridge portals use two support-pier circles per structure. All are derived from the same plans as visible geometry, bounded, reset on map rebuild and merged only into open-world vehicle physics.
- Next world milestone: populate the eight outer settlement pockets with distinctive local landmarks and local road branches, expand traversable off-road geography, and close the remaining water-boundary/collision continuity gaps.

## Outer-ring settlement generation

- `src/openWorldOuterSettlements.js` deterministically places one district near each of the eight regional-loop junctions, offset inward and laterally from the arterial/outer-loop intersection.
- Candidate sites are checked against all road envelopes, require at least 120 m road clearance and maintain at least 450 m separation. A deterministic seed phase gives each destination a distinct layout.
- Four inner points of interest plus eight outer settlement pockets create twelve district centres per destination. Existing architecture, vegetation, grass, geology and discovery planners consume the expanded list.
- The new pockets sit around the 3.6–4.3 km ring, outside the main mountain belt and within the 5 km world boundary. Visual density and performance still require browser inspection and target-PC profiling.


## Streaming design and research basis

- Terrain LOD geometry generation is staged: nearest pending chunks are rebuilt first, with a hard maximum of two rebuilt chunk geometries per physics tick. Player movement retargets pending work rather than building a stale queue.
- Terrain height sampling and collision data remain authoritative and independent of visual LOD. The queue only budgets render-geometry replacement.
- This adapts cell-streaming and HLOD principles documented by Epic for large worlds to the current Three.js architecture; it does not claim Unreal World Partition or Nanite functionality.
- Research references: [Epic World Partition](https://dev.epicgames.com/documentation/unreal-engine/world-partition-in-unreal-engine), [Epic HLOD](https://dev.epicgames.com/documentation/unreal-engine/world-partition-hierarchical-level-of-detail-in-unreal-engine), [Epic streaming and HLODs](https://dev.epicgames.com/documentation/en-us/fortnite/streaming-and-hlods-in-unreal-editor-for-fortnite).

## Far-field vegetation LOD design

- Spatially batched InstancedMeshes retain their full-density representation near the player and switch to a deterministic, evenly distributed subset at distance.
- The far-density ratio and detail transition range are destination-specific across all eleven maps: dense forest regions retain more distant instances and a longer PC detail range, while dense urban/industrial regions use leaner far representations. Mobile compatibility profiles use lower far density and shorter detail ranges.
- The proxy shares original geometry and material; only instance transforms and optional per-instance colors are copied. This reduces distant instance vertex work but adds a smaller instance buffer and does not reduce draw-call count.
- Detail transitions use a separate hysteresis band from the cell visibility/culling band. Both representations are hidden when the cell leaves its visibility budget.
- Sparse batches remain full-density rather than dropping below a minimum useful representation. Original full-density transforms remain available for close-range return.
- This is vegetation density LOD, not a merged-mesh HLOD. Visual transition quality and PC GPU benefit still require browser inspection and target-hardware profiling.
- Proxy creation follows the Three.js `InstancedMesh` contract: matrices/colors are written through the instancing API and the proxy bounding sphere is recomputed for correct frustum culling. See [InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html) and [How to update things](https://threejs.org/manual/pages/how-to-update-things.html).

## Road-to-terrain continuity audit

- `src/openWorldRoadGradeAudit.js` samples road centrelines and both wheel paths against the shared terrain height sampler used by player wheel contacts.
- Reports longitudinal grade, crossfall, terrain offset, sample count and per-road threshold violations. The report remains available to explicit diagnostics for inspection.
- This is diagnostic only: it does not move roads or change vehicle physics/collision geometry. Road grading and bridge elevation adaptation remain separate future work.

## Cell-based architecture HLOD design

- `src/openWorldArchitectureLod.js` deterministically partitions the existing building plan into 500 m cells, including negative-coordinate and exact-boundary locations.
- Each cell has a full-detail architecture group and a far proxy group. Far proxies use the existing shared static-box batcher and one simplified silhouette per building; they do not create a separate high-poly asset or duplicate collision geometry.
- The existing visibility scheduler applies independent detail and outer-cell hysteresis. Visual transitions, skyline fidelity, window-light behaviour, and memory/CPU/GPU impact still need browser inspection and target-PC profiling.
- Building collision generation remains based on the complete original architecture plan before any render-only LOD grouping.

## Frame-budgeted scenery visibility scheduling

- `updateOpenWorldVisibilityBatchesBudgeted` processes at most 128 visibility batches per physics tick using a persistent round-robin cursor.
- Cell-distance and detail-distance hysteresis remain intact, including far-density proxy swaps. Mesh visibility is only written when the state changes.
- A complete sweep takes `ceil(batchCount / 128)` physics ticks. This is a hard work bound per tick, not a measured CPU-performance claim.
- The cursor resets on world rebuild so batches from a previous destination cannot leak into the new schedule.
- The original non-budgeted helper remains available for deterministic tests and small callers; production uses the bounded scheduler.

## Biome-specific vegetation streaming profiles

- `src/openWorldVegetationLodProfile.js` defines independent PC and mobile density/detail-distance budgets for all eleven destination IDs.
- `src/main.js` selects the profile from the active destination when creating each spatial vegetation batch. Existing per-category cell visibility distances remain authoritative; the profile scales the inner full-detail transition and far-density ratio.
- The profiles are policy defaults, not measured hardware-optimal values. Browser visual inspection and target-PC profiling are still required to tune them.

## Test and evidence map

The suite currently contains 210 `.test.mjs` files. Important test families include:

| Test family | Representative files | What it checks |
|---|---|---|
| Vehicle dynamics | `engine.test.mjs`, `vehicle3dPhysics.test.mjs`, `handlingRegressionMatrix.test.mjs`, `repeatedDriftCycles.test.mjs` | Deterministic engine behaviour, vehicle physics and handling regressions. |
| Tyres, brakes and suspension | `tireContactPatch.test.mjs`, `combinedSlip.test.mjs`, `brakeThermals.test.mjs`, `suspensionGeometry.test.mjs` | Component-level dynamics and thermal/geometry contracts. |
| Open-world maps | `openWorldTerrain.test.mjs`, `openWorldLandscape.test.mjs`, `openWorldRoadInfrastructure.test.mjs`, `openWorldArchitecture.test.mjs` | Deterministic plans, geometry contracts and world-system integration. |
| World collisions | `openWorldSceneryCollisionIntegration.test.mjs`, `openWorldMountainCliffCollision.test.mjs`, `openWorldRoadsideCollision.test.mjs` | Collision proxy generation and source integration. |
| Open-world structure collision | `openWorldArchitectureCollision.test.mjs`, `openWorldBarrierCollision.test.mjs`, `openWorldBridgeCollision.test.mjs`, `openWorldSceneryCollisionIntegration.test.mjs` | Oriented building foundation edges, roadside barrier capsules and bridge-pier circles derived from the same plans as visible structures; open-world physics only. |
| Terrain contact and LOD | `openWorldLandscapeApron.test.mjs`, `openWorldTerrainLod.test.mjs`, `wheelContactPhysics.test.mjs`, `openWorldTerrainPhysicsIntegration.test.mjs` | Shared triangle-consistent rendered height sampling, chunk coverage, LOD transitions/hysteresis, terrain-relative wheel compression, slope normals and player sampler wiring. |
| QA diagnostics | `src/simBot.js`, `src/worldDriveQa.js` | Explicit diagnostic checks and offline single-vehicle driving scenarios. |
| PC visuals | `pcCinematicLighting.test.mjs`, `pcCascadedShadows.test.mjs`, `pcVehicleReflections.test.mjs`, `postProcessing` tests | Rendering configuration and lifecycle contracts. |
| Vehicle asset pipeline | `referenceVehicleModels.test.mjs`, `vehicleWheelSegmentation.test.mjs`, `vehicleAssetDiagnostics.test.mjs` | Asset references, wheel isolation and diagnostics. |
| Input and cameras | `photoModeControls.test.mjs`, `viewCameras.test.mjs`, `joystick-touch.test.mjs` | Input and camera interaction contracts. |

**Important distinction:** Node tests do not render the game, compile all WebGL shader variants, verify actual in-browser collision feel, prove visual quality or benchmark target-PC GPUs. Those require browser runtime inspection and hardware profiling.

## CI and release workflows

- `.github/workflows/validate.yml` — JavaScript syntax and complete Node regression suite for build-branch pushes (the commit check is attached to its open PR).
- `.github/workflows/vehicle-geometry-diagnostics.yml` — downloads pinned original GLBs, validates package and publishes wheel-geometry diagnostics.
- `.github/workflows/mobile-assets.yml` — generates and verifies mobile GLB LODs; secondary compatibility pipeline.
- `.github/workflows/static.yml` — main-branch GitHub Pages deployment; includes validation and original-vehicle asset installation.
- `.github/workflows/pages.yml` — legacy manual-only deployment workflow.
- `.github/workflows/jekyll-gh-pages.yml` — legacy workflow; inspect before changing deployment ownership.

**Release gate:** do not share a preview until the GitHub Pages deployment for the exact merged commit is completed successfully.

## Known gaps and next milestones

1. **World geography and density:** populate the eight generated outer settlements with distinctive landmarks, secondary access roads and discoverable destinations; extend traversable off-road geography across the 10 km × 10 km envelope.
2. **Terrain traversability:** the player now samples the 10 km apron plus a road-flattened 384 × 64 mountain belt, with grounded downhill gravity. Continue validating mountain wheel contact, water boundaries, cliff/roadside collision continuity and off-road routes across the full envelope.
3. **Vehicle runtime:** inspect all four original GLBs in the actual browser; validate scale, ground contact, wheel pivots/axes, suspension travel and articulation before enabling wheel animation.
4. **Driving quality:** test braking, acceleration, drift initiation/release, surface changes, jumps, collisions, recovery and long sessions with repeatable telemetry.
5. **Visual world finish:** create distinctive art direction per destination, high-density but coherent vegetation/architecture, cinematic lighting, PBR surfaces, water, weather and atmosphere.
6. **PC performance:** profile CPU/GPU frame time, memory, draw calls, shadow/reflection costs, LOD and culling on representative PC hardware. Do not infer performance from source tests.
7. **World streaming integration:** coordinate terrain, vegetation, architecture, distant mountains and water representations under one explicit camera-distance/visibility and memory policy. Preserve collision and authoritative height sampling independently from render LOD.
8. **Release confidence:** complete CI, browser playtest, map-switch/restart/pause regressions, asset validation and exact-commit deployment.

## Refresh the complete file-level map

From the repository root:

```sh
node scripts/generateProjectSystemMap.mjs
```

The generator scans all `src/`, `tests/`, `scripts/`, `docs/` and workflow files, follows local JavaScript imports from the main runtime entrypoints, and links tests to modules they directly import. It emits the complete module and test inventories so this map can be kept current as the project grows.


## Complete source module inventory

- `src/absController.js`
- `src/aerodynamicDownforce.js`
- `src/analytics.js`
- `src/antiRollBar.js`
- `src/apexModSystem.js`
- `src/brakeCooling.js`
- `src/brakeDistribution.js`
- `src/brakeThermals.js`
- `src/checkpointRecovery.js`
- `src/clutchThermals.js`
- `src/combinedSlip.js`
- `src/cornerKerbs.js`
- `src/destinationWindowGlow.js`
- `src/differentialLockMap.js`
- `src/driftRecovery.js`
- `src/driveTorqueDistribution.js`
- `src/engine.js`
- `src/engineCooling.js`
- `src/foliageTranslucency.js`
- `src/foliageWindUniforms.js`
- `src/frameTaskGuard.js`
- `src/gameSfx.js`
- `src/garagePersistence.js`
- `src/inputControls.js`
- `src/joystickControls.js`
- `src/lateralTireForces.js`
- `src/leafTranslucency.js`
- `src/macroDriftDrivingSystem.js`
- `src/main.js`
- `src/mapDistrictSystem.js`
- `src/mapLandmarkSystem.js`
- `src/mapStructureSystem.js`
- `src/mapTerrainSystem.js`
- `src/maps.js`
- `src/mobileAtmosphere.js`
- `src/mobileHeatHaze.js`
- `src/mobilePerformance.js`
- `src/mobileVehicleMaterials.js`
- `src/mobileVehicleReflections.js`
- `src/mobileVolumetricSmoke.js`
- `src/nightRoadMarkers.js`
- `src/openWorldArchitecture.js`
- `src/openWorldDirectionGantries.js`
- `src/openWorldDiscoveries.js`
- `src/openWorldDiscoveryEcology.js`
- `src/openWorldDiscoveryLandmarkCollision.js`
- `src/openWorldDiscoveryLandmarks.js`
- `src/openWorldDiscoveryLandscape.js`
- `src/openWorldDiscoveryWildlife.js`
- `src/openWorldDistantMountains.js`
- `src/openWorldDrainageHeadwallCollision.js`
- `src/openWorldDriftFx.js`
- `src/openWorldEmergencyShoulders.js`
- `src/openWorldFoliage.js`
- `src/openWorldGeology.js`
- `src/openWorldGrass.js`
- `src/openWorldGroundDetail.js`
- `src/openWorldGroundMoisture.js`
- `src/openWorldHeadlights.js`
- `src/openWorldLandscape.js`
- `src/openWorldLandscapeApron.js`
- `src/openWorldLighting.js`
- `src/openWorldLuminaires.js`
- `src/openWorldMist.js`
- `src/openWorldMountainBelt.js`
- `src/openWorldMountainCliffCollision.js`
- `src/openWorldMountainCliffTransitions.js`
- `src/openWorldMountainEcology.js`
- `src/openWorldMountainMeadows.js`
- `src/openWorldMountainRockStrata.js`
- `src/openWorldMountainStreamDetails.js`
- `src/openWorldMountainStreamPools.js`
- `src/openWorldMountainStreams.js`
- `src/openWorldMountainVegetation.js`
- `src/openWorldMountainWetRocks.js`
- `src/openWorldNightSky.js`
- `src/openWorldPoolRipples.js`
- `src/openWorldRetainingWallCollision.js`
- `src/openWorldRetainingWalls.js`
- `src/openWorldRoadCutBankCollision.js`
- `src/openWorldRoadCuttings.js`
- `src/openWorldRoadDrainage.js`
- `src/openWorldRoadEarthworks.js`
- `src/openWorldRoadInfrastructure.js`
- `src/openWorldRoadMarkingResponse.js`
- `src/openWorldRoadMarkings.js`
- `src/openWorldRoadReflectorCollision.js`
- `src/openWorldRoadReflectors.js`
- `src/openWorldRoadRipples.js`
- `src/openWorldRoadSafety.js`
- `src/openWorldRoadShoulders.js`
- `src/openWorldRoadWetness.js`
- `src/openWorldRoadsideCollision.js`
- `src/openWorldRoadsideLampCollision.js`
- `src/openWorldRunoffChannels.js`
- `src/openWorldSceneryCollision.js`
- `src/openWorldScenicStopCollision.js`
- `src/openWorldScenicStops.js`
- `src/openWorldShrubs.js`
- `src/openWorldStreamFlow.js`
- `src/openWorldStunts.js`
- `src/openWorldTerrain.js`
- `src/openWorldTerrainBlend.js`
- `src/openWorldTerrainRelief.js`
- `src/openWorldTireSpray.js`
- `src/openWorldTraffic.js`
- `src/openWorldTrafficCollision.js`
- `src/openWorldTrafficLighting.js`
- `src/openWorldTreeSpecies.js`
- `src/openWorldWaterfallFlow.js`
- `src/openWorldWaterfallSpray.js`
- `src/openWorldWeather.js`
- `src/openWorldWildflowers.js`
- `src/openWorldWindDynamics.js`
- `src/pbrSurfaceProfiles.js`
- `src/pcAdaptiveResolution.js`
- `src/pcAtmosphereFog.js`
- `src/pcAtmosphereGrade.js`
- `src/pcCascadedShadows.js`
- `src/pcCinematicLighting.js`
- `src/pcGpuFrameTimer.js`
- `src/pcGraphicsControl.js`
- `src/pcHeatHaze.js`
- `src/pcHeatHazeEffect.js`
- `src/pcMetallicFlakes.js`
- `src/pcParallaxOcclusion.js`
- `src/pcPostProcessingConfig.js`
- `src/pcShadowFit.js`
- `src/pcTextureFiltering.js`
- `src/pcTyreContactShadows.js`
- `src/pcVehicleReflections.js`
- `src/pcVolumetricSmoke.js`
- `src/playerPreferences.js`
- `src/postProcessing.js`
- `src/qaExpectations.js`
- `src/raceProgression.js`
- `src/referencePropSystem.js`
- `src/referenceVehicleModels.js`
- `src/rivalAI.js`
- `src/roadCutGeology.js`
- `src/roadDelineators.js`
- `src/roadParallaxOcclusion.js`
- `src/roadsideInfrastructure.js`
- `src/roadsideLighting.js`
- `src/routeGateSystem.js`
- `src/routeRecovery.js`
- `src/routeSurvey.js`
- `src/sessionDiagnostics.js`
- `src/simBot.js`
- `src/skidMarks.js`
- `src/softGroundRutVisuals.js`
- `src/softGroundRuts.js`
- `src/startupDiagnostics.js`
- `src/steeringDynamics.js`
- `src/stuntScoring.js`
- `src/stuntSystem.js`
- `src/suspensionAlignment.js`
- `src/suspensionDamping.js`
- `src/suspensionGeometry.js`
- `src/suspensionStops.js`
- `src/terrainContact.js`
- `src/tireContactPatch.js`
- `src/tireDynamics.js`
- `src/tirePressureSetup.js`
- `src/tirePressureThermal.js`
- `src/tireService.js`
- `src/tireThermalGrip.js`
- `src/tireTreadDynamics.js`
- `src/tireWear.js`
- `src/trackMarkings.js`
- `src/trackRibbon.js`
- `src/trackSurfaceSystem.js`
- `src/transmissionCooling.js`
- `src/transmissionProtection.js`
- `src/transmissionShiftStrategy.js`
- `src/transmissionShiftTorque.js`
- `src/v8EngineAudio.js`
- `src/v8Powertrain.js`
- `src/vehicle3dPhysics.js`
- `src/vehicleAssetDiagnostics.js`
- `src/vehicleFitDiagnostics.js`
- `src/vehicleGrounding.js`
- `src/vehiclePBRDetailMaps.js`
- `src/vehiclePBRFinishes.js`
- `src/vehiclePBRMaterialBinding.js`
- `src/vehiclePBRPackageValidation.js`
- `src/vehicleRuntimeQuality.js`
- `src/vehicleWheelSegmentation.js`
- `src/viewCameras.js`
- `src/volumetricDriftSmoke.js`
- `src/wheelContactPhysics.js`
- `src/worldDriveQa.js`

## Complete regression test inventory

- `tests/absController.test.mjs`
- `tests/adventureSandbox.test.mjs`
- `tests/aerodynamicDownforce.test.mjs`
- `tests/airborneVehicle.test.mjs`
- `tests/antiRollBar.test.mjs`
- `tests/apexModSystem.test.mjs`
- `tests/brakeCooling.test.mjs`
- `tests/brakeDistribution.test.mjs`
- `tests/brakeThermals.test.mjs`
- `tests/brakingStability.test.mjs`
- `tests/clutchThermals.test.mjs`
- `tests/combinedSlip.test.mjs`
- `tests/destinationWindowGlow.test.mjs`
- `tests/differentialLockMap.test.mjs`
- `tests/driftRecovery.test.mjs`
- `tests/driftReleaseControl.test.mjs`
- `tests/driveTorqueDistribution.test.mjs`
- `tests/engine.test.mjs`
- `tests/engineCooling.test.mjs`
- `tests/foliageTranslucency.test.mjs`
- `tests/foliageWindUniforms.test.mjs`
- `tests/frameTaskGuard.test.mjs`
- `tests/gameSfx.test.mjs`
- `tests/garagePersistence.test.mjs`
- `tests/handlingRegressionMatrix.test.mjs`
- `tests/installReferenceVehicleAssets.test.mjs`
- `tests/joystick-touch.test.mjs`
- `tests/lateralTireForces.test.mjs`
- `tests/launchControl.test.mjs`
- `tests/leafTranslucency.test.mjs`
- `tests/mainScopeRegression.test.mjs`
- `tests/mobileAtmosphere.test.mjs`
- `tests/mobileHeatHaze.test.mjs`
- `tests/mobilePerformance.test.mjs`
- `tests/mobileVehicleAssets.test.mjs`
- `tests/mobileVehicleMaterials.test.mjs`
- `tests/mobileVehicleReflections.test.mjs`
- `tests/mobileVolumetricSmoke.test.mjs`
- `tests/naturalGroundTexture.test.mjs`
- `tests/neutralStickKeyboardFallback.test.mjs`
- `tests/nightRoadMarkers.test.mjs`
- `tests/openWorldArchitecture.test.mjs`
- `tests/openWorldDirectionGantries.test.mjs`
- `tests/openWorldDiscoveries.test.mjs`
- `tests/openWorldDiscoveryEcology.test.mjs`
- `tests/openWorldDiscoveryJournal.test.mjs`
- `tests/openWorldDiscoveryLandmarkCollision.test.mjs`
- `tests/openWorldDiscoveryLandmarks.test.mjs`
- `tests/openWorldDiscoveryLandscape.test.mjs`
- `tests/openWorldDiscoveryWildlife.test.mjs`
- `tests/openWorldDistantMountains.test.mjs`
- `tests/openWorldDrainageHeadwallCollision.test.mjs`
- `tests/openWorldDriftFx.test.mjs`
- `tests/openWorldEmergencyShoulders.test.mjs`
- `tests/openWorldFoliage.test.mjs`
- `tests/openWorldGeology.test.mjs`
- `tests/openWorldGrass.test.mjs`
- `tests/openWorldGroundDetail.test.mjs`
- `tests/openWorldGroundMoisture.test.mjs`
- `tests/openWorldHeadlights.test.mjs`
- `tests/openWorldLandscape.test.mjs`
- `tests/openWorldLandscapeApron.test.mjs`
- `tests/openWorldLighting.test.mjs`
- `tests/openWorldLuminaires.test.mjs`
- `tests/openWorldMist.test.mjs`
- `tests/openWorldMountainBelt.test.mjs`
- `tests/openWorldMountainCliffCollision.test.mjs`
- `tests/openWorldMountainCliffTransitions.test.mjs`
- `tests/openWorldMountainEcology.test.mjs`
- `tests/openWorldMountainFoothills.test.mjs`
- `tests/openWorldMountainMeadows.test.mjs`
- `tests/openWorldMountainRockStrata.test.mjs`
- `tests/openWorldMountainStreamDetails.test.mjs`
- `tests/openWorldMountainStreamPools.test.mjs`
- `tests/openWorldMountainStreams.test.mjs`
- `tests/openWorldMountainVegetation.test.mjs`
- `tests/openWorldMountainWetRocks.test.mjs`
- `tests/openWorldNightSky.test.mjs`
- `tests/openWorldPhotoMode.test.mjs`
- `tests/openWorldPoolRipples.test.mjs`
- `tests/openWorldRetainingWallCollision.test.mjs`
- `tests/openWorldRetainingWalls.test.mjs`
- `tests/openWorldRoadClearance.test.mjs`
- `tests/openWorldRoadCutBankCollision.test.mjs`
- `tests/openWorldRoadCuttings.test.mjs`
- `tests/openWorldRoadDrainage.test.mjs`
- `tests/openWorldRoadEarthworks.test.mjs`
- `tests/openWorldRoadInfrastructure.test.mjs`
- `tests/openWorldRoadMarkingResponse.test.mjs`
- `tests/openWorldRoadMarkings.test.mjs`
- `tests/openWorldRoadReflectorCollision.test.mjs`
- `tests/openWorldRoadReflectors.test.mjs`
- `tests/openWorldRoadRipples.test.mjs`
- `tests/openWorldRoadSafety.test.mjs`
- `tests/openWorldRoadShoulders.test.mjs`
- `tests/openWorldRoadWetness.test.mjs`
- `tests/openWorldRoadsideCollision.test.mjs`
- `tests/openWorldRoadsideLampCollision.test.mjs`
- `tests/openWorldRunoffChannels.test.mjs`
- `tests/openWorldSceneryCollision.test.mjs`
- `tests/openWorldSceneryCollisionIntegration.test.mjs`
- `tests/openWorldScenicStopCollision.test.mjs`
- `tests/openWorldScenicStops.test.mjs`
- `tests/openWorldShrubs.test.mjs`
- `tests/openWorldStreamFlow.test.mjs`
- `tests/openWorldStunts.test.mjs`
- `tests/openWorldTerrain.test.mjs`
- `tests/openWorldTerrainBlend.test.mjs`
- `tests/openWorldTerrainRelief.test.mjs`
- `tests/openWorldTireSpray.test.mjs`
- `tests/openWorldTraffic.test.mjs`
- `tests/openWorldTrafficCollision.test.mjs`
- `tests/openWorldTrafficLighting.test.mjs`
- `tests/openWorldTreeSpecies.test.mjs`
- `tests/openWorldWaterfallFlow.test.mjs`
- `tests/openWorldWaterfallSpray.test.mjs`
- `tests/openWorldWeather.test.mjs`
- `tests/openWorldWildflowers.test.mjs`
- `tests/openWorldWindDynamics.test.mjs`
- `tests/pbrSurfaceProfiles.test.mjs`
- `tests/pcAdaptiveResolution.test.mjs`
- `tests/pcAtmosphereFog.test.mjs`
- `tests/pcAtmosphereGrade.test.mjs`
- `tests/pcCascadedShadows.test.mjs`
- `tests/pcCinematicLighting.test.mjs`
- `tests/pcGpuFrameTimer.test.mjs`
- `tests/pcGraphicsControl.test.mjs`
- `tests/pcHeatHaze.test.mjs`
- `tests/pcMetallicFlakes.test.mjs`
- `tests/pcParallaxOcclusion.test.mjs`
- `tests/pcPostProcessingConfig.test.mjs`
- `tests/pcShadowFit.test.mjs`
- `tests/pcTextureFiltering.test.mjs`
- `tests/pcTyreContactShadows.test.mjs`
- `tests/pcVehicleReflections.test.mjs`
- `tests/pcVolumetricSmoke.test.mjs`
- `tests/photoMode.test.mjs`
- `tests/photoModeControls.test.mjs`
- `tests/posthogAnalytics.test.mjs`
- `tests/rampSafety.test.mjs`
- `tests/referencePropSystem.test.mjs`
- `tests/referenceVehicleModels.test.mjs`
- `tests/referenceVehicles.test.mjs`
- `tests/repeatedDriftCycles.test.mjs`
- `tests/roadCutGeology.test.mjs`
- `tests/roadParallaxOcclusion.test.mjs`
- `tests/runtimeDiagnostics.test.mjs`
- `tests/softGroundRuts.test.mjs`
- `tests/startupDiagnostics.test.mjs`
- `tests/steeringDynamics.test.mjs`
- `tests/stuntIntegration.test.mjs`
- `tests/stuntScoring.test.mjs`
- `tests/suspensionAlignment.test.mjs`
- `tests/suspensionDamping.test.mjs`
- `tests/suspensionGeometry.test.mjs`
- `tests/terrainContact.test.mjs`
- `tests/tireContactPatch.test.mjs`
- `tests/tirePressureSetup.test.mjs`
- `tests/tirePressureThermal.test.mjs`
- `tests/tireService.test.mjs`
- `tests/tireThermalGrip.test.mjs`
- `tests/tireTreadDynamics.test.mjs`
- `tests/transmissionCooling.test.mjs`
- `tests/transmissionProtection.test.mjs`
- `tests/transmissionShiftStrategy.test.mjs`
- `tests/transmissionShiftTorque.test.mjs`
- `tests/v8EngineAudio.test.mjs`
- `tests/vehicle3dPhysics.test.mjs`
- `tests/vehicleAssetDiagnostics.test.mjs`
- `tests/vehicleFitDiagnostics.test.mjs`
- `tests/vehicleGrounding.test.mjs`
- `tests/vehiclePBRDetailMaps.test.mjs`
- `tests/vehiclePBRFinishes.test.mjs`
- `tests/vehiclePBRMaterialBinding.test.mjs`
- `tests/vehiclePBRPackageValidation.test.mjs`
- `tests/vehicleRuntimeQuality.test.mjs`
- `tests/vehicleWheelSegmentation.test.mjs`
- `tests/verifyReferenceVehicleAssetDelivery.test.mjs`
- `tests/verifyReferenceVehicleAssets.test.mjs`
- `tests/viewCameras.test.mjs`
- `tests/volumetricDriftSmoke.test.mjs`
- `tests/wheelContactPhysics.test.mjs`
- `tests/wheelGeometryDiagnostics.test.mjs`

## Documentation and build tooling

- `docs/BUILD_212_REFERENCE_MODEL_REPLACEMENT.md`
- `docs/BUILD_240_WHEEL_GEOMETRY_DIAGNOSTICS.md`
- `docs/CAMERA_VIEWS.md`
- `docs/MOBILE_VEHICLE_ASSET_PIPELINE.md`
- `docs/REFERENCE_GLB_WHEEL_CALIBRATION.md`
- `docs/VEHICLE_GLB_INSPECTION.md`
- `docs/VEHICLE_PBR_FINISHES.md`
- `docs/VEHICLE_PBR_MATERIAL_BINDING.md`
- `docs/VEHICLE_PBR_PACKAGE_INTAKE.md`
- `docs/VEHICLE_TEXTURE_PIPELINE.md`
- `docs/VEHICLE_WHEEL_NODE_RECOVERY.md`
- `scripts/createMobileVehicleAssets.mjs`
- `scripts/diagnoseReferenceVehicleWheels.mjs`
- `scripts/installReferenceVehicleAssets.mjs`
- `scripts/verifyReferenceVehicleAssetDelivery.mjs`
- `scripts/verifyReferenceVehicleAssets.mjs`
- `.github/workflows/jekyll-gh-pages.yml`
- `.github/workflows/mobile-assets.yml`
- `.github/workflows/pages.yml`
- `.github/workflows/static.yml`
- `.github/workflows/validate.yml`
- `.github/workflows/vehicle-geometry-diagnostics.yml`
- `.github/workflows/vehicle-release-dispatch.yml`


## Regional road-network topology audit

- Every open-world road segment is converted to a graph edge from its authored centre and heading. Segment endpoints are clustered with a configurable 1.5 m tolerance using a spatial hash.
- The audit reports valid and malformed segment counts, endpoint clusters, connected components, largest component size, isolated segments, junctions and terminal endpoints.
- The report remains available to explicit diagnostics; it never changes road geometry, collision or vehicle physics.
- A connected graph is not proof of drivable junction geometry: visual intersections, grade separation, lane continuity and collision alignment still require runtime validation.


## Road corridor terrain profile audit

- Each valid road is sampled at regular stations on both sides of its carriageway, from the road edge through a configurable lateral offset profile.
- The audit measures maximum lateral terrain grade, maximum shoulder relief and steep transition counts against the authoritative landscape-apron height sampler.
- Each road and the full map report retain the worst measured transition with road index, left/right side, station, lateral interval and exact sampled world coordinates. The on-demand diagnostics summary includes the global hotspot when present.
- Results remain available to read-only diagnostics; they do not deform terrain or alter road collision and vehicle physics.
- It is intended to reveal abrupt flat-apron boundaries and shoulder tie-in risks before implementing terrain grading. Bridge decks and tunnels require separate authored classification and are not inferred from height samples alone.


## Terrain-conforming roadside cut banks

- The roadside cut-bank geometry now samples the authoritative regional apron height at every inner toe, crest and outer berm vertex.
- This prevents the visual cut-bank mesh from using a fixed world-space base while the surrounding terrain changes elevation.
- The mesh remains outside the paved road corridor; the shared height sampler is identical to the player and QA terrain-contact surface.
- Road-cut collision generation remains driven by the same generated cut-bank plan. Non-finite terrain samples fall back to the prior zero-height datum for robustness.


## Road-to-terrain grade control

- The regional landscape apron applies a configurable roadside grade envelope after combining macro relief and central detail. The default cap is 0.18 vertical metres per horizontal metre, measured outward from the flat road-clearance strip; invalid limits are rejected.
- The cap preserves the existing indexed terrain mesh and exact piecewise-planar `heightAt` sampler, so player and QA tyre contact continue to sample the rendered surface. Quintic C2 fades remain in place for the outer and detail transitions.
- This is a procedural grade-limited tie-in, not surveyed road grading or authored per-road cut/fill. Bridges, tunnels, retaining-wall interfaces, drainage, and road longitudinal profiles still require distinct classification and validation. The 11-map automated test samples the grade envelope; visual inspection and target-PC profiling remain separate release gates.


## Terrain-aligned roadside drainage

- Culvert pipe centres and both concrete headwalls use the authoritative regional terrain sampler at each planned installation coordinate.
- The optional sampler preserves the legacy zero elevation for existing callers; non-finite samples fall back safely.
- Pipe and headwall elevation share one sampled value, while deterministic culvert selection and lateral bank placement remain unchanged.
- This is vertical placement alignment only; it does not claim hydraulic flow, engineered invert gradients or water simulation.


## Downhill-directed mountain stream currents and hydrology audit

- Each mountain stream path selects a downstream direction from its endpoint elevations and stores a per-vertex tangent vector oriented toward the lower outlet.
- Water-current shader highlights now travel along each stream's local downstream direction rather than using two unrelated global world-axis waves.
- `auditMountainStreamFlow` measures path length, net outlet drop, uphill segment count, maximum reverse grade and waterfall candidates. It flags missing downhill outlets and reverse grades above the configured limit.
- The audit remains available to explicit diagnostics. It is diagnostic; it does not claim a full hydrodynamic solver or reshape the mountain channel bed.
- Local uphill reversals remain visible as review flags rather than being hidden by the endpoint direction choice.


## Downhill mountain-water routing and per-map audit history

- Mountain streams no longer trace from the inner radial boundary all the way to the outer boundary. Both boundaries are faded to the same low datum, so that construction produced zero net outlet drop and could reverse uphill within a path.
- Each stream now selects a high interior source in its own angular sector, searches descending terrain-grid neighbours, and terminates at the first reachable inner or outer boundary. Route order is source-to-outlet; the water shader direction follows that route. The generator does not silently label an uphill boundary-to-boundary ribbon as a valid stream.
- The flow audit now includes source and outlet coordinates for each path. Uphill reversals and missing downhill outlets remain hard violations; waterfall candidates remain separately reported as physical steep-drop observations rather than being hidden by changing the threshold.
- Road-grade, road-network, road-corridor and water-network audit snapshots are persisted by destination ID in browser local storage and included in explicit diagnostics. Switching maps no longer overwrites the only copy of the previous map's audit evidence.
- These checks are deterministic geometry-level tests. Visual stream-bank fit, hydrology, erosion, discharge and water-volume simulation remain separate future validation work.


## Mountain stream routing failure handling

- Mountain-stream search failures no longer render a guessed two-point route to a boundary. Failed routes are omitted from geometry, counted as unrouted paths and retained as audit violations. The all-map regression still requires four valid downhill outlets per destination.
- Automated checks do not replace a fresh browser run, visual water inspection or target-PC profiling.


## Original vehicle wheel isolation and PC articulation verification

- All four pinned full-resolution original GLBs are single combined meshes with asset-specific wheel-centre and tyre-cylinder calibration. The candidate detector now reuses the live connected-component seed selection and triangle-envelope clipping, and reports per-corner isolated triangle counts.
- The runtime recovery path centres each extracted wheel geometry at its own bounding-box centre and offsets the pivot by the inverse parent-space vector. This preserves the wheel's original static world pose while moving the spin axis onto the recovered geometry centre; the pivot's suspension base height follows the corrected centre.
- The pinned-asset Three.js harness verifies all 16 wheel nodes, triangle accounting, compact wheel bounds, zero residual pivot-centre offset, actual local-X vertex rotation, and unchanged chassis-mesh world transform during pivot spin. The current geometry/pivot report passes for Time-Attack, Outlaw, Kei and JDM.
- wheelIsolationVerified is enabled for the four original PC GLBs only after that real-asset runtime gate. The player loader therefore uses articulated PC wheels and retains its fail-closed static complete-GLB fallback if recovery fails at runtime.
- Mobile LOD articulation remains disabled until the reduced mobile meshes receive their own equivalent geometry and pivot verification. A browser-rendered visual review and target-PC performance benchmark remain separate follow-up checks; source-level geometry success is not presented as a measured FPS result.


## Live browser wheel-pivot validation gate

- Offline pinned-GLB verification remains necessary but is no longer the sole gate for PC wheel articulation. The browser loader runs the same pivot-isolation validator against the actual loaded Three.js scene before allowing wheel animation.
- The live gate checks each recovered wheel's local geometry centre, local-X spin response, stable world-space pivot centre and unchanged body-mesh world matrices while a temporary spin is applied and restored.
- If segmentation or live validation fails, the loader removes recovered wheel nodes, restores original body geometry, pivot positions and hidden child visibility, and loads the complete original GLB with static wheels. The vehicle remains usable; no unverified partial wheel rig is allowed to animate.
- Mobile LOD wheels remain static regardless of the full-resolution asset verification flag until the reduced meshes receive their own runtime gate.
- The pinned-asset runtime workflow calls the same validator used by the browser loader, so the offline test and live gate share one implementation. Browser visual review remains a separate final check for wheel placement, orientation and suspension appearance.

## Surface traction telemetry semantics

- The engine's current `wheelSlipRatio` is calculated as `max(0, requestedDriveForce / availableDrivenGrip - 1)`. It is a traction-demand deficit proxy used by the traction-control logic; it is not a kinematic longitudinal tire-slip ratio because the engine does not independently integrate wheel angular speed.
- QA samples and per-surface summaries now expose `tractionDemandRatio`, `meanTractionDemandRatio`, `maxTractionDemandRatio` and the explicit metric label `requested drive force / available driven grip`. Legacy `wheelSlipRatio`, `meanWheelSlipRatio` and `maxWheelSlipRatio` fields remain as compatibility aliases.
- The ChatGPT-ready summary calls this a traction-demand ratio and states that it is not measured wheel angular slip. Therefore the earlier sand/snow outliers should be interpreted as drive-force demand relative to available grip, not as a measured percentage of wheel spin. No surface-friction tuning is made from that misleading interpretation.
- A future physical wheel-slip metric requires an independently integrated wheel angular velocity and effective rolling radius, compared against longitudinal ground speed. This follows standard tire-dynamics definitions; see [Chalmers' Vehicle Dynamics Compendium](https://publications.lib.chalmers.se/records/fulltext/225751/local_225751.pdf) and [SAE-based slip-ratio definition](https://link.springer.com/article/10.1007/s11249-020-1273-5).

## Dynamic weather and wind-front integration

- Destination weather samples deterministic slow gust fronts, faster gust pulses, subtle directional shear and bounded turbulence.
- The evolving wind field drives rain and tire-spray transport, mist drift, and wind-responsive tree canopies, grass, shrubs and wildflowers.
- Mountain stream, pool and waterfall surface glints respond to the same wind direction and turbulence while preserving authored downhill current vectors.
- Wind remains a presentation/weather transport signal and does not inject unvalidated forces into player vehicle physics.

- PC volumetric cloud drift consumes the same physical wind-speed sample as rain and foliage, converted to a bounded world-space UV velocity. Cloud layers no longer treat a unit direction vector as metres-per-second drift.

## PC height-integrated aerial perspective

- `src/pcHeightFog.js` adds an analytic exponential height-density integral to PC `MeshStandardMaterial` and `MeshPhysicalMaterial` shaders after the existing distance-fog stage. It handles instanced and batched world positions and uses a bounded fog-height profile, weather-responsive density and sun-aligned scattering.
- The effect reuses the existing HDR render path and adds no geometry, render pass or draw call. Existing linear distance fog remains the far-distance layer; height fog supplies a restrained near-ground veil.
- The state is created only on PC, registers existing and subsequently added scene materials, composes with the cascaded-shadow shader callback, and restores prior material callbacks on world disposal. Mobile rendering remains on its existing lightweight path.
- Node tests cover profile bounds, shader injection, uniforms and material lifecycle. Headless Chromium/WebGL smoke renders both Ultra clouds and the height-fog ground shader, verifies changed pixels and checks that fog adds no render call.
- Fog balance, banding, depth interaction and GPU cost still require visual inspection and representative target-PC profiling.



## Terrain LOD memory and queue diagnostics — Build 478

- `src/openWorldTerrainLod.js` exposes immutable `getStats()` snapshots for chunk count, active per-LOD counts, pending replacements, active/desired geometry-buffer bytes, queued replacement allocation footprint and largest single-chunk geometry footprint.
- Byte estimates account for Float32 position attributes and Uint32 indices in generated chunk buffers. They are not total GPU memory, driver residency, texture memory, temporary allocator overhead or measured VRAM.
- Queued replacement bytes sum target allocations for pending chunks rather than reporting only net active-to-desired delta; this avoids demotion savings concealing simultaneous allocation pressure.
- Regression coverage verifies initial, pending and settled states, count conservation and immutable snapshots in `tests/openWorldTerrainLod.test.mjs`.
- Runtime integration remains player-centred with at most two chunk geometry rebuilds per physics tick. Next step is per-destination budget measurement and browser profiling before tuning thresholds or build budgets.


## Live terrain LOD runtime telemetry — Build 480

- The browser QA hook `window.__macroDriftRuntime.snapshot()` now includes a `terrainLod` record while an open-world terrain plan is active.
- The record carries the planner's immutable chunk/LOD and geometry-buffer estimates plus the active map ID, actual terrain LOD scene-mesh count, and a mesh-count-versus-plan parity flag. It returns null outside an initialized open-world terrain session.
- The bridge is isolated in `src/openWorldTerrainRuntimeTelemetry.js` and regression-tested for inactive state, active/pending planner states, immutable output, and missing/excess scene meshes.
- This makes planner diagnostics observable to browser QA; it does not claim visual correctness or actual VRAM usage. Follow with browser traversal across each destination and compare scene mesh parity, pending queue convergence, and renderer counters.


## Actual terrain geometry-buffer audit — Build 481

- The read-only runtime telemetry bridge now totals the actual position and index typed-array byte lengths on terrain LOD scene meshes, separately from planner estimates.
- It reports missing position attributes, missing index buffers, and a combined geometry-structure validity flag that also requires scene mesh count to match planner chunk count.
- These are CPU-visible typed-array allocation sizes for the registered terrain chunk meshes, not total GPU VRAM, driver copies, allocator overhead, or all scene resources. The audit does not scan every vertex for finiteness on each QA snapshot.
- Regression tests assert exact byte totals for known typed arrays and detect missing/excess scene meshes and malformed geometry structures.


## Terrain LOD scene topology parity — Build 482

- Runtime telemetry now validates every registered chunk mesh against the planner's current LOD for that chunk ID, including expected position-vertex and index counts. A stale mesh after a planner rebuild is no longer hidden by aggregate mesh-count parity.
- Snapshot reports missing chunk count, unknown chunk IDs, mismatched chunk geometry count, and a scene-topology parity flag. Geometry structure validity requires topology parity and present position/index buffers.
- Regression coverage includes a deliberate stale-LOD mesh after a budgeted planner rebuild, plus unknown chunk IDs and missing attributes. The production apply path updates each chunk mesh synchronously from the planner result before a subsequent QA snapshot.


## Terrain LOD neighbour continuity audit — Build 483

- Terrain planner stats now inspect each horizontal and vertical chunk-neighbour edge for both active and desired LOD assignments.
- Snapshots report adjacent-pair counts, number of edges with a greater-than-one-level LOD jump, and maximum adjacent LOD delta. This exposes coarse-layout discontinuities that aggregate chunk counts and geometry-byte totals cannot reveal.
- The default 8×8 test layout is expected to maintain at most one LOD level between edge-neighbours; a deliberately coarse layout verifies that the diagnostic surfaces larger jumps.
- This is a topology diagnostic, not proof of crack-free rendering or normal continuity. Existing perimeter skirts remain the geometric seam mitigation; visual seam inspection and target-PC profiling remain separate.


## Terrain LOD adjacency health status — Build 484

- Runtime terrain QA snapshots now convert the planner's active and desired neighbour-edge counters into explicit health flags.
- The square-grid expected edge count is checked against both planner counters; missing edge coverage cannot silently pass as a healthy continuity result.
- Active and desired continuity flags require complete adjacency coverage, zero greater-than-one-level jumps, and a maximum adjacent LOD delta of one.
- Coarse layouts intentionally surface unhealthy status in regression tests. This is a diagnostic policy, not an automatic runtime LOD clamp or proof of crack-free pixels.


## Eleven-destination terrain LOD soak — Build 485

- Added deterministic integration coverage for all eleven destination route definitions using the production 5 km extent, 1 km chunks, four LOD levels, and existing two-rebuild-per-tick budget.
- Each route step updates a scene-mesh registry and checks per-chunk topology and geometry-buffer integrity; remaining work is drained under the same budget.
- Final assertions require 100 terrain chunks per destination, complete scene registration, zero pending work, valid geometry, and settled active/desired planner byte totals.
- This is Node-level planner/scene-registry integration coverage. It does not claim browser visual traversal, crack-free rendering, or target-PC performance.


## Resumable autonomous QA fleet — Build 487

- QA fleet checkpoints now capture schema version, ordered destination IDs, fleet size, round-robin cursor, tick and aggregate counters.
- Per-agent checkpoints capture execution/error/non-finite/collision/off-road counters, spatial coverage cells, and caller-serialized simulation state.
- Restoration requires the same destination order and agents-per-map configuration; caller-provided restore callbacks rebuild isolated agent state.
- Per-map telemetry now exposes minimum and maximum agent step counts to make scheduling fairness visible.
- Checkpoints are explicit return values. No browser storage or background persistence is enabled; a host must decide where and when to persist them.


## Terrain geometry byte-budget scheduler — Build 488

- `updateBudgeted` now accepts both `maxBuilds` and `maxBuildBytes` (default unlimited for backwards compatibility).
- Each candidate's position/index typed-array size is calculated before construction. A candidate that would exceed the remaining byte allowance is deferred while later affordable candidates may proceed.
- The scheduler still respects the per-tick build-count cap; deferred work remains in the desired LOD queue and can converge as later budgets permit.
- The byte cap covers newly constructed typed-array geometry, not renderer uploads, driver allocations, old geometry awaiting disposal, or total GPU residency.


## Live terrain byte-budget integration — Build 489

- The open-world physics update now passes one shared immutable terrain rebuild budget: at most two chunk builds and 96 KiB of new position/index typed-array geometry per physics step.
- This 96 KiB construction cap is sized to allow two current highest-detail chunk builds (about 84.6 KB combined) while preventing larger batches from allocating without bound.
- Browser runtime terrain telemetry exposes the active build budget alongside actual scene buffer totals, planner memory estimates, topology and adjacency health.
- This is a deterministic allocation-work limit, not a frame-time or total GPU-memory guarantee; target-PC profiling remains required.


## Eleven-destination live terrain byte-budget soak — Build 490

- Added route-driven integration coverage for the production two-build / 96 KiB terrain LOD construction budget across all eleven destinations.
- Every changed geometry batch is measured using actual position and index typed-array byte lengths, then applied to the scene-mesh registry.
- Each batch asserts both chunk-count and byte limits, runtime budget telemetry, scene topology parity and valid geometry buffers.
- Each destination's pending terrain work must converge under the same production budget. This remains deterministic Node-level integration coverage, not browser visual traversal or target-PC benchmarking.


## Explicit QA fleet checkpoint storage — Build 491

- Added a storage adapter for versioned fleet checkpoints with injected `getItem`, `setItem` and `removeItem` methods.
- The adapter provides explicit save/load/clear/has operations, validates schema version 1, and reports malformed JSON or unsupported stored schemas.
- Storage is caller-controlled and namespaced by key. No automatic background persistence, auto-start, or browser storage permission assumptions are introduced.


## End-to-end persisted QA fleet resume — Build 492

- Added integration coverage that runs the time-sliced QA fleet, serializes a checkpoint, stores it through the injected checkpoint adapter, reconstructs the fleet with caller-restored agent state, and resumes scheduling.
- The test repeats the save/restore cycle and verifies scheduler position, aggregate telemetry, agent progress and off-road counters survive both boundaries.
- At that historical checkpoint the fleet remained opt-in. Build 567 later integrated the scheduler into production startup while preserving strict isolation from the player simulation.


## QA fleet checkpoint storage size guard — Build 493

- Checkpoint storage now has a configurable maximum serialized length, defaulting to 4 MiB.
- Oversized checkpoints are rejected before the storage adapter writes them, avoiding predictable quota overruns.
- The configured cap is returned by the store for diagnostics; callers can choose a smaller or larger limit appropriate to their storage provider.
- This is a serialized-length guard, not a guarantee that browser storage will accept every write below the limit.


## Deep QA fleet checkpoint schema validation — Build 494

- Checkpoint storage now validates destination uniqueness/order, exact agent count and agent ordering, per-agent telemetry field types, coverage-cell types, scheduler cursor bounds and cursor/step-count consistency.
- Aggregate step and error counters must equal the sums of per-agent counters before data is accepted for storage or restore.
- Malformed persisted records are rejected before reaching the fleet restore path.


## QA fleet checkpoint read-side storage guard — Build 495

- The configured serialized-length cap is now enforced on checkpoint loads before JSON parsing, not only on saves.
- Non-string values from a custom storage adapter are rejected explicitly.
- The `has()` probe reads the storage key once, avoiding inconsistent results from adapters whose contents can change between reads.
- The cap is applied to serialized JavaScript string length; it is not a byte-accurate quota prediction for every storage provider.


## QA fleet wall-time scheduling budget — Build 496

- The autonomous QA scheduler now supports an optional `maxMillisecondsPerTick` in addition to its deterministic per-tick step-count cap.
- A caller-injected clock is sampled between agent callbacks; the default prefers monotonic `performance.now()` where available and falls back to `Date.now()`. Scheduling stops before starting another callback once the soft deadline is reached.
- Every callback is indivisible, so a single step may overrun the deadline. Results report elapsed time, configured budget and whether the soft budget was exceeded.
- The default remains unlimited wall-time with the existing bounded step-count scheduler. No live fleet is auto-started and no player simulation is shared.

 
## Direct QA fleet checkpoint restore gate — Build 497

- The fleet scheduler independently validates checkpoint schema, destination/agent ordering, cursor arithmetic, aggregate step/error totals and per-agent telemetry before invoking any agent restore callback.
- This protects callers that pass checkpoint objects directly and bypass the optional storage adapter.
- Invalid checkpoints fail closed; no partially restored fleet is returned and restore callbacks are not invoked.


## Read-only per-agent QA telemetry snapshots — Build 498

- The isolated QA fleet exposes an immutable, stable-order agentTelemetry() snapshot for downstream diagnostic consumers.
- Each record includes destination/agent identity, step/error/non-finite/collision/off-road counters, unique coverage-cell count and a sanitized last-sample summary.
- Agent state objects and arbitrary callback payload fields are deliberately excluded; nested last-sample summaries are copied and frozen so consumers cannot mutate scheduler-owned telemetry.
- This is an on-demand snapshot API, not a live fleet activation or a connection to player physics. Scenario adapters and actual route-driving integration remain separate work.


## Checkpoint-store per-agent telemetry integrity — Build 499

- Persisted checkpoint validation now applies the same per-agent counter bounds as direct fleet restore: errors, non-finite samples and off-road steps cannot exceed completed steps.
- Duplicate coverage-cell identifiers are rejected on both save and load, preventing malformed serialized records from inflating or misrepresenting coverage.
- These checks validate schema consistency, not the physical truth of caller-provided telemetry or collisions.


## QA fleet checkpoint recovery — Build 500

- The injected checkpoint store keeps a previous known-good checkpoint under a separate recovery key before replacing the primary record.
- Load reports whether the primary or backup was used via `loadResult()`; existing `load()` continues returning only the checkpoint.
- Corrupt, incompatible, or oversized primary data can fall back to a validated backup. Invalid primary data never replaces the known-good backup.
- Explicit clear removes both primary and recovery records. Storage remains host-injected; no implicit browser storage is selected.


## Terrain runtime buffer-content audit — Build 502

- Live terrain snapshots inspect actual position arrays for non-finite vertex components and index arrays for invalid negative/fractional entries or indices outside the vertex buffer.
- `geometryStructureValid` now incorporates buffer-content integrity in addition to scene topology and buffer presence.
- Diagnostics are read-only and do not imply GPU residency or target-PC benchmark results.


## Terrain GPU buffer type validation — Build 503

- Terrain runtime QA telemetry now validates the concrete typed-array classes as well as values and buffer lengths.
- Position attributes are expected to use `Float32Array`; index buffers accept unsigned 8-, 16- or 32-bit integer typed arrays.
- Unsupported position/index array types receive separate counters and make `geometryStructureValid` false. The current terrain builder uses Float32 position arrays and Uint32 index arrays.


## QA checkpoint write-failure safety — Build 504

- Replacement saves write the last-known-good backup before attempting the new primary checkpoint.
- Regression tests inject backup-write and primary-write failures and verify the existing primary remains readable; when backup creation fails, primary replacement is not attempted.
- This verifies adapter error propagation and write ordering, not power-loss durability beyond the storage provider's guarantees.


## PC GPU frame-time sample ordering — Build 505

- The asynchronous GPU timer may have multiple elapsed-time queries become available in one poll.
- Polling now chooses the newest valid completed sample, while still releasing every completed query. Older query results can no longer overwrite the latest frame-time measurement and feed stale data into adaptive resolution.
- Existing disjoint-query, resource-cap, disposal and failure-containment behavior is retained.


- `poll()` now returns only newly completed measurements (or null when no fresh query is ready); `lastFrameMs` remains available as a historical diagnostic. The adaptive-resolution controller therefore no longer counts the same old GPU sample repeatedly across several animation frames while a newer query is pending.


## PC adaptive-resolution state integrity — Build 506

- The GPU-driven render-resolution controller normalizes its mutable state before each fresh sample and before profile reset.
- Pixel ratio, frame-time target, scale bounds, current scale, EMA value, sample counters and cooldown counters are restored to finite bounded values if a runtime mutation or damaged state is detected.
- Invalid GPU samples still do not advance the controller, while valid fresh samples continue to use the existing hysteresis and cooldown policy.


## PC cascaded-shadow light integrity — Build 507

- Cascaded sun-shadow setup now bounds initial and live directional-light intensity to finite, non-negative values.
- Invalid live sun intensity fails closed to zero instead of allowing Infinity to propagate into all cascade lights.
- Added lifecycle regression coverage proving profile changes and disposal release each cascade's shadow map.


## QA checkpoint safe-integer schema — Build 508

- Fleet checkpoint validation now requires safe integers for all persisted counters and configuration values.
- Aggregate per-agent step and error totals are checked for safe-integer overflow before they are compared with the checkpoint totals.
- Regressions cover every per-agent counter, aggregate overflow, fractional collision counts, and unsafe fleet-level counters.


## Direct QA fleet restore numeric precision — Build 509

- Direct checkpoint restoration now requires safe integers for scheduler totals, cursor and every per-agent count, including collision totals.
- Aggregate step/error sums are checked for safe-integer precision before any agent restoration callback can run.
- This aligns the fleet's direct restore gate with the checkpoint-store schema validator and prevents bypassing storage validation with an in-memory object.


## PC cascaded-shadow lifecycle — Build 510

- Cascaded-shadow state now has an explicit disposed lifecycle; repeated disposal is idempotent.
- Material setup, graphics-profile changes, per-frame updates and resize requests are blocked after disposal.
- Teardown attempts all cascade-map releases, CSM disposal/removal, shader callback restoration and original sun-state restoration even if an individual cleanup throws.
- The first cleanup error is rethrown only after best-effort cleanup completes.
- Unit regressions cover repeated teardown, post-disposal calls and cleanup continuation after a shadow-map release exception.
- These checks establish lifecycle behaviour in the unit harness, not target-GPU leak freedom or frame-time performance.


## PC vehicle reflection lifecycle — Build 511

- Reflection-probe teardown attempts camera removal, every original material binding restoration, binding-map clearing and cube-render-target disposal even when an earlier cleanup step throws.
- The first cleanup error is rethrown after all cleanup attempts; runtime state is reset so a subsequent teardown is harmless.
- Regression tests inject camera-removal and material-restoration failures and verify remaining resources are still released.
- This establishes best-effort lifecycle behaviour in the Node harness; it does not prove browser GPU-driver resource reclamation or target-PC performance.


## PC reflection capture transaction — Build 512

- Reflection capture now records GPU/camera capture failures separately from restoration failures.
- Vehicle visibility and renderer shadow auto-update are restored in independent guarded attempts, so a visibility setter failure cannot skip shadow restoration.
- The original capture exception takes precedence; otherwise the first restoration exception is rethrown after both restoration attempts.
- Added fault-injection regressions for visibility restoration failure and simultaneous capture/restoration failure.
- This is deterministic lifecycle coverage, not proof of successful GPU rendering or driver-level resource health.


## PC performance runtime telemetry — Build 513

- `src/pcPerformanceTelemetry.js` publishes a read-only diagnostic snapshot for the active PC graphics profile, asynchronous GPU frame timer availability/latest sample, adaptive render scale, effective renderer pixel ratio, target/averaged GPU frame time, and controller pressure/headroom counters.
- The snapshot clamps malformed controller values, catches renderer pixel-ratio access failures, and reports unsupported/unavailable GPU timing as `null` rather than inventing a measurement.
- Exposed through `window.__macroDriftRuntime.snapshot().pcPerformance` for focused browser diagnostics.
- This is runtime observability only: it does not assert frame-rate compliance or replace target-PC profiling.


## Terrain scene-buffer accounting parity — Build 514

- Runtime terrain telemetry reconciles actual scene position/index typed-array byte totals against planner active geometry-buffer estimates.
- Exposes signed `geometryBufferAccountingDeltaBytes` and `geometryBufferAccountingMatchesPlan`; exact parity is required for `geometryStructureValid`.
- Added positive and negative drift regressions by perturbing a scene geometry buffer while preserving the planner snapshot.
- Accounting covers CPU-visible typed-array payload bytes only, not driver-side allocations, alignment, allocator overhead or total GPU residency.


## Terrain LOD scheduler observability — Build 515

- Terrain planner stats include an immutable `lastUpdate` record for budgeted and unbudgeted rebuilds.
- Captures candidate count, rebuilt chunk count, estimated geometry bytes allocated, candidates skipped by byte budget, deferred count and active build limits.
- Unlimited byte budgets serialize as `null` plus an explicit `unlimitedByteBudget` flag to keep snapshots JSON-safe.
- Added regressions for byte-budget deferrals and convergence resetting last-update counters.
- Values are CPU-side typed-array allocation estimates, not GPU residency or target-PC frame-time measurements.


## Terrain LOD byte-budget stall diagnostics — Build 516

- Budgeted terrain updates now expose `budgetBlocked` when pending replacements exist but no candidate can fit the current byte allowance.
- Reports `minimumDeferredGeometryBytes` so runtime tooling can distinguish a temporary queue from a budget that can never admit the smallest remaining chunk.
- The diagnostic resets automatically when work progresses or no candidate remains.
- Added regressions for blocked and recovered scheduler states.


## Terrain neighbour LOD relaxation — Build 517

- After distance/hysteresis targets are sampled, desired chunk levels are relaxed across four-neighbour adjacency until every adjacent pair differs by at most one LOD band.
- This creates gradual terrain detail transitions instead of abrupt multi-level jumps; active scene geometry converges under existing build-count and byte budgets.
- Player-nearest detail remains the highest priority in the rebuild queue.
- Added desired-state and converged-active-state continuity regressions for deliberately aggressive distance thresholds.


## Terrain LOD wall-time scheduling budget — Build 518

- Budgeted terrain rebuilds now accept an optional soft wall-time limit in addition to the existing per-tick build-count and typed-array byte limits.
- The scheduler checks the injected monotonic clock before starting each indivisible chunk build; work that cannot start within the remaining allowance stays queued for later physics ticks.
- Runtime open-world terrain uses a 3 ms soft rebuild allowance alongside the existing two-build / 96 KiB allocation caps. A single synchronous chunk build cannot be interrupted and may overrun the allowance; the scheduler records elapsed time and deferral counts rather than claiming a hard real-time guarantee.
- The clock is injectable for deterministic regression coverage. The default uses performance.now() where available and falls back to Date.now().


- Wall-time measurement begins before candidate collection and neighbour relaxation; injected clock values are checked for finiteness and clamped monotonically. A single synchronous chunk build remains indivisible and can exceed the soft allowance.


- Wall-time accounting begins before candidate collection and neighbour relaxation, validates finite clock readings and clamps backward readings monotonically. The exceeded flag is tied to actual deferred candidates, including the exact-budget boundary.


## Linear-time terrain LOD neighbour relaxation — Build 519

- Replaced repeated whole-grid relaxation scans with a bounded typed-array ring queue that propagates only when a chunk's desired LOD changes.
- Queue membership flags cap temporary storage at one entry per chunk. The four-neighbour maximum one-LOD-band continuity invariant is unchanged.
- Added a full 20×20 grid regression for long-distance player movement, all 760 adjacency pairs and zero desired discontinuities.
- This is an algorithmic optimization; actual browser frame-time benefit requires target-PC profiling.


## Vegetation visibility wall-time scheduling — Build 520

- Budgeted vegetation visibility sweeps now support both a hard per-slice item cap and a soft wall-time allowance.
- The live open-world loop uses a maximum of 128 batch checks and a 0.75 ms soft allowance per physics tick. One item is always processed when work exists to guarantee cursor progress; one item can exceed the allowance.
- Deferred work remains in the round-robin queue. Runtime diagnostics expose batch count, cursor, processed/changed counts, elapsed time and wall-time deferrals.
- Added deterministic clock regressions for fairness, deferral, backwards-clock clamping, invalid clocks and budget validation.
- This is a scheduler allowance, not a hard real-time guarantee or measured target-PC performance claim.


## Build 520 — Reusable terrain LOD relaxation workspace

- Reuses one bounded typed-array ring queue and membership buffer for the lifetime of the terrain planner; no per-tick scratch-array allocation.
- Seeds neighbour relaxation from chunks whose hysteresis-adjusted desired LOD actually changed. The first update still seeds the full grid to establish the initial continuity invariant.
- Exposes visited/enqueued/max-pending/capacity diagnostics in the scheduler snapshot so sparse propagation and the queue bound are testable.
- Added regression coverage for initial continuity, zero propagation on a stationary unchanged frame, movement-triggered propagation and queue-capacity invariants.
- This reduces avoidable CPU allocation/work in the planner; target-PC frame-time and garbage-collection gains remain unmeasured.


## Build 521 — Atomic vegetation representation transitions

- Vegetation detail/proxy visibility is now applied transactionally: logical batch state is committed only after both scene-object visibility writes succeed.
- If a custom mesh visibility setter fails, the transition attempts to restore both representations and preserves the original error; the next sweep can retry from the unchanged logical state.
- Added fault-injection regressions for proxy activation failure, rollback, retry and preservation of the original transition error.
- Runtime module cache key refreshed. This protects scene consistency; no rendering-performance improvement is claimed.


## Build 522 — Safe spatial instance partitioning

- Spatial vegetation partitioning now rejects finite coordinates whose divided cell coordinates overflow JavaScript's safe-integer range.
- Prevents imprecise cell keys and incorrect grouping for out-of-domain coordinates while preserving valid negative and boundary coordinates.
- Added regressions for positive/negative overflow and the maximum safe cell-index boundary; refreshed the runtime module cache key.
- This is input-integrity hardening, not a claim of additional world scale or rendering performance.


### Build 522 integration extension — architecture HLOD cell indexing

- Applied the same safe-integer cell-coordinate guard to architecture HLOD partitioning, not only vegetation instance batches.
- Building coordinates that are finite but exceed the representable safe cell-index range now fail explicitly rather than creating imprecise HLOD keys.
- Added positive/negative overflow and maximum safe boundary tests for architecture cells.
- Refreshed the architecture HLOD runtime cache key. This keeps vegetation and building spatial partition rules consistent.


### Build 523 — deduplicated scene resource teardown

- Replaced per-object immediate disposal with a two-phase scene resource sweep: collect unique geometries/materials first, then dispose each owned resource once.
- Shared geometry/material references across instanced batches and meshes no longer trigger repeated disposal calls during map rebuild.
- The shared unit-box geometry remains explicitly preserved.
- Texture objects are intentionally not disposed by this pass because GLTF/material texture ownership can be shared with asset caches; texture lifetime needs a separate explicit ownership contract.
- Scene rebuild still retains the renderer and canvas and tears down the previous scene before constructing the selected environment.


## Build 524 — deduplicated live-vehicle resource teardown

- Live vehicle replacement now disposes the detached vehicle subtree as one resource ownership set, rather than invoking a per-object disposal sweep.
- Shared geometry and materials reused by multiple vehicle parts are therefore collected once and disposed once, matching the whole-scene rebuild policy from Build 523.
- The shared unit-box primitive remains preserved by the common disposal entry point.
- Added a source-level integration regression that protects the replacement ordering and prevents reintroducing per-object teardown.
- No claim is made about texture disposal or measured GPU-memory reduction; cached GLTF texture ownership remains intentionally separate.


## Build 526 — distinct destination world systems

- Added `src/openWorldDestinationProfiles.js` as the authoritative identity profile for all eleven destinations: each has its own landform, relief, surface roughness/detail, water character, geology, vegetation family, settlement pattern and road topology.
- Replaced the one-size-fits-all regional ring/radial road overlay for ten destinations with destination-specific road grammars: coastal spine, canyon switchbacks, forest winding roads, lakeside routes, coastal flow, redwood pass, heritage grid, industrial freight grid, rural grid and frontier switchbacks. Alpine Valley retains its existing radial valley network as its distinct grammar.
- Increased the terrain apron heightfield sampling from 512 to 1024 segments and near-to-far terrain chunk LOD from [32,16,8,4] to [64,32,16,8], retaining the existing 1 km chunk layout and bounded LOD transitions.
- Mountain-range layer count, peak density, radius and height now respond to each destination's relief/landform profile rather than using identical parameters everywhere.
- Added `tests/openWorldDestinationProfiles.test.mjs` to validate all eleven unique profiles, deterministic and distinct route grammars, regional-road dispatch and terrain fidelity configuration.
- This is an architectural and deterministic source-level improvement; it is not yet a claim of visual realism, successful browser rendering, PC performance, or deployment. Those require exact-head CI, a successful Pages deployment and visual inspection on a supported browser/PC.


## Build 527 — destination-authored ground PBR profiles

- Added `src/openWorldGroundMaterialProfile.js` with distinct natural ground finish selection for all eleven destinations.
- Wired the selected albedo, normal and roughness maps into the existing shared blended-ground material; each destination keeps one terrain material/draw path rather than adding surface-layer meshes.
- Profiles tune roughness and normal strength for rock, sand, gravel, grass, dirt and concrete finishes.
- Added deterministic coverage for all destination profiles and fallback behaviour. Visual appearance and GPU cost still require browser/PC inspection.


## Build 528 — road ribbon geometry integrity

- Added a destination-wide geometry regression that builds every open-world ribbon, including settlement streets, and checks finite positions/UVs, valid triangle indexing and non-degenerate triangle area.
- The check runs against all eleven generated destination layouts, so it can expose geometry defects that route-plan metadata tests miss.
- Any discovered failure must be corrected in the ribbon generator or source path before merge; passing geometry checks still does not prove road-to-terrain visual alignment.


## Build 529 — open-world road/terrain vertical clearance

- Root-cause investigation found the regional terrain LOD mesh uses the authoritative `heightAt(x,z)` value directly; inside the road-clearance corridor this is zero. The open-world road ribbon, shoulder and earthwork meshes were instead translated to negative Y offsets (`-0.026`, `-0.034`, `-0.039`, `-0.052`), placing them below and behind the rendered terrain surface. This is a direct source-level explanation for roads appearing buried or as broken slivers across maps.
- Added `src/roadSurfaceElevation.js` with a positive, ordered open-world surface stack: earthwork +0.002, emergency shoulder +0.008, shoulder +0.014, asphalt +0.022. Legacy circuit offsets are preserved.
- Wired all four ribbon layers to the selected profile and added regression coverage for positive clearance, layer ordering, legacy compatibility and main-scene integration.
- This corrects the identified vertical occlusion path, but road continuity, terrain intersections, shadows and visual quality still require runtime inspection after deployment.


## Build 530 — distinct destination architecture kits

- Added eleven destination-authored architectural identities: Alpine lodge, coastal modern, canyon adobe, old-growth cabin, lakeside chalet, sunset Mediterranean, redwood timber, heritage brick, industrial port, plains farmstead and frontier stone lodge.
- Each kit varies its facade palette, roof silhouette (gable, flat or parapet), and structural details such as porches, chimneys, balconies, timber ribs, loading bays and rooftop plant.
- The architecture planner stamps destination identity and style onto each generated building; rendering continues through the existing static-box instancer and existing architecture LOD/collision flow.
- Runtime visual quality, architecture placement review and target-PC draw-call/frame-time measurement remain pending.


## Build 531 — destination-specific tree silhouettes

- `openWorldTreeSpecies.js` now defines distinct canopy shape families and dimensions per destination, in addition to the existing regional leaf palettes.
- The renderer builds broadleaf, conifer, umbrella, irregular and low scrub canopy geometry from each destination profile; trunk height/radius and canopy placement are profile-driven.
- Geometry remains shared by the three instanced species groups within each map, preserving instancing and existing foliage wind/translucency shaders.
- Browser visual review and target-PC vegetation draw-call, memory and frame-time profiling remain required.


## Build 532 — runtime road surface clearance audit

- Added `auditOpenWorldRoadSurfaceClearance` to sample each road centreline and both road edges against the authoritative landscape apron height sampler.
- Reports minimum clearance for earthwork, emergency shoulder, shoulder and asphalt layers, plus per-road violations and sample counts.
- Integrated the report into the live runtime snapshot and persisted per-map audit history. The audit is diagnostic only and does not mutate geometry or physics.
- Tests cover a flat road corridor, a terrain intrusion case, invalid input handling and runtime telemetry wiring.


## Build 529 — budget-compatible high-detail terrain

- Near-field terrain chunk LOD now uses a 128/64/32/16 segment ladder, with the 128-segment tier confined to the closest region and the existing power-of-two neighbour relaxation retained.
- The live byte budget rises to 1664 KiB for up to two rebuilds per tick; the wall-time cap remains 3 ms.
- Terrain geometry byte accounting includes position, generated normal and index buffers. The previous 96 KiB cap was below the actual geometry size of a 64-segment chunk and could permanently defer the highest detail tier.
- Runtime telemetry validates normal buffers and reconciles all three geometry buffer classes against planner residency accounting.
- Regression coverage checks high-detail promotion and all-eleven-destination budgeted convergence. Target-PC frame-time and memory benchmarks remain required.


## Build 534 — skinned-mesh skeleton resource teardown

- Extend the existing whole-subtree resource collector to deduplicate Skeleton objects alongside shared geometries and materials.
- Dispose each skeleton once after collection, allowing Three.js to release skeleton-owned bone textures without duplicate disposal.
- Preserve best-effort cleanup: one failed skeleton disposer increments the failure count but does not block other releases.
- Report skeleton counts/disposals in the immutable teardown result; add shared-skeleton, failure and non-disposable-reference tests.


## Build 533 — biome-specific roadside ground cover

- All eleven destinations now have unique three-colour grass palettes, blade segment counts and blade-width profiles, in addition to their existing tuft density/radius/height settings.
- The shared instanced grass material uses a neutral base colour and destination-authored per-instance palette; blade geometry is generated from the selected profile.
- Existing wind shader, spatial-cell batching and PC/mobile instance budgets are preserved.
- Exact-head full regression validation passed on `786b7bfcef76823b827eaf9c083618c073b761d0`; browser visual inspection and target-PC vegetation performance profiling remain pending.


## Build 542 — destination facade release integration

- Reapplies the eleven destination-specific facade window families on the latest main release head.
- Keeps ribbon, panoramic, punched, vertical, clerestory, bay, corner, arched, industrial, farm and slit glazing systems, including shared-material frames, lintels, sills, mullions and entry portals.
- Preserves destination palette identity through architecture LOD cells and the existing instanced static-box batcher.
- Exact-head CI is required before merge; runtime visual review and target-PC performance profiling remain outstanding.


## Build 540 — 256-segment near-field terrain tier

- Promote the closest regional terrain tier from 128 to 256 segments per 1 km chunk, retaining the `[256,128,64,32]` power-of-two ladder, neighbour relaxation, skirts and authoritative shared height sampler.
- Raise the per-tick geometry byte ceiling to 4.5 MiB (4,718,592 bytes), sufficient for the largest position/normal/index buffer estimate. Keep the existing two-chunk and 3 ms wall-time caps; these limits prevent an unbounded rebuild burst but do not replace target-PC profiling.
- Expand the terrain LOD planner's accepted segment ceiling to 256 and add 257×257 sample parity plus runtime integration coverage.
- This is a PC-first near-field fidelity increase. Increased CPU normal generation, geometry residency and VRAM are expected; no performance improvement is claimed.


## Build 534 — road surface startup temporal-dead-zone fix

- Fixed a release-blocking JavaScript temporal-dead-zone error in the open-world road ribbon loop. The road elevation profile is now computed immediately after the current road path is selected, before earthwork, emergency shoulder, shoulder and asphalt meshes consume it.
- Keeps one profile calculation per road iteration and preserves the positive road-layer elevation values and legacy circuit behavior.
- Added regression coverage asserting declaration order for all four rendered road layers.


## Build 536 — destination-specific water materials

- Added water profiles for all eleven destinations with distinct pool colour, roughness, opacity, ripple intensity/scale, stream-bank/shore/rock colours, foam and waterfall response.
- The existing shared stream, pool and cascade meshes remain unchanged; only the materials and ripple shader uniforms are profile-driven.
- No extra water mesh or draw-call layer is introduced. Runtime visual inspection and target-PC performance profiling remain required.


## Build 536 — destination-specific water materials

- Eleven regional water profiles now drive pool colour, roughness, opacity, ripple intensity/scale, stream-bank/shore/rock colours, foam and waterfall response.
- The existing stream, pool and cascade meshes and shader paths are retained; this changes material response without adding a new geometry layer.
- Exact-head full regression validation passed on `24a02baadcd935a70b35735060cf347dca796708`; browser visual inspection and target-PC water rendering/performance profiling remain pending.


## Build 548 — asphalt bump-map regression guard

- Guard the existing asphalt aggregate bump-map scale (`0.028`) alongside destination-authored roughness and normal-map strength. This prevents the per-destination material profile from dropping the prior micro-relief contribution.
- No additional road material, mesh, texture or draw call is introduced by the guard.
- Mainline correction is commit `8821696059e8a544682d7275235feedfb2ed08ab`; verify its exact Pages deployment before treating it as published.


## Build 549 — destination-specific terrain albedo tint

- Add eleven subtle, authored biome tints and bounded tint strengths to the destination ground material profiles.
- Feed one `vec3` tint and scalar strength into the existing shared terrain PBR shader. The tint modulates the textured/vertex-coloured albedo after world-space multi-frequency breakup and before weather dampening, retaining the original surface maps, normals, roughness and wetness response.
- No extra textures, materials, meshes or draw calls are introduced; shader program cache key is bumped.
- Regression coverage checks eleven unique tint values, bounded strength, shader uniform handoff and actual tint multiplication. Visual browser inspection and target-PC profiling remain necessary before claiming final realism or performance.


## Build 537 — destination-tinted water Fresnel response

- Pool and waterfall shaders now use a destination-authored edge tint and view-angle Fresnel strength to blend a subtle grazing-angle reflection colour.
- Existing ripple, wind and waterfall-flow terms are retained; no additional water geometry or texture is introduced.
- Exact-head syntax and full regression validation passed on `0e41f54f5fae940f7b9ea6d895d849b030345f4a`; actual WebGL shader compilation and target-PC visual/performance inspection remain required.


## Build 538 — regional aerial perspective

- Added per-destination fog near/far ranges to distinguish dense forest/urban visibility from open desert/plain and alpine sightlines.
- Fog colour remains authored by each map; existing weather, mist, day/night and PC height-fog systems continue to modulate it.
- No new post-processing pass or geometry is introduced. Browser atmosphere inspection and target-PC performance checks remain required.


## Build 538 — regional atmospheric depth

- Added per-destination fog near/far distances to distinguish dense forest/urban visibility from open desert/plain and alpine sightlines.
- Fog colour remains map-authored; existing weather, mist, day/night and PC height-fog systems continue to modulate the selected range.
- No new post-processing pass or geometry is introduced. Browser atmosphere inspection and target-PC performance checks remain required.


## Build 546 — analytic sub-grid terrain microrelief

- Add a deterministic world-space microrelief residual to the authoritative landscape height sampler, so 256-segment near-field chunks reveal terrain variation finer than the 1 km apron sample lattice.
- Cache road distance at existing grid nodes and interpolate it for O(1) runtime sampling, avoiding per-vertex road-envelope searches during terrain rebuilds.
- Subtract triangle-interpolated residual at cell corners to preserve exact grid-vertex continuity; fade near roads and world edges and cap added relief at 1.15 m.
- Expose `coarseHeightAt` for indexed-grid interpolation validation while `heightAt` remains the detailed sampler consumed by player and terrain LOD.
- Add deterministic, grid-vertex continuity, road-flatness and local-grade regression coverage. Browser visual review and target-PC terrain rebuild profiling remain required.


## Build 550 — destination-specific architectural massing

- Reapplies eleven destination-authored massing profiles on the latest main after sub-grid terrain microrelief, asphalt PBR, destination water Fresnel, destination terrain albedo and regional atmosphere integrations.
- Distinct styles: mountain lodge, coastal pavilion, adobe courtyard, timber longhouse, lake pavilion, terrace villa, redwood hall, heritage row, sawtooth factory, prairie barn and frontier homestead.
- Applies destination-specific footprint and height scaling before placement so road clearance and inter-building spacing use the enlarged authored envelopes.
- Adds style-specific upper volumes, wings, columns, roof monitors and supports through the existing instanced static-box batcher and local building orientation transform.
- Regression tests cover unique massing profiles, per-destination footprint variation and batched geometry emission. Browser visual review and target-PC instance/CPU/GPU profiling remain required.


## Build 551 — road-surface startup entrypoint cache refresh

- Build 534 corrected the source-order temporal-dead-zone in the road ribbon loop and its exact merged mainline later deployed successfully.
- The hotfix did not change the stable main.js URL in either HTML entrypoint. Add a new cache token to both open-world and classic-race entrypoints so clients cannot keep reusing a previously cached pre-fix main module.
- Add regression coverage that both entrypoints request the refreshed main.js URL. This is a delivery/cache safeguard; it does not replace the Build 534 source-order test.


## Build 551 — engineered bridge portal trusses

- Adds destination-accented shallow truss chords, vertical webs and mirrored diagonal braces to the existing overhead bridge portals.
- Every new member is generated from the existing bridge plan and constrained above the declared 5.2 m vehicle clearance; existing pier colliders and support offsets remain authoritative.
- Geometry is emitted through the existing static scenery box batch path, with no per-frame update, new collision body or extra material family beyond shared steel/accent materials.
- Regression tests cover deterministic geometry, finite dimensions, invalid bridge rejection, clearance and runtime integration. Browser visual inspection and target-PC draw-call/frame-time profiling remain required.


## Build 540 — destination mountain ecology

- Eleven destination profiles now control conifer, broadleaf and scrub populations, mountain meadow grass/flower density, and regional foliage palettes.
- The existing road-clearance filters, terrain-following placement, wind paths and cell-based instancing are retained.
- Exact-head full regression validation passed on `80c93205ed91e93aac5085eb6dbcb6fcfc2e94f5`; browser inspection and target-PC vegetation memory/frame-time profiling remain pending.


## Build 552 — visibility sweep coalescing and PC GPU timer diagnostics

- Coalesces redundant full vegetation-visibility sweeps while stationary or within 12 m of the last completed sweep, with a 120 ms maximum refresh interval. A non-zero round-robin cursor always bypasses the gate, so unfinished passes continue and cannot starve.
- Resets visibility gate state on world rebuild and exposes the gate's timing/movement policy through deterministic unit tests.
- Extends the asynchronous PC GPU timer with immutable lifecycle/sample diagnostics: pending/capacity, completed/skipped/invalid samples, disjoint events, support/disposal and last completed GPU time.
- Adds the GPU timing snapshot to the existing runtime QA snapshot without issuing extra GPU queries. This is instrumentation, not a hardware benchmark; target-PC CPU/GPU measurements remain outstanding.


## Build 562 — core-world-first startup and boot-failure preservation

- Reorders boot so `buildWorld()` and the simulation clock are established before optional UI binding, garage-studio rendering or simulation-bot UI setup.
- Binds both launch controls independently and exactly once, so partial UI setup cannot leave Start unbound.
- Replaces the generic not-ready message with missing-resource, boot-stage and original boot-error details; exposes world readiness in the runtime snapshot.
- Adds regression coverage for boot ordering, exactly-once launch binding and preserved boot failure details; refreshes both HTML entrypoint cache keys.


## Build 563 — destination-specific landforms with startup recovery preserved

- Rebase eleven authored macro landform samplers onto the latest mainline after the Build 562 core-world-first startup recovery.
- Add glaciated valley, marine cliffs, incised canyon, old-growth ridges, glacial highlands, sunset dunes, forested ridges, river terraces, reclaimed harbour, rolling prairie and alpine frontier height signatures.
- Apply each destination's profile before road-clearance fade, grade limiting, detail relief and sub-grid microrelief.
- Enforce final sampled height against interpolated road distance after microrelief. The initial landform run measured 0.272 m/m versus the 0.18 limit; the final clamp prevents detail from violating the roadside grade envelope.
- Preserve the 10 km world, 256/128/64/32 LOD ladder, exact grid continuity and shared player/terrain height sampler.


## Build 565 — spatially hashed roadside geology placement

- Replace the O(accepted-rocks × candidates) all-rock scan with deterministic 2D spatial-hash neighbour checks while preserving the original candidate sort and greedy acceptance order.
- Keep the exact minimum centre spacing and outcrop placement results; expose candidate count, spacing checks and hash cell size for profiling.
- Fix the zero-budget edge case so maxCount=0 cannot accept the first candidate.
- Add dense-road regression coverage for spacing invariants, bounded local checks and zero-budget behavior.


## Build 565 — mountain profile startup scope repair

- The mountain profile was declared as a nested `const` inside map-specific setup but read later by mountain belt, exposed-rock and cliff mesh construction outside that lexical block. This could abort `buildWorld()` with `Can't find variable: mountainProfile`.
- Move the profile binding to `buildWorld()` scope and assign it before mountain plan generation. Preserve the selected destination profile and all existing mountain geometry.
- Add a regression test for scope ownership and assignment-before-use; refresh both entrypoint cache URLs. Browser launch confirmation and target-PC visual/performance review remain required.


## Build 566 — road-surface elevation initialization hardening

- Move the road-surface elevation profile calculation out of the road-path loop into the parent `buildWorld()` scope, before iteration begins.
- Rename the binding to `roadSurfaceElevation` at every consumer, eliminating the previously reported `roadSurfaceLevels` identifier and avoiding any lexical shadow/TDZ ambiguity.
- Add a strict regression asserting declaration-before-loop and all four ribbon consumers use the parent-scope binding. Refresh both HTML entrypoint cache URLs.
- Exact-head regression and exact merged-commit Pages deployment required; user confirmation is still needed to verify live startup.


## Build 566 — roadside-grade continuity and geology QA hardening

- Build 563's destination landforms remain authoritative. Add bounded ring-queue relaxation to the shared apron vertex grid, constraining each horizontal/vertical edge to `maxRoadsideGrade * gridStep / sqrt(2)`; mesh positions and the shared physics/terrain sampler consume the same relaxed values.
- Keep the wider Build 563 roadside transitions and sub-grid microrelief behaviour; do not replace the pointwise road-distance envelope or reintroduce the stale exact-distance-per-query branch.
- Harden the Build 565 roadside-geology spacing regression with a denser minimum-spacing scenario that reliably exercises rejected candidates and spatial-hash neighbour checks. The empty-plan test verifies the extended telemetry shape.
- Research: [NVIDIA GPU Gems 3 — procedural terrain and domain warping](https://developer.nvidia.com/gpugems/gpugems3/part-i-geometry/chapter-1-generating-complex-procedural-terrains-using-gpu), [Cesium — deterministic multi-octave noise across LOD](https://cesium.com/blog/2017/11/17/procedural-terrain-generation-with-noise-functions/), [Galin et al. 2019 — terrain modelling review](https://www.cs.purdue.edu/cgvlab/www/resources/papers/Galin-Computer_Graphics_Forum-2019-A_Review_of_Digital_Terrain_Modeling.pdf), [GDC/Frostbite terrain layers](https://www.youtube.com/watch?v=tBXzyoK4GvE).
- Selection: keep deterministic multi-scale noise/domain warping in runtime sampling; reserve expensive physical hydraulic erosion for offline baking; later bind slope/curvature/altitude masks to biome materials and ecology. Target-PC build-time/VRAM/frame-time measurements remain outstanding.


## Build 568 — road-band roadside grade relaxation

- Apply deterministic queue-based slope relaxation only in a bounded road influence band: strict 48% of configured grade near the road, smoothly transitioning to a permissive 3 m/m outside the 220–320 m band. This avoids globally flattening distant mountain profiles.
- Expand the road spatial-index query margin and cached road-distance cap to cover the relaxation band. Clamp rendered grid vertices and arbitrary shared terrain samples against the same conservative exact road-envelope budget after microrelief.
- Preserve the eleven destination-authored landforms and expose `gradeRelaxationUpdateCount`. Regression coverage checks strict sampled grade, rendered vertex envelope, adjacent-grid edge continuity and mountain relief preservation.
- Build-time and temporary-memory costs require target-PC profiling; no hardware benchmark is claimed.


## Build 568 — deterministic domain-warped fBm landforms

- Adds deterministic integer-hash value noise, three normalized fBm octaves and low-frequency domain warping to all eleven destination landform profiles.
- Preserves destination-authored macro silhouettes while adding a subtle bounded texture residual (±0.035); sampling is pure in world coordinates and independent of camera/LOD state.
- Keeps the current mainline road-band grade relaxation unchanged: strict near-road slope limits blend outward while distant mountains/canyon relief retain their authored profiles.
- Adds tests for deterministic output, [0,1] bounds, local continuity, multi-octave contribution and invalid frequency/octave budgets. Entry-point and nested-module cache keys are refreshed.
- Technique basis: multi-scale noise/domain warping (NVIDIA GPU Gems 3), deterministic noise across LOD (Cesium), and offline rather than per-frame hydraulic erosion (Galin et al. 2019). Target-PC world-build CPU time and memory/VRAM remain unbenchmarked.


## Build 569 — world-readiness gate hotfix

- Root cause of `Driving world unavailable at world-ready; missing: , , .`: the launch and runtime diagnostic checks used one conditional spread followed by three nested conditional arrays. Even with scene, renderer, player vehicle and simulation clock present, `missing.length` remained three, so launch always rejected the world. Joining the empty arrays produced the blank comma entries.
- Added one pure `getWorldReadinessSnapshot` helper and use it for both the launch gate and runtime telemetry. It filters the four stable resource names and requires explicit `worldReady` confirmation; genuinely missing core resources still block launch.
- Added tests for full readiness, real missing resources, no phantom empty entries and pre-confirmation gating. Refreshed both entrypoint cache keys. Full exact-head regression and Pages deployment are required before release.


## Build 567 — autonomous map-wide QA fleet

- Integrates the isolated fleet scheduler into successful game boot: 200 logical test cars per destination across all eleven maps (2,200 agents total), with lazy engine creation and no shared player-engine references.
- Uses the production `MacroDriftEngine`, route geometry colliders, deterministic route-following and periodic off-road excursions. Per-agent telemetry records finite-state faults, route coverage, off-road steps, collisions, drift samples, damage, maximum deviation/speed and recovery count.
- Time-slices 2 agents per idle callback during active driving (8 on desktop while in menus/idle) with a 1.5/4 ms soft wall-time budget; mobile uses the smaller step budget. Fleet work is scheduled during browser idle time and stops on pagehide.
- Persists versioned agent pose/progress and coverage checkpoints in browser local storage with the existing primary/backup recovery store. No server persistence is claimed; quota/permission failures remain visible in the runtime snapshot.
- Adds runtime tests for 2,200-agent provisioning, lazy allocation, active-session isolation, time-sliced scheduling, checkpoint recovery and real-engine finite telemetry. Target-PC CPU/VRAM/frame-time impact still requires hardware profiling.


## Build 570 — adaptive QA fleet frame-pressure governor

- Adds a per-idle-tick step-budget callback to the fleet runtime and reports the chosen budget in its diagnostic snapshot.
- Desktop retains 2 agents per tick during active driving and up to 8 while idle, bounded by the existing 4 ms scheduler budget. Mobile reduces to one agent when its measured average frame time exceeds 24 ms; otherwise it uses the existing two-agent ceiling and 1.5 ms budget.
- The governor changes only QA scheduling, never player physics timestep or vehicle simulation. Invalid callback results are clamped to a safe minimum/maximum and callback failures fall back to the default budget.
- Regression tests cover active/idle budgets, pressure throttling, and snapshot visibility. Target-device frame pacing still requires hardware profiling.


## Build 571 — diverse autonomous driving and exploration swarm

- Replace the previous sparse periodic excursion with six deterministic handling profiles distributed round-robin across every destination: line-follow, high-speed, drift-entry, off-road-probe, road-shoulder and slalom.
- Keep the existing 200 agents per map (2,200 total), isolated production physics engines, round-robin fairness, idle-time scheduling, adaptive frame-pressure budget, collision bounds, recovery logic and checkpoint persistence.
- Off-road and shoulder profiles run controlled, periodic lateral probes; drift-entry agents exercise handbrake cornering; high-speed agents stress straights and braking; slalom agents test alternating lateral transitions.
- Export the active profile in immutable per-agent telemetry and add runtime regression coverage proving all six profiles are represented without finite-state faults.
- Refresh the nested fleet-runtime module URL, main-module import URL and both HTML entrypoint cache tokens. Exact-head CI and Pages deployment are required; target-PC CPU/GPU impact and browser-visible behaviour still require hardware validation.


## Build 572 — open-world-only QA fleet lifecycle

- The 2,200-agent route QA fleet starts/resumes only in open-world mode and stops scheduling immediately when race mode is selected. Mode changes and initial boot share the same lifecycle helper; adaptive time budgets, checkpoint persistence and pagehide cleanup remain intact.
- Route-corridor and nearby excursion telemetry is explicitly not described as complete 10 km × 10 km vehicle traversal or full generated-collider coverage.

## Build 573 — deterministic full-world terrain survey swarm

- Each destination's 200-agent route fleet also distributes a deterministic serpentine biome survey across the full 10 km × 10 km envelope: 41 × 41 = 1,681 sample cells at 250 m spacing.
- Every agent receives a distinct survey lane through the grid. After nine complete per-map agent sweeps, the fleet has sampled all 1,681 cells; survey cells are tracked separately from physical route-corridor coverage and persist in the existing checkpoint coverage arrays.
- Each survey point records destination landform identity, a biome-envelope height estimate, a local slope estimate from four neighbouring probes, and the authored ground-surface tile. Survey data is exposed through sanitized per-agent telemetry and per-map coverage summaries.
- Scope boundary: biome-envelope height/slope probes are deterministic analytical estimates, not the exact rendered apron/mountain heightfield, not a physical car traversal and not a generated scenery/settlement collision test. Those require a separate exact-heightfield/collider harness and target-browser validation.
- Survey planning is lazy per map, uses the existing 4 ms desktop / 1.5 ms mobile idle budget and does not share player physics. The existing 2,200-agent fleet cardinality and six handling profiles are unchanged.
- Add unit tests for grid coverage/order, grade/surface sampling, invalid data and full 1,681-cell runtime convergence. Exact-head regression and Pages deployment required; target-PC CPU/frame-time profiling remains outstanding.


## Build 574 — crossing-aware regional road topology audit

- The road graph audit now detects at-grade segment intersections in addition to explicit endpoint joins. X crossings and endpoint-to-interior T junctions merge the intersecting road components.
- Reports separate endpoint junctions from interior intersections and expose intersecting segment-pair and broad-phase check counts.
- The eleven-destination generated-road regression requires zero malformed segments and one connected component per map. Disconnected road islands become a hard regression.
- Road records currently lack vertical layer metadata; every geometric crossing is therefore treated as at-grade. Bridge/tunnel topology needs explicit elevation/layer semantics before it can be excluded from connectivity.
- This audit is a topology correction, not proof of physical traversal or visual junction quality; road mesh joins and runtime vehicle behaviour still need browser validation.


## Build 575 — eleven-map road/terrain continuity regression

- Extend the existing full-scale, all-destination landscape-apron integration test to run the production road-grade, road-surface-clearance and road-corridor audits against each generated map's same authoritative `terrain.heightAt` sampler.
- Require zero wheel-path longitudinal-grade/crossfall violations, zero road-layer clearance violations, and a maximum sampled roadside lateral grade no greater than 0.35 across every road segment on all eleven destinations.
- This closes a coverage gap: the previous suite checked terrain-road flatness at sampled road centres but did not run the three runtime audit contracts together across every generated road network.
- The test validates deterministic source geometry and sampler integration, not browser-visible road appearance, suspension feel, or target-PC performance.


## Build 578 — surface-aware autonomous driving swarm

- Each isolated QA car now receives the destination's deterministic 500 m terrain-surface sampler through the engine's existing `surfaceAt` interface. The map's authored off-road material is the fallback, and each wheel contact resolves the local procedural tile material (grass, dirt, gravel, rock, sand, mud, asphalt/concrete, etc.).
- Per-agent telemetry records the sampled ground material at the vehicle and the set/count of wheel-contact surface types when available. The existing 200-agent-per-map fleet, six driving profiles, 10 km biome survey, checkpoint persistence, adaptive idle scheduler and player-physics isolation remain intact.
- Regression checks exercise all eleven destination fallbacks and validate that each QA engine receives a finite, recognized spatial surface sampler. This closes the previous rubber-only QA traction blind spot; it does not claim full-world physical traversal or target-PC profiling.


## Build 577 — live collision broadphase diagnostics

- Extend the static collision grid with counters for malformed segment/circle records and colliders routed to the global overflow lists because they exceed the per-collider cell budget.
- Add an immutable, on-demand stats snapshot reporting cell occupancy, local references, maximum bucket load, global overflow, skipped records, cell size and query count. Stats are computed only when diagnostics are requested, not in the frame loop.
- Expose the snapshot as `collisionBroadphase` in `window.__macroDriftRuntime.snapshot()`, allowing map rebuilds and collision-density regressions to be diagnosed without guessing from player behaviour.
- Add regression coverage for occupancy, overflow, invalid records, null grids and immutable output. Refresh collision-grid import and both entrypoint cache keys.
- Exact-head full regression and Pages deployment required. These are broadphase structure metrics, not proof of physical collision correctness or target-PC performance.


## Build 580 — shared open-world ground-contact sampler

- Extract player ground-contact composition into `src/openWorldGroundContact.js`: authoritative macro terrain height plus the existing deterministic surface-specific micro-height profile.
- Keep the macro sampler live through a callback because map generation replaces it during world rebuilds; keep the active-mode gate live so classic race never samples open-world macro terrain.
- Keep rendered terrain LOD on authoritative macro `apron.heightAt`. The subtle micro profile remains a tyre-contact/roughness signal rather than deforming the rendered regional mesh.
- Regression coverage verifies macro+micro composition, surface selection, dynamic sampler replacement, classic-mode isolation, invalid coordinates and main-engine wiring. Browser tyre feel and target-PC profiling remain separate validation requirements.


## Build 579 — regional map bulk-build and spatial QA

- The regional topology audit uses a deterministic 128 m spatial-hash broad phase instead of comparing every road pair. Expanded AABBs preserve endpoint-tolerance candidates; candidate pairs are deduplicated and sorted before exact segment tests. Segments spanning more than 64 cells use a long-segment fallback to avoid pathological hash fan-out.
- Diagnostics expose broad-phase candidate pairs, exact intersection checks and long-segment fallback count. Focused regressions cover a sparse 1,200-segment network and a 100 km segment crossing to verify both pruning and fallback correctness.
- Inner-district POI placement precomputes road centreline endpoints and AABBs once, then uses AABB lower bounds to skip exact point-to-segment checks that cannot beat the current nearest-road distance. Selection semantics remain exact; immutable `poiPlacementStats` report distance checks and the former naive upper bound.
- Added an integration regression that constructs all eleven actual destination geometries and checks valid road segments, connected road components, four inner POIs and the deterministic 2,025-site search.
- Grade separation remains a limitation: current road records do not carry bridge/tunnel layer metadata, so geometric crossings are treated as at-grade. Browser visual review and target-PC build-time/memory profiling remain required.


## Build 584 — live terrain and tyre-contact sampling in autonomous QA physics

- The selected destination's existing `setMapTerrainSampler()` callbacks now reach each isolated QA engine: `groundContactHeightAt` is passed as `terrainHeightAt` for four-wheel suspension contact, while the macro `heightAt` sampler is passed as `terrainGradeAt` for pitch/roll response.
- Per-agent telemetry records `terrainMacroHeightAtVehicle`, `terrainGroundContactHeightAtVehicle` and `terrainGroundContactOffsetAtVehicle`, distinguishing regional terrain from the surface-specific micro contact profile. These are separate from 41 × 41 survey sample fields and per-wheel material telemetry.
- Clearing the selected map's terrain samplers removes both exact physics callbacks on the next QA step while retaining the independent route/collision query behaviour. The player and QA fleet continue using separate engine instances.
- Tests verify callback identity, real function results, per-agent height/offset telemetry and clear-to-fallback behaviour. This is exact terrain response for the selected map only; off-road physical traversal across all eleven destinations and target-PC profiling remain outstanding.


## Build 587 — generated-road QA with live colliders and exact terrain contact

- QA agents follow deterministic route plans from every generated `buildOpenWorldGeometry(map).ribbons` entry. Closed ribbons loop; open connectors are driven in both directions. Distribute 200 agents per destination across the route hierarchy and use each ribbon's true width for lane keeping, off-road detection and recovery; persist route identity.
- Preserve compact route-rail collision geometry from `buildTrackGeometry(map)` and combine it with the selected destination's rendered static collision grid. QA uses an independent query cursor over shared immutable grid cells, with separate WeakMap dedupe state and query epoch so player query state is not mutated.
- The active destination's exact macro heightfield, tyre ground-contact height and surface sampler are bound to QA. The exact tyre-contact callback drives QA four-wheel suspension; the macro sampler drives terrain-grade response. Telemetry distinguishes rendered-ground samples from analytical biome fallback and rendered-world collision steps from route-only steps.
- Clear stale collision and terrain sampler bindings on each map rebuild. Only the currently built destination has live rendered-collider and exact rendered-ground QA at a time; the other ten continue generated-road and analytical terrain coverage until selected.
- Preserve six driving profiles, 2,200 logical agents, adaptive idle scheduling, checkpoints, surface-aware tyre physics and player-engine isolation. Tests cover route topology/assignment across all eleven destinations, exact tyre callback identity/values, independent collision queries, map binding/clearing and checkpoint continuity.
- Scope boundary: this does not claim simultaneous full-world physical traversal or target-PC performance. Browser collision feel and target-PC frame/VRAM profiling remain required.


## Build 582 — connected remote exploration and mixed-use settlements

- `src/openWorldRemoteTrailNetwork.js` adds eight remote scenic access trails and a continuous perimeter loop for each destination, joined to the regional arterial nodes.
- `src/openWorldSettlementFabric.js` adds a connected local street fabric to all eight outer settlements: one main street, two cross streets, one market lane and four gateways that terminate on the exact existing settlement perimeter loop.
- Each outer settlement receives four new district placements: residential, market, workshop and farmstead. The existing architecture planner creates the building clusters with destination-specific palettes, road-clearance placement and streamed LOD.
- The shared map geometry carries the same paths as rendered ribbons and road descriptors, so road rendering, terrain safety systems and QA route planning can use the same geometry.
- All-eleven-destination integration coverage is in `tests/openWorldMapExpansion.test.mjs`.


## Build 589 — remote landmark network and destination architecture

- Adds three deterministic landmark sites to every destination: a summit lookout, heritage arch and ridge observatory. Each has a dedicated access spur that begins at an exact sampled point on the continuous remote highland loop.
- Adds the access spurs to the shared road descriptors and ribbons, so road rendering, route topology, road safety and the generated-road QA planner consume the same geometry.
- Adds three landmark districts to the existing architecture input. The architecture planner emits one building per site with a destination palette and explicit landmark type; the renderer adds distinct lookout decks, heritage arches and observatory forms.
- Architecture remains within its planned building footprints, preserving the existing full-geometry collision and streamed LOD ownership. Landmark structures are static scenery; no per-frame update or independent physics simulation is introduced.
- `tests/openWorldLandmarkNetwork.test.mjs` covers validation, deterministic branch geometry, exact loop attachment, all-eleven-map road/ribbon integration, architecture output and geometry emission.
- Exact-head PR #1016 validation passed 1,523/1,523 tests with zero failures; merged commit `be8ec60abdb9fb2d10d332c8891ed89e5b092db8` was published successfully by Pages run #52933542238. Browser-visible silhouette review, collider traversal and target-PC frame/VRAM profiling remain separate gates.


## Build 590 — remote trail lookout discoveries integrated with landmark network

- Rebased the lookout feature on the current mainline containing the three remote landmark access branches, preserving the summit lookout, heritage arch and ridge observatory networks.
- Adds eight remote scenic pull-offs per destination, one beside each remote access trail. Existing three inner and eight settlement discovery IDs remain unchanged; eight named remote lookouts append as entries 12–19.
- Candidate search spans the full trail, both sides and multiple roadside offsets to avoid fixed-sample placement failures while preserving district and reserved-stop clearance.
- All nineteen stops flow through existing landmark/landscape/ecology/wildlife systems; guardrail/sign and plinth collision coverage is extended to all nineteen.
- Exact-head regression and browser/PC performance validation remain required before merge/release.


## Build 592 — remote lookout access aprons

- `src/openWorldRemoteLookoutAccessPads.js` derives a short perpendicular access apron from the exact trail anchor, trail width, chosen side and clearance gap stored on each remote lookout stop.
- Each apron is rendered as a small set of ground-height-sampled asphalt segments with edge strips, visually joining the remote access trail to the lookout deck without adding per-frame simulation or a separate vehicle engine.
- Tests cover deterministic apron geometry, valid clearance, all eight remote stops, and main-engine ground-sampler wiring. The mesh overlays existing terrain; it is not a new authoritative route ribbon or a separately registered road network.
- Browser review of slope fit and wheel contact across all eight lookouts remains required; target-PC CPU/GPU profiling remains outstanding.


## Build 593 — remote trail reflective delineators

- `src/openWorldRemoteTrailReflectors.js` selects all eight remote scenic access trails and derives paired reflective edge posts at deterministic intervals, separate from the existing regional-road reflector selection.
- Remote markers use an independent bounded instancing budget and are merged into the existing reflector batches. Their static post footprints are added to the existing collision proxy set; no per-post physics or frame-loop update is introduced.
- All-eleven-destination tests verify that each remote trail receives markers on both sides, deterministic placement, bounded counts and matching collision proxies. Night visibility and target-PC GPU/CPU costs still need browser/hardware review.


## Build 595 — deterministic MSP chunk lifecycle

- src/mspChunkLifecycle.js provides a deterministic state machine for streamed chunk ownership: queued, loading, resident, unloading and removed.
- Per-tick load/unload budgets and a hard active/resident capacity bound work. Queue order is priority, distance and stable chunk key.
- Monotonic operation tokens reject stale asynchronous completions. Dependency pins prevent active gameplay resources from being unloaded; requests renewed during unload are queued for a fresh generation after release.
- tests/mspChunkLifecycle.test.mjs covers ordering, capacity, cancellation, stale completion, pin/unpin, unload/reload races, immutable snapshots and invalid input.
- Build 599 integrates the scheduler with regional terrain LOD mesh generations through `src/mspTerrainLodLifecycle.js`. The scheduler tracks lifecycle state while `applyTerrainChunk` retains Three.js mesh and GPU-resource ownership. Roads, architecture, vegetation, collision and asset disposal remain separate integration stages.


## Build 594 — terrain-following road reflectors

- Every visible road delineator now samples `sampleOpenWorldGroundHeight(post.x, post.z)` and positions its post base and reflective face relative to that exact active terrain/contact height instead of assuming a flat zero-height road.
- This applies to both regional and remote-trail reflector batches while preserving their existing instanced rendering and shared horizontal collision proxies.
- Main-scope regression asserts the live ground sampler and both height offsets. Browser inspection on steep road grades and target-PC rendering/performance remain required.


## Build 595 — remote lookout access route integration

- `src/openWorldRemoteLookoutAccessRoutes.js` derives eight 5.8 m drivable connectors per destination from each remote trail centreline to its lookout deck (88 connectors across eleven maps).
- The connectors are inserted into both the authoritative road descriptors and ribbon graph. The road renderer, terrain road-envelope system, lane markings, roadside infrastructure, ambient traffic and autonomous route QA consume the same route geometry.
- Scenic discovery placement now runs once inside `buildOpenWorldGeometry`. The main renderer consumes the shared nineteen-stop plan instead of independently rebuilding a second plan.
- Regression tests cover exact endpoints, route/road descriptor parity, malformed and duplicate geometry, and all-eleven-map integration.
- Browser traversal and target-PC performance profiling remain pending.


## MSP world foundations — Build 598

- `src/mspWorldFoundation.js` derives the eleven-map catalogue from the existing `MAPS` registry; it does not create a competing destination registry.
- World units are metres. X is east-positive, Z is north-negative, Y is elevation/up, and the authored map centre is the origin.
- Signed chunk coordinates create stable `mapId:chunkX:chunkZ` identities, deterministic bounds, eight neighbour keys and layer-specific 32-bit seeds.
- 64 m, 128 m, 256 m and 500 m are exposed as benchmark candidates. 128 m remains experimental; existing 500 m terrain planning tiles are retained.
- The isolated QA runtime consumes the shared 10 km envelope and 500 m terrain-tile configuration and adds deterministic chunk identity to each agent telemetry sample. This does not yet implement streamed chunk lifecycle or prove target-PC performance.


## Build 599 — MSP terrain LOD lifecycle integration

- `src/mspTerrainLodLifecycle.js` connects the deterministic MSP chunk lifecycle scheduler to the existing 100 regional terrain LOD meshes per destination.
- Each active mesh has a stable `mapId:terrain:chunkId:lod:level` key. Replacement generations load before their prior resident versions are released, with two spare resident slots alongside the 100 active chunks.
- Existing terrain LOD geometry generation remains capped at two replacements per physics tick. The established `applyTerrainChunk` callback retains Three.js mesh and GPU-resource ownership and disposes replaced geometry; the scheduler owns state/tokens, not GPU payloads.
- Read-only diagnostics expose resident/loading/unloading counts. Tests cover initial residency, replacement ordering, failed replacement rollback and invalid capacity.
- This is terrain LOD generation lifecycle management, not player-distance chunk streaming. Other world layers and full disposal ownership remain future integration stages.


## Build 600 — spatially stable terrain LOD generations

- Terrain LOD lifecycle keys derive signed world coordinates from the shared MSP spatial contract and append terrain layer plus LOD generation identity; transient array indices are not spatial identity.
- The Three.js mesh owner returns a disposer for the previous geometry. The lifecycle adapter invokes it only after the previous resident generation is released.
- The existing 1,000 m terrain LOD mesh chunks and two-spare transition capacity remain unchanged. The separate 128 m world-chunk candidate remains experimental.

## Build 601 — deterministic MSP road graph foundation

- src/mspRoadGraph.js derives a navigation graph from existing road centreline segments without replacing authored geometry.
- Endpoint clustering and spatial-hash intersection splitting create shared nodes for at-grade X/T junctions. Edges retain road kind, width, source index and geometric length.
- Immutable diagnostics include connected components, isolated nodes, intersections, total length and per-kind edge counts. Nearest-node lookup and Dijkstra routing support distance or a baseline width-derived time cost.
- Scope boundary: the graph is not yet wired into the in-game minimap, traffic, player navigation or autonomous QA route selection.

## Build 602 — MSP road graph runtime integration

- The selected open-world destination now builds the shared MSP road graph from its generated road centreline segments.
- Runtime diagnostics expose immutable graph topology and connected-component metrics, plus the graph construction duration.
- This is runtime graph construction and telemetry only. The in-game minimap, traffic, player navigation and autonomous QA route assignment are not yet graph-driven. Startup cost still requires representative-PC profiling.

## Imported destination catalogue and regression audit — 31 Dec 2026

- The selectable open-world catalogue is now the seven imported destination IDs in `IMPORTED_MAPS`: Big Sur and six distinct Waikiki source models. Legacy `MAPS` entries remain internal generation templates where explicitly referenced; they are not the player-facing catalogue.
- Imported heightfields are sampled through the selected map's terrain adapter and blended into the generated apron/road environment. This is not yet a complete native 3MF mesh import: source object meshes, layer-specific material reconstruction and detailed collision conversion remain separate asset-pipeline work.
- Persisted preferences are validated against `ACTIVE_MAPS` before startup; unknown legacy IDs fall back to the first imported destination. Critical map-card handlers bind independently of optional UI setup and guard against duplicate registration.
- The full Node regression suite currently contains 1,579 tests. The latest failed run exposed one stale assertion in `tests/engine.test.mjs` that still required the pre-import preference expression. That assertion has been updated to check the current validated-catalogue contract. The follow-up run for commit `7221f5b1e4376274b7a19439b9797df0c2c3f29d` is pending; no passing result is claimed until Actions completes.
- Audit boundary: syntax checks and deterministic unit/integration tests cannot prove browser rendering, map-card interaction on device, memory stability, or target-PC frame times. Those require a published build and browser/hardware profiling. Avoid broad refactors without profiling evidence; preserve the existing vehicle physics and resource-ownership contracts.


## Build 603 — resilient vehicle asset startup fallback

- A failed or rejected original vehicle GLB load no longer hard-blocks the driving session. The complete procedural chassis produced by `makeCar()` remains intact until the supplied GLB has passed its runtime validation and is mounted.
- Startup records the original asset failure on `car.userData.referenceModelFallbackReason`, writes the detailed failure to the console, and informs the player that the backup vehicle is active. Successful GLB preparation clears the fallback marker.
- Promise rejections are normalized into the same diagnostic result path as handled HTTP/GLB failures. Vehicle loading still remains awaited before launch, preventing a late GLB from replacing the player model after driving begins. The live runtime snapshot exposes the selected vehicle's full load status and fallback reason for diagnosis.
- Regression coverage asserts that failed/rejected GLB delivery cannot prevent race reset and gameplay entry. This is a resilience fix, not proof that the remote GLB delivery issue is solved; the next deployment must be checked for the exact vehicle asset URLs and all four release assets.


## Build 604 — device-aware player vehicle asset selection

- Fixed the player vehicle loader call, which was hard-coded to `mobileOptimized:false` even though the deployment pipeline generated and verified four reduced mobile GLBs. The runtime now passes the detected `mobileGraphics` capability to the loader.
- iPhone/iPad/Android clients now request the generated per-vehicle mobile LOD and its manifest; desktop clients continue to request the untouched full-resolution GLBs. The existing fallback to the original model remains if a mobile LOD is unavailable.
- This directly addresses an avoidable mobile memory/network load: before the fix, mobile clients downloaded full-resolution source files (20.6–43.9 MB each) despite having smaller LODs available (8.4–16.7 MB in the latest successful build). This is not a PC visual-quality downgrade.
- Regression coverage guards the device-aware loader argument. The exact Pages deployment must still be checked before calling the fix published; mobile browser runtime should confirm successful GLB loading.


## Build 606 — mountain-range profile validation guard

- Fixed a core-world startup failure at the distant mountain range generator. Destination relief and regional peak-width values are now checked for finite numeric values and clamped to the generator's documented supported ranges before the plan is created.
- Invalid or missing destination metadata now falls back to a conservative, valid relief and width profile instead of aborting all world construction. Valid destination profiles retain their authored mountain silhouette settings.
- Added regression coverage for the finite-value guards, range clamps, and the guarded mountain-plan call. This is a targeted startup guard; actual browser startup and all-map switching still require runtime verification after Pages deployment.


## Build 607 — installable mobile web app

- Added a standards-based web app manifest with standalone display, landscape orientation, game metadata, and 192/512 SVG app icons.
- Added iOS home-screen metadata and app icon references to both the main and classic game entrypoints. On iPhone/iPad, the supported install path is Safari → Share → Add to Home Screen; Android browsers can offer Install app.
- Added a same-origin service worker that caches the lightweight application shell and versioned JS/CSS/JSON/SVG assets. Large GLB/GLTF/3MF/ZIP and media files deliberately remain network-backed to avoid unexpectedly consuming mobile storage.
- Offline support is therefore limited to the cached shell and assets; the full 3D game still requires network access for uncached world and vehicle binaries and external Three.js dependencies. This is an installable web app, not a signed native App Store/Play Store package.
- The app is updated by the normal GitHub Pages deployment. Existing installs receive new app code after the service worker refreshes; no separate manual package download is required.


## Build 608 — imported map asset transform audit

- Earlier inspection incorrectly concluded that the GLBs contained per-node coordinate transforms. A direct read of the GLB JSON and POSITION accessor bounds shows the source vertices remain millimetre-scale and Z-up, with no node rotation or scale matrices. The loader therefore needs an explicit root transform.
- The imported Roads and Paths & Trails meshes are still visual-only (physicsLinked:false). The active driving road graph and collision system continue to use generated routes, so imported road networks are not yet physically drivable. This remains a known integration gap, not a deployment-asset absence.


## Build 609 — stable map switching, visible fallback vehicle and overlay isolation

- Map-card taps now update only the pending destination and preference; they no longer rebuild the entire world, reset the car or clear race progress. The world is rebuilt once when the player starts/resumes after choosing a different destination. The resume control identifies when a map reload is required.
- Restored a visible procedural fallback vehicle: painted chassis, hood, cabin/glazing, lighting details, tyres and rims. The original GLB loader hides these fallback meshes only after a validated supplied vehicle is mounted. If the network/GLB fails, the player still has a visible car rather than an empty physics rig.
- Restored imported 3MF source meshes as renderable layers. The runtime transform and height/road alignment remain subject to map-by-map verification; source roads and trails are not yet authoritative physics surfaces.
- Added regression contracts for no-rebuild map selection, deferred map switching, overlay isolation and visible vehicle fallback. Full browser visual verification is still required on the deployed build.


## Build 610 — source-coordinate transform correction

- Inspected the GLB binary JSON and vertex accessor bounds from the packaged Waikiki 03 asset. Its horizontal source footprint is approximately 160 × 106.64 source units and elevation is stored on source Z; no node-level rotation or scale is present.
- Applied the documented 6.25 metre-per-source-unit scale and a -90° X rotation at the imported scene root, converting source millimetres/Z-up coordinates into metre-scale/Y-up game coordinates before rendering and layer diagnostics.
- Added regression coverage for both transform operations and updated the imported-map handoff. This fixes the asset coordinate mismatch but does not certify terrain overlap, road alignment, or tyre-contact physics; those remain separate validation gates.


## Build 611 — device-aware vehicle reloads

- Corrected the live garage vehicle-swap path and stale-load retry path to pass the active device profile into the original GLB loader. Previously, these two paths forced full-resolution GLBs even on mobile, while initial world construction correctly selected the generated mobile LODs.
- Mobile swaps and retries now retain the optimized per-vehicle LOD; PC continues to load the full-resolution supplied GLB. This preserves PC hero-asset quality and reduces avoidable mobile download and memory pressure.
- Added regression coverage for both the garage swap and launch retry call sites, and cache-busted the vehicle-loader module import. This addresses a concrete mobile-only inconsistency; it does not by itself prove successful browser rendering or resolve any remaining PC-side GLB failures.

## Build 604 — Failed imported-vehicle host cleanup

- Hardened the original-GLB failure path in `src/referenceVehicleModels.js`: cleanup now removes a failed model from its actual parent (normally the `bodywork` host), rather than only attempting removal when the model is a direct child of the chassis.
- This closes a lifecycle leak where a failure after model mounting could leave an orphaned imported GLB attached to bodywork and visible during a later retry.
- Added a source-level regression assertion in `tests/referenceVehicleModels.test.mjs` for actual-parent removal and against the former chassis-only cleanup.
- Validation is pending on the exact main-branch deployment workflow for commit `ef50f3fc1cec2708e4c979da2760ca2995189dd3`; do not treat this fix as deployed until that run succeeds.


## Build 612 — isolated imported-vehicle resource ownership

- Fixed a cached-GLTF lifecycle hazard: Three.js `Object3D.clone(true)` duplicates the hierarchy but normally shares mesh geometry and material references with the cached source scene. Vehicle cleanup disposes mounted resources, so later garage swaps or retries could inherit disposed cached materials.
- Original GLB preparation now clones mesh geometry and each material (including material arrays) per mounted vehicle. Embedded GLB texture maps and authored material parameters remain assigned; the cached source material is not mutated or disposed by an individual vehicle instance.
- Updated the regression contract to assert per-instance material ownership, retained embedded maps and unchanged cached source material. Full workflow validation and exact-commit Pages deployment remain required.


## Build 613 — original vehicle runtime diagnostics

- Expanded `window.__macroDriftRuntime.snapshot().vehicleAsset` to expose the selected vehicle ID, load status, exact loader error, fallback reason, measured fitted dimensions and full asset/runtime diagnostics. This makes HTTP, parse, fit and wheel-recovery failures inspectable from the browser console instead of collapsing into a generic backup-vehicle toast.
- The player-facing fallback toast now points to runtime diagnostics; it still preserves the complete drivable procedural fallback and does not block session startup.
- Added a regression contract for the exposed diagnostic payload and fallback notice. Browser-level asset rendering remains a separate validation requirement.


## Build 614 — browser cache invalidation for vehicle fixes

- Bumped the `referenceVehicleModels.js` import URL for the per-instance geometry/material ownership fix, preventing a cached pre-Build-612 module from being reused.
- Bumped the main entry module URL for Build 613 runtime diagnostics and Build 614. This is important because the service worker fetches scripts network-first but browsers can still reuse an unchanged module URL from their HTTP/module cache.
- Added regression assertions for both cache-busting tokens.


## Build 615 — post-deployment original vehicle asset verification

- The Pages workflow now runs the existing HTTP delivery verifier after deployment against the exact deployment URL. It fetches all four original GLBs and checks GLB v2 structure, exact byte sizes and pinned SHA-256 digests.
- A successful deployment alone is no longer treated as proof that the original cars are actually reachable; the workflow fails visibly if any vehicle binary is missing, truncated, or mismatched at the published origin.


## Rebuild programme — stable runtime foundation (2026-12-31)

- Rebuild branch: `rebuild/stable-runtime-foundation`, based on main `91f14189f45360575578a68a9ac1a4066cabeb97`.
- Preservation boundary: do not replace or regenerate the four original vehicle GLBs, the existing `MacroDriftEngine` physics model and its handling modules, or the nine imported map assets/heightfields. These remain protected domain systems while orchestration, lifecycle, UI integration and delivery are rebuilt around them.
- First refactor: `src/runtimeBootSequence.js` provides ordered startup stages, fail-fast critical world construction, and isolated optional UI/garage/QA stages. `src/main.js` delegates boot sequencing to this coordinator instead of embedding nested startup try/catch blocks.
- Corrected a literal escaped newline in the document head of `index.html`, restoring a real line break before the web-app manifest link.
- This is the first foundation slice, not completion of the rebuild. Follow-on slices must progressively separate runtime state, world construction, vehicle presentation, input/session lifecycle, simulation stepping and rendering without changing protected physics/map contracts. Each slice requires integration tests and exact-head deployment validation.


## Rebuild slice — imported map heightfield boundary

- Extracted the nine imported destination heightfield registrations and the road-aware bilinear elevation sampler from `src/main.js` into `src/importedMapHeightfields.js`.
- Preserved all nine source arrays, elevation ranges, 1 km map width, destination-specific depth, 6.25 vertical scale, interpolation and 34 m / 96 m road-corridor fade. No map data or physics behaviour is intentionally changed.
- Added direct regression coverage for all nine map identities, square source grids, finite in-bounds sampling, out-of-bounds rejection and road-aligned elevation suppression.


## Rebuild slice — road-aligned imported elevation correction

- The first full suite caught a real sampler projection error: the road-segment dot product was normalized by the square of the full segment length although the projection vector stores half-length components. This misplaced the closest point along the segment and left terrain elevation active at the road centre.
- Corrected normalization to the squared magnitude of the actual half-segment vector. The road-centre sample is now asserted equal to the natural heightfield sample multiplied by the zero road-corridor fade (zero), while the unmodified terrain sample remains positive.


## Rebuild slice — animation-frame lifecycle boundary

- Extracted requestAnimationFrame scheduling and frame-delta normalization from the monolithic game loop into `src/runtimeFrameScheduler.js`.
- `src/main.js` now supplies the existing simulation/render callback to the scheduler. The scheduler owns single-start protection, generation-guarded next-frame scheduling, a 50 ms delta cap, invalid-delta rejection and a stop lifecycle. Stop/restart invalidates queued callbacks from the previous generation.
- Existing physics stepping, vehicle state updates, map streaming, camera, audio and renderer code remain in the game callback and are not rewritten by this extraction.
- Added deterministic fake-frame regression tests for single-start behaviour, delta clamping, stop semantics and invalid inputs.


## Rebuild slice — vehicle wheel presentation boundary

- Extracted wheel spin, steering articulation, suspension visual travel, brake glow and tail-lamp intensity updates into `src/vehicleWheelPresentation.js`.
- The adapter consumes the existing `MacroDriftEngine` simulation snapshot and control state; it does not calculate or modify physics forces, suspension travel, tire state or vehicle handling.
- Added deterministic tests for physics-snapshot immutability, front-wheel steering, suspension offsets, axle-specific handbrake heat, service braking and invalid suspension snapshots.


## Rebuild slice — exact road-axis projection and source-scale protection

- Corrected road-segment projection to normalize against the full segment vector (twice the squared half-vector magnitude), so the road centre maps to the segment midpoint rather than its endpoint.
- Strengthened the imported heightfield regression to assert strong elevation suppression at the road centre while preserving the natural terrain sample away from roads.
- Wheel presentation now receives the exact existing `steerVisual` value from the main loop, preserving the original visual steering calculation without changing the physics snapshot.
- Imported 3MF map geometry remains loaded as source geometry with its existing root transform; this slice does not normalize, downscale, or replace map meshes. Source dimensions remain an explicit invariant for subsequent map-loader work.


## Rebuild slice — imported-map source transform contract

- Extracted the existing imported 3MF root transform into `src/importedMapAssetTransform.js` and made the source-to-world scale (6.25) an explicit invariant.
- The loader applies only the existing Z-up to Y-up rotation and the established 6.25 transform. It does not compute a bounding-box fit, scale against the viewport, or substitute preview dimensions.
- The transform adapter preserves the original root and child mesh/geometry references; it only applies the established root transform and records `autoFit: false` diagnostics.
- Added tests for the exact scale, axis conversion, geometry identity preservation, matrix update and invalid-root rejection. This guards against accidental downscaling in later world-loader rebuild work.


## Rebuild slice — imported-map asynchronous load lifecycle

- Extracted imported GLB request generation, stale-result rejection, disposal and error handling into `src/importedMapLoadLifecycle.js`.
- A late load from a previous map/scene generation is now disposed instead of attaching into the newly active world. Only a result whose generation and target scene are still current can be delivered.
- Loader callback errors and synchronous loader exceptions are isolated and reported through the existing startup diagnostics path.
- This lifecycle change does not alter source mesh data, imported map dimensions, the established 6.25 transform, the physics engine or vehicle assets.
- Added deterministic tests for stale loads, valid completion, explicit invalidation/disposal, loader errors and missing asset requests.

## Rebuild slice — imported destination loop topology

- Added a deterministic, closed destination itinerary for all nine imported map identities. Each destination has exactly one next and previous destination, and the final leg returns to the first destination.
- The itinerary is a separate topology layer from each map's local MSP road graph. It does not alter local road coordinates, source 3MF geometry, the established 6.25 source transform, terrain heightfields, vehicle assets or physics.
- The route order is Big Sur → Waikiki 01 → Waikiki 02 → Waikiki 03 → Waikiki 04 → Waikiki 05 → Waikiki 06 → Agumbe → Waikiki 07 → Big Sur.
- Added deterministic tests for closure, complete destination coverage, rotated starting points and invalid/unknown map IDs.
- This commit establishes and tests the destination-level loop graph. Seamless in-world boundary streaming and physical inter-map connector road geometry are still separate integration work; they are not claimed complete by this topology layer.

## Rebuild slice — full-scale destination loop connector roads

- Added inbound and outbound perimeter connector road paths for each of the nine imported destinations. Each destination's outbound gate points to the next destination in the closed loop; its inbound gate is paired with the previous destination.
- Connector paths begin at the existing regional outer-ring nodes and extend to a perimeter gate at 4,960 metres from the map origin. The road paths are fed through the existing open-world road/ribbon build, so they are part of the road data rather than decorative overlays.
- Connector roads retain the existing open-world metre scale and are included in the road graph/road surface build through the existing track-data pipeline. Original imported 3MF geometry and the established 6.25 asset transform remain untouched.
- The active world build now retains the current destination's inbound/outbound gate metadata for the next transition-controller integration.
- This slice builds the physical connector approaches and gate metadata. Runtime cross-map streaming/vehicle-preserving handoff is not yet implemented; no claim of seamless driving between separate loaded scenes is made.


## Rebuild slice — outbound loop-gate crossing detection

- Added a direction-aware outbound gate detector with approach radius, minimum movement, cooldown and reset semantics. Reverse or tangential movement does not trigger it.
- Integrated it into the live physics frame after the authoritative engine step, using the simulated vehicle position. Crossing events are recorded in runtime diagnostics and show the next destination name.
- This is a transition trigger only. It does not yet change map selection or reset the vehicle; asynchronous world preparation and safe vehicle-state transfer remain the next step.
- Corrected the connector-road regression assertion to match the actual returned destination-loop gate and regional-road properties.


## Rebuild slice — vehicle-preserving destination handoff primitive

- Added a validated handoff primitive for placing the existing player engine and vehicle at the next destination's inbound gate. It rotates the world-space velocity vector to the new inbound heading and offsets the spawn inward from the gate.
- The primitive mutates only world pose/velocity and grounded vertical state. It does not call engine reset and preserves powertrain, boost charge, tyre condition/temperature/pressure, brake temperature, damage, and other live engine state.
- Destination terrain elevation is validated before mutation, so invalid samples fail atomically. Tests cover state preservation, velocity rotation, terrain failure rollback and malformed inputs.
- This primitive is not yet called by the live gate event: seamless handoff still requires staged destination world preparation and an atomic scene/collision/terrain swap. Automatic map transitions are not claimed.


## Rebuild slice — staged destination transition coordinator

- Added a generation-safe coordinator for preparing destination world assets away from the active world, rejecting stale requests, and committing only through a synchronous atomic-swap callback.
- Superseded/cancelled preparations are disposed when their async result arrives. Preparation and commit failures leave the current world untouched and dispose staged resources. The coordinator rejects asynchronous commit callbacks because they can expose a partially swapped runtime.
- Added regression coverage for successful stage/commit, supersession, cancellation, preparation failure, commit failure, disposal and invalid map pairs.
- The coordinator is an infrastructure boundary only; it is not wired to the gate event until the runtime can actually stage a separate scene plus matching terrain/collision/QA resources. This avoids pretending a synchronous destructive buildWorld() is a safe seamless transition.


## Rebuild slice — explicit world-scene ownership

- Added `createWorldSceneScope` to track active and staged Three.js scenes under an idempotent ownership boundary. A staged scene can be adopted without replacing the active scene and can be discarded independently. Disposal routes through the existing `disposeSceneResources` traversal so shared geometry/material/texture rules remain intact.
- Integrated the scope into `buildWorld()`: the previous active scene is disposed through the scope before a replacement is created and adopted. Existing single-scene rebuild behavior is retained while explicit ownership is established for future staged destination scenes.
- Added regression tests for active/staged isolation, idempotent disposal, staged discard and complete teardown.
- Corrected the transition-coordinator malformed-pair test to await request rejection; the API is intentionally async.
- This does not yet stage the full world: camera, renderer post-processing, collision registries and terrain samplers still have global ownership. The scene scope is a prerequisite, not a completed seamless swap.


## Rebuild slice — staged scene activation contract

- Extended `createWorldSceneScope` with `activate(scene)`: only an owned scene can become active; activation updates the active pointer and disposes the previous scene through the existing deduplicated disposer. This provides the synchronous scene-commit primitive needed by the destination transition coordinator.
- Added tests for staged-scene activation, previous-scene teardown and rejection of unowned scenes. Updated main-scope regression assertions to verify the new explicit ownership integration instead of the old direct disposal call.
- Scene activation is not yet wired to live destination gates. The rest of the map state (terrain samplers, collision registries, lighting, post-processing and environment systems) remains globally owned and must be staged together before using this primitive in gameplay.


## Rebuild slice — per-world terrain bundle

- Added `createWorldTerrainBundle` as an explicit owner for the composed terrain-height query of a destination. It retains the existing imported-map/apron sampler and detailed mountain-belt sampler as inputs and returns their existing maximum-height composition; it does not resample, replace, resize or modify source heightfield arrays.
- Integrated the bundle into `buildWorld()`. The active terrain query now comes from the bundle, and the prior bundle is disposed when the current world is rebuilt. The bundle supports reverse-order, idempotent cleanup for resources supplied by future staged terrain preparation.
- Added tests for height composition, unavailable optional detail samples, invalid coordinates/contracts and deterministic resource disposal.
- This is a terrain ownership boundary, not yet a complete staged world transaction: collision registries, QA fleet bindings, terrain LOD, lighting and post-processing still require equivalent per-world ownership before a live destination transition is safe.


## Rebuild slice — per-world collision ownership

- Added `src/worldCollisionBundle.js` to own each destination's immutable static collision broadphase and separately mutable dynamic traffic layer.
- `buildWorld()` now constructs the existing spatial grid through this bundle and exposes its query through the same runtime query object consumed by `MacroDriftEngine`; collision arrays, broadphase construction and QA-fleet query views retain their existing semantics.
- Dynamic traffic updates now route through the active bundle without rebuilding the static broadphase. Replacing a world disposes the prior bundle and clears its dynamic references.
- This is a per-world ownership boundary, not yet a fully staged atomic world swap; the existing global query consumers and scene construction remain to be migrated before live destination transitions are safe.
- Added tests for static/dynamic separation, stable broadphase identity, disposal and invalid contracts.


## Rebuild slice — destination runtime bundle

- Added `createWorldRuntimeBundle` to validate and group a destination's scene, terrain bundle and collision bundle under one map identity. A destination reports ready only while both terrain and collision ownership remain live and the collision broadphase is queryable.
- Integrated final readiness validation after collision broadphase construction in `buildWorld()`. The bundle owns terrain/collision teardown; the existing `worldSceneScope` remains the sole owner of Three.js scene disposal to preserve resource traversal and deduplication.
- Destination teardown now disposes the aggregate runtime bundle, then clears its subsystem references before rebuilding. This consolidates ownership without changing physics, terrain values, collider data, imported model geometry or rendering algorithms.
- Added tests for matching map identity, readiness and idempotent subsystem disposal. Updated terrain source assertions for the extracted terrain bundle and kept the QA map sweep's processing budget explicit.
- This aggregate is currently created by the existing synchronous `buildWorld()` path. It is a readiness/ownership boundary, not a claim that the nine destinations can yet be atomically staged or traversed seamlessly.


## Rebuild slice — runtime bundle activation gate

- Destination runtime bundles now have explicit `staged`, `active` and `disposed` states. Readiness is checked immediately before activation, and activation synchronously promotes the owned scene through `worldSceneScope`.
- The live `buildWorld()` path activates only after terrain and static collision bundles are assembled and validated. Repeated activation is idempotent; missing, unready, disposed or asynchronous activation attempts are rejected.
- This formalizes the destination activation boundary but does not yet make `buildWorld()` a non-destructive staging operation: its earlier construction steps still replace global state. The transition coordinator must not be connected to gate crossings until those globals are staged as a complete bundle.
- Added regression coverage for activation, invalid readiness, idempotency and disposal.


## Rebuild correction — collision readiness contract

- Added the `queryReady()` contract to the per-world collision bundle. The aggregate runtime activation gate requires this method; without it, a live world could fail readiness despite a successfully built spatial grid.
- Added a regression proving readiness is true only while the static broadphase and query view remain live, and false after disposal.


## Rebuild slice — destination render-resource ownership

- Extended the world runtime bundle to own destination-scoped render systems alongside terrain and collision: PC composer, height fog, cascaded shadows, tyre contact shadows, vehicle reflections, volumetric clouds and mobile heat haze.
- Destination teardown now disposes these resources through the outgoing bundle in reverse registration order before the next world is built. The previous scattered teardown calls were removed from the beginning of buildWorld() so the bundle is the single disposal owner.
- Resource ownership is idempotent at bundle level and deduplicates repeated resource handles. Existing shared renderer/canvas remain outside destination ownership.
- Added tests for reverse-order disposal, resource-count clearing and invalid ownership entries.
- This reduces destination teardown fragmentation; it does not yet isolate every build-time global or permit non-destructive parallel world preparation.

- Bumped the main entry and world runtime bundle module cache keys for the resource-ownership contract change so clients do not reuse the older bundle implementation.


## Rebuild slice — ordered world replacement lifecycle

- Extracted destination teardown sequencing into `src/worldReplacementLifecycle.js`. The coordinator enforces a fixed dependency order: dispose the outgoing runtime bundle, clear runtime references, clear collision registries/query state, clear destination render state, dispose the outgoing scene, then clear transient scene-bound state.
- Every cleanup phase is attempted even if an earlier phase throws; failures are aggregated with their phase names so partial teardown cannot be mistaken for a successful replacement.
- `buildWorld()` now delegates its existing teardown operations through this coordinator. This is a lifecycle boundary, not yet a non-destructive staging implementation: construction still follows the existing synchronous path, and gate transitions remain unconnected.
- Added tests for teardown ordering, cleanup continuation after failures, validation and reentrancy protection.


## Rebuild slice — destination build-context registry

- Added `src/worldBuildContext.js`, a generation-stamped context for destination-owned scene, terrain, collision and runtime references. A context progresses through building → ready → active and rejects mutation after sealing.
- The registry keeps a current context separate from a staging context, commits only the current staged generation, retires the previous context on commit, and discards superseded staging contexts. Explicitly owned resources are disposed in reverse registration order.
- Integrated the context into `buildWorld()`: after the existing teardown completes, the selected destination gets a new build generation; its scene, terrain bundle, collision bundle and runtime bundle are registered as they are created; activation is published only after runtime readiness and scene activation succeed.
- This provides an explicit destination reference boundary and generation-safe commit contract. The existing build pipeline still mutates legacy globals during construction, so this is not yet parallel/non-destructive staging. Further slices must move those globals behind the context before live gate-triggered transitions are enabled.
- Added unit tests for readiness validation, context activation, superseded staging cleanup, reverse-order resource disposal and idempotent discard.

- Hardened context commit so an outgoing-world resource retirement failure is surfaced as `retirementError` without falsely reporting that the already-activated incoming context failed to commit. The new world remains current, and the outgoing context remains marked disposed.

- Collision bundle ownership now resolves through the generation-aware world context registry. The staging context is authoritative while it contains the collision slot; otherwise access falls back to the committed context. Legacy collision-query consumers retain their compatibility view, while bundle lifecycle and dynamic traffic updates no longer depend on a separate mutable active collision-bundle global.

- Terrain bundle ownership now also lives exclusively in the generation-aware world context. World construction creates a local terrain bundle, registers it in the staging context, and passes that same bundle to runtime ownership; runtime teardown remains the single disposal authority. The former mutable `activeWorldTerrainBundle` global has been removed. Collision integration tests now assert the context-backed dynamic traffic update path, and terrain staging precedence is covered by the context-access suite.

- Follow-up scope hardening: the terrain bundle variable is declared at world-build scope and assigned inside the open-world construction branch, so the later shared runtime-bundle registration can safely own it. Circuit mode leaves the optional terrain bundle null and continues using its existing terrain path.


- Environment lifecycle ownership slice: introduced a map-scoped environment bundle that owns the existing PC composer, height fog, cascaded shadows, tyre contact shadows, vehicle reflections, volumetric clouds and mobile heat-haze cleanup callbacks. The world build context now exposes the environment owner, and the runtime bundle disposes it as one reverse-order, idempotent subsystem. Rendering configuration and effects are unchanged; this is an ownership/lifecycle refactor, not a visual-quality reduction. The environment bundle is kept separate from terrain geometry and vehicle physics.

- The environment owner now also owns the per-destination weather/day-night simulation clock. The existing 50 ms delta clamp is preserved, invalid/negative deltas do not advance time, and disposed worlds cannot advance or reset their clock. The legacy `weatherClock` read mirror is updated from the owner during the existing environment tick so current weather, traffic, foliage, lighting and atmosphere samplers retain their timing and behavior.


- Terrain ownership hardening: the per-world terrain bundle now validates every owned resource, deduplicates repeated handles, attempts all disposals in reverse order even when one resource throws, and reports failures as an AggregateError. Sampling remains disabled after disposal. This prevents one faulty terrain resource from leaking later resources or interrupting the outgoing-world cleanup sequence.

- Weather tick ownership correction: the live weather update now resolves its clock owner through the committed world-build context. This avoids reaching for the build-local environment bundle variable from the frame-loop function and keeps weather, day/night, traffic and rain effects on the same active destination clock; the legacy bounded-clock fallback remains available when no environment owner is registered.

- Environment clock source-of-truth refactor: removed the mutable `weatherClock` global and its reset/mirror assignments. Weather, rain, traffic, day/night lighting, night sky, cloud animation, foliage wind, atmosphere and wet-road effects now read elapsed time directly from the active map's environment bundle. The existing bounded 50 ms tick remains the sole clock advance point; replacing a world swaps the clock owner with the context, preventing stale-world time from leaking into the next destination.

- Environment state ownership slice: each destination now creates and registers its environment bundle at the start of world construction, before weather/lighting setup. Weather profile and day/night lighting state are stored in that destination bundle and accessed through the active/staging world context rather than module-level mutable globals. The owner accepts render resources as they are created, deduplicates them, and clears state when disposed. Existing weather sampling, day/night rendering, lighting values, cloud/shadow quality and physics remain unchanged; this is lifecycle isolation only.

- Ambient traffic lifecycle ownership: generated traffic instance batches and their deterministic traffic plan are now stored in the active destination environment bundle. The frame update resolves them through world context; destination replacement clears the owner state. Traffic sampling, rendered vehicles, player collision proxies and the shared dynamic collision bundle remain unchanged.


- Night-visual ownership slice: moved the night sky, roadside delineator glow, roadside luminaires and destination window glow instances from module-level mutable variables into the per-destination environment bundle. World build resets these slots, construction registers each visual under its owner, and the frame update resolves the current destination's instances through context. Rendering plans, geometry, light values, day/night sampling and material appearance are unchanged; this isolates mutable visual handles for safe world replacement.


- Weather-presentation ownership slice: moved rain streaks, rain-impact particles, low mist, weather and wet-road material registries, the base fog/background snapshots, and the ground-detail shader material handle into the destination environment owner. Material registration and frame updates now resolve the active map's arrays and handles through context. The existing rain/mist particle counts, deterministic seeds, wet-road shader uniforms, atmospheric grading and ground wetness response are preserved; this is a state-ownership change only.


- Destination visual-state isolation: moved the live soft-ground rut instanced mesh and its throttled update clock, plus the PC volumetric-cloud runtime handle, into the destination environment state store. Rut updates and cloud animation now resolve the active world's handles; outgoing cloud disposal resolves the outgoing environment owner before it is cleared. The rut capacity, 120 ms update cadence, terrain sampling, cloud profile and cloud rendering are unchanged. This removes additional map-specific visual handles from module scope and reduces cross-map state leakage during replacement.

- Outgoing-cloud disposal hardening: the volumetric-cloud cleanup callback now reads its handle directly from the environment bundle that created it, rather than resolving whichever world happens to be active. This prevents a future staged build from accidentally disposing the incoming world's cloud state while retiring the outgoing world.

- Scene-bound graphics ownership slice: PC cascaded shadows, height fog, tyre-contact shadows, HDR composer/bloom selection, PC vehicle reflections and mobile heat haze are now stored in the destination environment owner. Scene insertion, resize and frame updates resolve the active world's render handles; teardown resolves each handle directly from the environment that created it. PC graphics profiles, shadow setup, post-processing quality, reflection updates and mobile heat-haze behavior are unchanged. This removes another set of map-specific renderer objects from module scope and avoids cross-destination disposal of incoming resources during future staged replacement.

- Sun-shadow ownership slice: moved the per-world sun shadow-light handles, shadow-fit accumulator and cinematic softness into the destination environment's `shadowRig` state. Mobile shadow-map tier changes, cinematic softness updates, PC cascaded-shadow tuning and the shadow-fit update path now resolve that owner's state. Sun direction, shadow-map sizing, filtering, bias, softness and quality-tier behavior are unchanged; the owner reset now prevents a new destination from inheriting an outgoing light handle.


- Surface-render registry isolation: moved road-marking materials, foliage-wind shader materials, mountain-stream flow, pool-ripple and waterfall-flow uniform registries into the destination environment owner. Material registration, weather-driven road-marking response, wind updates and animated water-uniform clocks now resolve the active destination's registries. Existing material instances, shader programs, surface appearance and animation rates remain unchanged; outgoing environment disposal clears the registries with their world.

- Discovery-wildlife isolation: moved the per-destination wildlife simulation instance, 100 ms update accumulator and elapsed time into the environment owner. The active frame resolves and advances only the current destination's wildlife. Removed the obsolete `pcGraphicsLight` null alias; PC graphics-profile application now passes the same explicit null light that the alias always contained, while the actual PC/mobile shadow rig remains environment-owned. Wildlife count, animation update cadence and shadow behavior are unchanged.

- Vegetation visibility ownership: per-map vegetation/architecture visibility batches, sweep cursor, last-update telemetry and movement/time gate now live together in the destination environment state. Registration, teardown, diagnostics and the frame-budgeted visibility sweep all resolve that owner's state. The 128-update / 0.75 ms sweep budget and 12 m / 120 ms gate are unchanged, preserving existing LOD behavior while preventing visibility state from leaking between maps.

- Open-world terrain and road runtime ownership: terrain surface plans and height samplers, regional terrain LOD plans/meshes/apply callbacks/lifecycle, road-grade/network/corridor/surface audits, road graph and build timing, water-network audit, and destination loop-gate data now reside in one per-destination `openWorldRuntime` state record owned by the environment bundle. Snapshot diagnostics, terrain construction, QA terrain sampler registration, surface sampling, physics terrain callbacks, loop-gate detection and budgeted terrain streaming read that record. This removes another large collection of map-specific mutable module globals and gives future staged-world preparation an explicit destination-local runtime state boundary.

- Imported-destination climate identities: the nine active maps now receive direct, independent climate profiles rather than falling through to generic clear weather because their IDs did not match the legacy eleven-template weather table. Big Sur has cool marine mist and strong coastal wind; Waikiki variants each have distinct trade-wind, sunny, humid-cloud, squall, dry-golden and humid-trade conditions; Agumbe has a humid Western Ghats monsoon profile; Waikiki 07 has windward highland mist. Weather sampling now evolves cloud cover, humidity, temperature, rain pattern, wetness and wind while remaining deterministic and bounded. The runtime blends destination sky/fog palettes into the existing scene colours and tints rain/mist particles without replacing map geometry, terrain, lighting rigs or vehicle physics. Regression tests cover all nine unique climate identities and dynamic weather ranges.

- Destination discovery and audit identity: the active discovery list, its 350 ms proximity-scan clock and the map identity used to persist road/terrain audit snapshots now share the destination's `openWorldRuntime` record. Journal rendering, landmark placement, discovery scanning and audit persistence resolve the active environment record. The persistent cross-map discovery IDs and audit history remain player-wide data; only the per-map plan/clock/current audit key moved.


- Destination collision-registry isolation: moved all 17 mutable map-specific collider registries (cliffs, architecture, barriers, bridges, roadside systems, traffic, streams and discovery landmarks) into the per-destination environment state. Build and runtime consumers now resolve these arrays through the active destination owner; a new destination receives fresh arrays, and outgoing-world cleanup no longer resets shared module globals. The shared player collision-query compatibility view and physics engine contract are unchanged. Added independent-registry and no-cross-destination-leak regression tests.

- Open-world scenery collision ownership: added the generated vegetation/scenery collider registry to the same destination-owned collision registry set. Terrain vegetation collision generation and final broadphase assembly now resolve the current destination's registry instead of a shared module variable; scenery collision data remains identical.

## Reference vehicle geometry resource ownership — Build 244

- PC wheel segmentation replaces the original combined GLB geometry with a body-only geometry while reusing its vertex attributes. The detached source geometry is retained as an explicit model-owned resource until vehicle teardown.
- Model cleanup disposes each distinct geometry exactly once, including detached source geometry, and keeps shared attributes alive for the active body mesh.
- Failed live wheel validation clears the detached-geometry ownership marker before restoring the original geometry, avoiding stale references and double disposal.
- Regression coverage verifies detached source geometry is disposed during vehicle swaps. This is a resource-lifecycle fix; it does not change wheel classification or claim new visual validation.

## Reference vehicle render visibility recovery — Build 246

- The original GLB loader now repairs hidden renderable mesh nodes, hidden ancestor groups and hidden materials on the per-instance clone before measuring, validating or mounting the model.
- This closes a gap where geometry-only inspection could accept an invisible GLB and then hide the visible procedural fallback, leaving the same player car invisible in both garage and driving views.
- The loader rejects a cloned asset with no renderable mesh geometry before fallback replacement and records mesh/visibility-repair counts in the vehicle diagnostics.
- Regression tests cover hidden mesh, ancestor and material recovery plus the no-renderable-mesh guard. Actual Safari/iPhone and target-PC visual confirmation remains outstanding.

## Imported destination visual identity — Build 245

- The nine imported worlds (`bigsur`, `waikiki01`–`waikiki07`, `agumbe`) now receive independent day/night phase offsets and destination-specific aerial-perspective fog distances. They no longer inherit the generic `desk` lighting/fog fallback.
- Existing imported weather profiles remain authoritative for rain, cloud, humidity, wind and sky/fog palette; this change only completes lighting-cycle identity and distance-fog tuning.
- Regression tests cover all twenty built-in and imported destination identities, unique imported offsets, unique imported fog ranges and bounded atmosphere distances.
- Values are authored profiles, not claims of screenshot or target-PC visual validation.


## Garage original-GLB modification visibility

- The supplied GLB remains the primary vehicle body. Player-selected add-on groups (`aero`, `engineBay`, `exhausts`, and `vehicleRollCage`) are explicitly preserved when duplicate procedural bodywork is hidden, so upgrades are not accidentally hidden with the fallback shell.
- The body-kit catalogue is exposed as a dedicated garage control and populated from the same validated part catalogue as the other upgrades.
- `window.__macroDriftRuntime.snapshot().garage` reports original model status, visible mesh counts, garage rig/panel visibility, selected tuning tab, catalogue option counts, DOM control state and active build. Use this to separate missing assets from hidden UI and missing catalogues.

## Runtime repair packet diagnostics

- `window.__macroDriftRuntime.snapshot()` already collects original vehicle asset state, world readiness, garage controls/catalog counts and the persisted page lifecycle trace.
- The live repair packet now explicitly serializes those four sections through `src/runtimeRepairPacket.js`; previously the packet formatter omitted them even though the runtime snapshot contained them.
- `tests/runtimeRepairPacket.test.mjs` verifies the diagnostic sections are preserved and missing sections are represented as `null` rather than silently disappearing.
- These diagnostics expose evidence only; they do not imply the original-car rendering, garage UI or map-navigation symptoms are fixed.

## Build 252: page-reload forensics

- Expands the bounded, session-persisted lifecycle trace to 32 events and records page visibility, focus/blur, freeze/resume, hash/popstate, document-discard hints, navigation redirect count and path context.
- Captures service-worker controller changes, registration/update discovery and worker state transitions. These records can distinguish a service-worker update lifecycle from a browser document discard/reload; they do not assume either is the cause.
- Runtime repair packets continue to expose `pageLifecycle`. The next capture after a reload should include the events preceding it, allowing correlation with map clicks, backgrounding and service-worker activity.
- This is diagnostic instrumentation only. It does not claim to prevent iOS WebKit process eviction or change map-selection behaviour.

## Garage effective visibility forensics — Build 257

- Extends the 3D garage and menu diagnostics beyond `.hidden` class checks. Each surface now reports hidden attributes, inline and computed display/visibility/opacity, layout bounds, and up to eight ancestor visibility states.
- Separately records the `maps`, `garage`, `mods`, and `settings` menu views, including active state. This avoids treating the vehicle-selection garage, Mods view and 3D tuning studio as the same UI surface.
- Observes class, style and `hidden` attribute mutations on the studio, menu and menu views; transition history remains bounded to 32 entries.
- Regression tests cover CSS-hidden panels, hidden attributes, zero-sized layouts, distinct menu views, studio transitions and bounded history. Diagnostics only; they do not claim to fix a visibility defect.

## Garage effective visibility forensics — Build 257

- Extends the 3D garage and menu diagnostics beyond `.hidden` class checks. Each surface now reports hidden attributes, inline and computed display/visibility/opacity, layout bounds, and up to eight ancestor visibility states.
- Separately records the `maps`, `garage`, `mods`, and `settings` menu views, including active state. This avoids treating the vehicle-selection garage, Mods view and 3D tuning studio as the same UI surface.
- Observes class, style and `hidden` attribute mutations on the studio, menu and menu views; transition history remains bounded to 32 entries.
- Regression tests cover CSS-hidden panels, hidden attributes, zero-sized layouts, distinct menu views, studio transitions and bounded history. Diagnostics only; they do not claim to fix a visibility defect.

### Build 257 navigation correction

- The live repair packet's bounded history showed the studio opening twice and closing twice, while the final menu was visible with the garage view inactive. Inspection found `showMenuTab('mods')` returned early before activating the Mods menu tab/view, hiding the menu and opening the studio directly. This bypassed the existing Mods view and its explicit **ENTER 3D GARAGE** action.
- The Mods tab now follows the normal menu-view activation path. The explicit launch action opens the studio; Back to Menu restores the Mods view. Options can still transition from the studio to Settings.
- Regression coverage asserts this navigation contract and the effective visibility diagnostics continue to capture CSS, layout and ancestor state. This repairs the navigation/state flow; it does not claim to resolve every possible garage rendering issue.

## Vehicle asset-tier truth — Build 258

- Runtime quality diagnostics classify the asset from the resolved GLB URL actually loaded, not from device capability or the requested graphics mode.
- Original `/models/` vehicle GLBs are reported as `pc-hero`; `/models/mobile/` LODs are reported as `mobile-lod`. Unknown paths never receive a positive PC hero claim.
- The resolved source URL is included in the quality snapshot, allowing a repair packet to distinguish a mobile preview from the original desktop asset.
- This corrects the previous unconditional `pcHeroAsset: true` result. It does not yet prove that a PC browser selects or renders the intended original GLB; that requires desktop runtime validation.
- Wheel articulation remains gated by the existing asset-specific recovery and runtime validation. No new wheel segmentation assumptions are introduced by this classification change.


## Multi-island wheel recovery cache integration — Build 260

- The reference vehicle loader now imports the Build 259 multi-island segmentation module with a new versioned module URL, preventing the prior Build 240 segmentation module URL from being reused from browser module cache.
- The main entry point also advances the reference vehicle loader cache key, ensuring the browser fetches the updated loader and its versioned segmentation dependency together.
- A source-contract regression test checks both cache keys so future wheel-recovery changes cannot silently ship behind stale dependency URLs.
- This is cache integration, not new wheel geometry validation; Build 259's four-original-GLB and runtime pivot tests remain the evidence for geometry isolation.


## Build 276: terrain-conforming mountain stream pools

- Reworked the mountain-pool shoreline from a single flat shelf into three deterministic, irregular bank rings. Each bank vertex samples the active destination's shared terrain-height sampler, so the shore follows local grade instead of floating at one pool-wide elevation.
- The inner waterline is held just below the pool surface; the middle and outer rings follow sampled ground, creating a shallow transition from water to exposed bank. Non-finite terrain samples use a bounded finite fallback and are counted in the plan diagnostics.
- Pool water remains a lightweight shared mesh and retains its existing ripple material. The change affects generated pool-bank geometry only; it does not modify terrain height, road geometry, stream routing, collision, or the player wheel-contact sampler.
- Regression tests cover deterministic pool selection, three-ring shoreline topology, varied sampled bank elevations, invalid-sample fallback and input validation. Target-PC visual inspection and performance benchmarking remain outstanding.


## Build 277: terrain-conforming mountain stream banks

- Mountain stream bank ribbon vertices and rounded stream stones now sample the active destination terrain-height sampler instead of relying on fixed offsets from the water ribbon.
- Finite stream-relative fallbacks preserve bounded geometry when terrain samples are unavailable or invalid; plan diagnostics report valid and invalid bank/stone samples.
- Stream path topology, waterfall-sheet generation, bank range indexing, collision boundaries and player wheel-contact logic remain unchanged.
- Runtime wiring uses the shared terrain sampler and a versioned module URL. Regression covers sampled heights, invalid-sample fallback and finite output.

## Build 278: terrain-conforming pool wet-rock bands

- Pool wet-rock and foam bands now sample active terrain at their individual vertices, following local shoreline grade rather than a flat pool-wide waterline.
- Invalid samples fall back to finite pool-relative heights and are counted in plan diagnostics.
- Deterministic ring placement, pool water, ripple material and player physics remain unchanged. Runtime wiring uses the same destination terrain-height sampler as pool-bank generation.
- Regression covers deterministic geometry, sampled bank heights, invalid fallback and finite positions.

## Build 279: explicit off-road QA coverage

- The isolated 200-agent-per-map QA fleet now tracks off-road spatial cells separately from route/road coverage cells when an agent reports an off-road sample with finite coordinates.
- Off-road coverage is bounded per agent, included in per-map and per-agent telemetry, and persisted through the existing validated fleet checkpoint schema.
- Map summaries no longer count off-road cells as route coverage. The fleet's time-sliced scheduler and player-engine isolation are unchanged.
- Regression covers separate coverage accounting and checkpoint round-trip restoration. This improves telemetry visibility; it does not claim increased exploration until agents actually visit those cells.

## Build 281: terrain-conforming mountain riparian ecology

- Added deterministic streamside sedge and low-shrub placement bands using the active destination terrain sampler, with bounded per-map instance counts and regional vegetation batching.
- Candidate placement follows generated mountain stream paths, samples local terrain gradients, rejects steep banks and invalid height samples, and respects the shared road-envelope clearance index.
- Stream water, bank geometry, stream routing, pool geometry, collision boundaries and player wheel-contact logic remain unchanged.
- Regression covers deterministic placement, terrain-height conformance, steep-slope rejection, road-clearance rejection, invalid terrain samples and configuration validation. Visual density and performance still require target-PC profiling.


## Build 282: terrain-conforming scenic lookout decks

- Replaced single flat scenic lookout slabs with deterministic short deck segments whose elevations follow the active destination terrain sampler.
- Added ground-sampled support legs at segment corners and kept the edge trim, guard rails and signs vertically referenced to each lookout's computed deck elevation.
- The segment planner bounds deck segmentation, validates stop dimensions and reports invalid terrain samples with finite local fallbacks. It changes scenic dressing only; road surfaces, stop discovery locations, collision volumes and player wheel-contact physics remain unchanged.
- Regression covers sloped and flat terrain, deterministic output, support geometry, invalid terrain samples and configuration validation. Target-PC visual inspection and performance profiling remain required.


## Build 283: terrain-conforming remote lookout access aprons

- Added segmented access aprons between remote scenic trails and lookout decks. Each segment samples all four terrain corners and derives its elevation, pitch and roll from the sampled surface.
- Corrected the near/far and left/right corner pairings in slope estimation; a dedicated regression verifies rising terrain tilts the far edge upward.
- Invalid terrain samples use finite fallbacks and are counted. Trail routing, lookout placement, collision, road surfaces and player wheel-contact physics remain unchanged.
- Regression suite and exact GitHub Pages deployment passed; original vehicle GLB delivery verification also passed.

## Build 284: terrain-conforming road earthwork verges

- The broad outer roadside earthwork ribbon now samples the active destination terrain at every generated ribbon vertex, conforming both edges to local slopes instead of remaining at one fixed elevation.
- The verge is seated slightly into the shared terrain surface to reduce z-fighting. Invalid samples use a finite fallback and are counted by the pure geometry helper.
- Asphalt, paved emergency shoulders, road alignment, collision and player wheel-contact logic are unchanged. The change affects the natural roadside transition mesh only.
- Regression covers per-vertex terrain conformance, varying elevation, invalid-sample fallback and malformed inputs. Target-PC visual inspection and performance profiling remain required.


## Build 287: road-earthwork terrain sampler scope repair

- Corrected the road earthwork ribbon integration to resolve the authoritative destination terrain-height callback from `getOpenWorldRuntimeState().terrainHeightSampler` at the point of use. The previous reference to the local `apron` variable crossed its lexical scope and caused startup to fail with `Can't find variable: apron`.
- Runtime now fails explicitly with a diagnostic error if the authoritative sampler is unavailable rather than attempting to call an out-of-scope value. The sampler is initialized earlier during destination runtime setup.
- Regression coverage verifies sampler assignment precedes earthwork construction and that the ribbon no longer depends on the local apron binding. Road geometry, terrain elevations, collision and player wheel-contact logic are otherwise unchanged.
- The repair is not considered live until the updated commit passes the full regression suite and the exact merged commit passes GitHub Pages deployment plus original vehicle GLB delivery verification.


## Build 288: continuous world-space terrain LOD normals

- Terrain chunk generation now computes vertex normals from the authoritative height sampler using a fixed one-metre central-difference stencil in world coordinates. The same normal field is therefore evaluated at shared boundary vertices regardless of each chunk's current power-of-two mesh density.
- Skirt vertices inherit the corresponding terrain-edge normal, keeping the explicit normal buffer finite and normalized across the complete chunk geometry. Runtime terrain meshes consume the authored normal attribute instead of independently recomputing normals from each chunk's local triangles.
- This targets visible lighting seams at chunk boundaries and LOD transitions; it does not alter terrain elevations, topology, LOD thresholds, skirts, road geometry, collision, or player wheel-contact sampling. Regression verifies LOD-independent shared-edge normals, normalized finite surface/skirt normals, and runtime normal-buffer wiring. Target-PC visual inspection and GPU profiling remain required.


## Build 289: continuous terrain LOD geomorphing

- Each terrain chunk now carries a per-vertex height target representing the exact piecewise-linear surface of its next-coarser power-of-two grid. The target follows the same coarse-cell diagonal as the generated triangle indices; skirt targets preserve skirt depth.
- The shared natural-ground material morphs vertex heights in the GPU vertex shader. Each chunk derives its morph factor from player-relative distance and the existing hysteresis band, so fine chunks reach the coarser silhouette before replacement and promoted chunks refine continuously without per-frame CPU vertex rebuilding.
- Morph-target buffers are included in geometry memory budgeting. Terrain elevations, source height sampling, road surfaces, collision, and player wheel-contact logic remain unchanged. Regression verifies finite morph targets, exact coarse-triangle interpolation, skirt depth, and buffer accounting. Target-PC visual inspection and GPU profiling remain required.

## Build 290: continuous terrain LOD coarse-normal morphing

- Added coarse-target normal buffers alongside the existing coarse-height targets. Fine-to-coarse terrain morphing now blends both vertex elevation and normals toward the same parent-triangle interpolation, reducing lighting discontinuities during geomorph transitions.
- Terrain LOD meshes use a dedicated cloned ground material so terrain-only shader attributes do not leak into roadside earthwork materials. Coarse-normal buffers are included in geometry memory and runtime integrity telemetry.
- Regression covers normalized surface/skirt targets, morph interpolation, shared-edge convergence and byte accounting. Target-PC visual inspection and GPU profiling remain outstanding.

## Build 291: slope-aware terrain-conforming tree placement

- Forest candidate placement now samples the authoritative terrain height and four surrounding points, derives local slope, and rejects candidates on steep or invalid terrain.
- Accepted tree records retain their sampled ground elevation and slope diagnostics; runtime trunk placement uses the captured elevation. Deterministic distribution, road/district clearances, spacing and instanced batching remain intact.
- Regression covers sampled height/slope, steep-slope rejection, invalid samples and configuration validation. Target-PC visual and density inspection remain outstanding.

## Build 292: shared terrain datum for tree transforms

- Tree species grouping now preserves each tree's sampled ground elevation. Both trunk and canopy transforms use this same captured datum, eliminating a second terrain sample and preventing vertical disagreement between the two parts.
- Regression verifies datum preservation, finite fallback for legacy records, and absence of redundant canopy resampling. Forest distribution, silhouettes, wind and physics remain unchanged.

## Build 293: low-poly far-field vegetation geometry LOD

- Existing hysteretic far-density proxies for tree trunks and canopies now use separate, lower-tessellation geometry instead of reusing the near-field meshes. Species silhouettes are preserved with compact cone, sphere and icosahedron proxy profiles; far-field instance reduction remains deterministic and spatially distributed.
- Near-field meshes, tree placement and shared terrain datum, foliage wind, road clearances, collision and player physics are unchanged. Proxy geometry is only activated by the existing distance-based visibility transition; both representations are hidden outside the cell visibility range.
- Regression covers all canopy silhouette profiles, bounded dimensions, low-poly trunk tessellation, invalid configuration and runtime wiring. Target-PC visual transition inspection and GPU profiling remain outstanding.


## Build 294: production QA fleet removal

- Removed the autonomous 200-car QA fleet and its runtime scheduler, simulation modules, checkpoint store, telemetry lifecycle and production scene integration. Legacy fleet checkpoint keys are cleared at startup.
- Kept offline regression and SimBot validation tooling; these do not spawn or simulate testing cars during gameplay. Ambient traffic and player vehicles are unchanged.
- Added a regression guard against reintroducing production QA test cars. The exact merged commit passed the full regression suite and GitHub Pages plus original vehicle GLB delivery verification.

## Build 295: dithered vegetation LOD transitions

- Detailed tree instances now transition to low-polygon far-field proxies using complementary screen-space dithering rather than an abrupt representation swap. Existing near-field detail, tree placement, wind and spatial cell streaming remain intact.
- Regression covers the transition wiring. Target-PC visual inspection and GPU profiling remain outstanding.

## Build 296: canopy-aware forest understory

- Added deterministic fern clusters around tree canopy edges, weighted by local canopy cover and grove density. Placement rejects roads, destination districts, steep terrain and invalid height samples, and preserves minimum spacing.
- Fronds are instanced into 500m spatial cells and reuse the vegetation visibility/LOD pipeline. Terrain datum is sampled once per plant; no collision bodies or gameplay test vehicles are added.

## Build 297: detailed pinnate fern geometry

- Replaced generic cone fronds with shared central rachis and paired leaflet geometry. Instancing, terrain placement, spatial streaming and the shared foliage material remain unchanged.

## Build 298: wind-responsive forest understory

- Fern fronds now use the same weather-driven foliage wind uniforms as surrounding vegetation, with anchored bases, slow gust sway and faster leaflet flutter. A shared GPU shader avoids per-instance CPU animation.
- The corrected shader source passed syntax and 1,772 regression tests. The exact merged commit passed GitHub Pages deployment and original vehicle GLB delivery verification.

## Build 299: canopy-conditioned forest-floor duff and moss

- Added deterministic low-profile forest-floor patches around established tree canopies. Patch distribution is weighted by local canopy cover, with destination-specific leaf-litter, duff and moss palettes; placement is bounded by regional extent, road and district clearances, minimum spacing, and slope/height validation.
- Every accepted patch retains its sampled terrain elevation and canopy-cover datum. Shared low-poly geometry is instanced in 500m cells and enters the existing vegetation visibility/LOD path; no per-patch scene nodes, collision bodies or gameplay test cars are introduced.
- Regression covers deterministic placement, canopy association, destination palettes, road/district clearance, spacing, terrain conformity, steep/invalid sample rejection, regional bounds and runtime instancing integration. Target-PC visual inspection and GPU/startup profiling remain outstanding.


## Build 322: terrain LOD transient-memory headroom

- Extends budgeted terrain LOD replacement scheduling with an optional hard cap on staged geometry memory. The planner accounts for currently active chunk buffers plus replacement buffers already built in the current batch before allocating another replacement.
- This addresses the temporary overlap required by the scene lifecycle, which uploads a new terrain LOD before releasing the previous resident geometry to avoid a visible terrain hole. The cap is separate from per-tick build-byte and chunk-count limits.
- The live open-world runtime configures a 64 MiB typed-array geometry staging ceiling alongside its existing two-chunk, 4.5 MiB build-byte and 3 ms scheduling budgets. Candidates that exceed transient headroom remain pending; smaller replacements may still proceed, and deferred work retries on later ticks when capacity is available. Telemetry reports the estimated peak staged geometry bytes, skipped candidate count, minimum required peak, and whether transient headroom blocked the batch.
- Regression covers bounded staged-memory peaks, retry after memory pressure, convergence across multiple ticks and invalid budget rejection. The accounting covers planner-owned typed-array geometry buffers; it is not a measurement of total browser/GPU memory or driver overhead.
- No terrain elevations, map content, road geometry, original vehicle GLBs, wheel articulation or gameplay QA agents are changed. Target-PC memory/GPU profiling remains required.


## Build 323: spring-force-informed four-corner normal-load estimation

- Adds a bounded transient normal-load correction from each suspension corner's spring/damper residual relative to its acceleration-derived expected travel. The corrected target feeds the existing per-wheel load-transfer response before tyre grip and combined-force calculations.
- The observer uses (\Delta F_s = k_s\Delta x + c_s\Delta\dot{x}) in normalized sprung-mass form, preserves total load share, bounds each corner, and bypasses the correction while airborne. The existing four-wheel acceleration/aerodynamic load distribution remains the equilibrium target.
- This is an observer correction, not a complete 7-DOF full-car model: unsprung vertical displacement, tyre vertical stiffness and direct body heave force integration remain outside scope. Spring parameters are game-model coefficients and require target-PC calibration/telemetry validation.
- Regression covers static equilibrium, single-corner compression, rebound, damper-rate impulse, symmetric compression, load conservation, bounds, airborne bypass and malformed telemetry. Original vehicle GLBs, wheel geometry, map content and gameplay QA agents are unchanged.
- Research basis: Rajamani, *Vehicle Dynamics and Control*, 2nd ed. (2012), full-car suspension model; “Estimation of Tire Normal Forces including Suspension Dynamics,” *Energies* 14(9), 2378 (2021), https://www.mdpi.com/1996-1073/14/9/2378; IFAC 2008, “An Estimation Process for Vehicle Wheel-Ground Contact Normal Forces,” https://skoge.folk.ntnu.no/prost/proceedings/ifac2008/data/papers/1725.pdf.


## Build 324: transactional terrain LOD scene application

- Budgeted terrain LOD planning now carries each replacement's previous LOD and a per-chunk generation token, and exposes a guarded rollback operation. If a generated replacement cannot be installed into the Three.js scene, planner state is restored to the still-active LOD while the desired LOD remains pending for retry.
- The MSP terrain lifecycle invokes a failure callback after rejecting a failed replacement, and the open-world runtime connects that callback to the planner rollback. This prevents planner/scene divergence in which telemetry could report a new LOD while the old geometry remains visible and the replacement is no longer scheduled.
- Rollback requires the exact current replacement generation, so stale failure callbacks cannot overwrite a newer successful state. Successfully applied earlier chunks in the same batch remain committed.
- Regression covers failed upload, preservation of the resident predecessor, pending-detail retention, successful retry and stale-generation rollback rejection. Original vehicle GLBs, terrain height fields, roads, and gameplay QA agents are unchanged.
- This protects CPU-side planner/scene state after a rejected upload; GPU allocation failure recovery and target-PC visual inspection remain separate validation tasks.


## Build 325: terrain-aligned mountain meadow groundcover

- Mountain meadow grass and wildflower candidates now derive a world-space surface normal from central-difference samples of the same radial terrain heightfield used for placement. Slope rejection uses this world-space gradient rather than mixing radial and angular derivatives.
- Each accepted plant retains a finite, normalized terrain normal. The Three.js instancing path aligns the local plant-up axis to that normal before applying its deterministic yaw, so grass and flower geometry follows cross-slopes and longitudinal grades instead of remaining globally vertical.
- Existing altitude bands, meadow patch weighting, peak-rock and road-envelope clearance, deterministic seeds, instance batching and distance visibility remain unchanged. No terrain, road, collision, vehicle asset or gameplay QA changes.
- Regression covers finite unit normals and directional response to a planar heightfield gradient. Target-PC visual inspection and performance profiling remain required.


## Build 326: terrain-aligned roadside grass

- The deterministic roadside grass planner now samples the same central-difference world-space terrain gradient used for slope rejection and stores a finite normalized surface normal per accepted tuft. Flat or unavailable terrain callbacks retain an upright normal; invalid height samples and over-limit slopes remain rejected.
- Close-range wind-swept grass instances align each blade to its tuft's sampled normal, apply deterministic yaw in the local tangent plane, and offset the blade centre along the normal so it seats on the sampled ground. Existing road and district clearances, patch density, spacing, biome profiles, palette variation, wind shader and spatial instance batches remain intact.
- Regression covers unit normals and correct uphill/downhill normal direction on planar grades. Target-PC visual inspection and performance profiling remain outstanding.


## Build 327: terrain-conforming forest-floor duff and moss

- Forest-floor leaf litter, duff and moss patches now retain normalized surface normals derived from the same central-difference terrain samples used for slope rejection. Flat terrain produces upright normals; invalid samples and over-limit slopes remain rejected.
- The Three.js instancing path aligns each low-profile litter/moss patch to its local terrain normal before applying its deterministic yaw, and seats the patch with a small normal-direction offset. Existing canopy association, destination palettes, road and district clearances, spacing, instance batching and visibility distances are preserved.
- Regression covers finite unit normals, correct normal direction on planar grades and upright normals on flat terrain. Target-PC visual inspection and performance profiling remain outstanding.


## Build 328: terrain-aligned roadside shrub canopies

- Destination roadside shrubs now inherit the normalized local terrain normal from their source grass tuft, retaining the normal through deterministic offset, palette and spacing selection. Legacy grass records without normals receive a finite upright fallback.
- The streamed Three.js shrub instances align their local up axis to the sampled ground normal before deterministic yaw and receive a small normal-direction seating offset. Existing shrub counts, palettes, wind response, spacing, road/district-safe source grass and spatial visibility batching are preserved.
- Regression covers normalized slope inheritance, directional alignment and the legacy upright fallback. Target-PC visual inspection and vegetation-density/GPU profiling remain required.


## Build 329: terrain-aligned forest understory ferns

- Canopy-aware fern candidates now retain a normalized world-space surface normal from the same central-difference terrain samples used for slope rejection. Flat or unavailable terrain callbacks keep the upright fallback; invalid samples and over-limit slopes remain rejected.
- The streamed fern-frond instancing path aligns each cluster's local up axis to its sampled terrain normal before applying deterministic radial frond yaw and the existing subtle frond lean. A small normal-direction seating offset keeps cluster origins grounded on cross-slopes.
- Existing canopy/grove density, road and district clearances, spacing, wind response, instanced 500m cells and visibility distances are preserved. Regression covers normalized directional normals on planar grades and upright flat/fallback behaviour. Target-PC visual inspection and vegetation-density/GPU profiling remain required.


## Build 330: terrain-framed fallen deadwood

- Fallen-log endpoint sampling now retains normalized terrain contact normals from the same central-difference height samples used for slope rejection. The planner stores both endpoint normals and a normalized average contact normal; flat or unavailable height callbacks retain the upright fallback.
- The streamed instancing path projects the averaged contact normal onto the plane perpendicular to each log's longitudinal direction, then builds a stable orthonormal cross-section frame. This controls log roll so the cylinder's underside follows local ground orientation instead of relying on the default shortest-arc rotation around its long axis.
- Existing endpoint height conformity, slope rejection, road/district clearance, destination wood palettes, deterministic selection, 500m spatial cells and visibility streaming are preserved. Regression covers endpoint normal normalization, averaged contact normals and the instance-frame projection. Target-PC visual inspection and GPU profiling remain outstanding.


## Build 331: contour-aligned forest-floor litter

- Forest-floor patch orientation now follows the local terrain contour direction derived from the same central-difference height gradient used for slope acceptance and surface normals. A bounded deterministic angular jitter avoids unnaturally parallel repetition while keeping elongated litter/moss patch axes approximately level with local contour lines.
- Flat terrain and unavailable height callbacks retain the existing deterministic radial orientation. Existing patch placement, canopy association, palette selection, terrain-normal alignment, spacing, road/district clearances, instancing and visibility streaming remain unchanged.
- Regression covers contour-angle alignment, bounded jitter and deterministic flat-ground fallback. Target-PC visual inspection and GPU profiling remain outstanding.


## Build 332: surface-aligned exposed-rock lichen

- Lichen placement now derives a local exposed-face normal from the tapered outcrop profile and its non-uniform instance scale, then transforms that normal through the exact parent XYZ rotation used for colony position placement. Each colony retains a finite normalized world-space surface normal.
- The streamed instancing path aligns each low-profile lichen colony's local up axis to its parent rock-face normal and applies deterministic spin around that normal. This replaces world-up Euler placement so colonies sit flush to sloped and rotated outcrop faces.
- Existing deterministic colony counts, destination palettes, parent-face positioning, scale, 500m instance cells and visibility distances are preserved. Regression covers finite unit normals and confirms the runtime consumes the stored face normal. Target-PC visual inspection and GPU profiling remain outstanding.


## Build 333: terrain-framed talus fragments

- Talus placement now retains normalized ground-contact normals from the same central-difference terrain samples used for slope rejection and elevation conformity. Flat ground or unavailable height callbacks preserve a deterministic world-up normal.
- The streamed talus instancing path aligns each faceted fragment's local up axis to its sampled terrain normal and applies deterministic spin around that normal, replacing independent world-axis tilt that could leave fragments visibly intersecting sloped ground.
- Existing outcrop-derived scatter, deterministic spacing, road/district clearances, fragment palette and scale, 500m spatial cells and visibility streaming remain intact. Regression covers normalized slope normals, flat/fallback frames and runtime use of the normal. Target-PC visual inspection and GPU profiling remain outstanding.


## Build 334: distance-graded geological scree aprons

- Talus fragments now retain their source-outcrop index and normalized radial falloff. Fragment dimensions taper deterministically with distance from the parent rock, keeping larger angular blocks near the outcrop and progressively smaller debris toward the outer scree apron.
- The size taper is applied before road-envelope clearance and minimum-spacing acceptance, so safety checks use the actual rendered fragment footprint. Terrain-normal conformity, slope rejection, deterministic candidate ordering, spatial instance cells and existing geology material batching remain intact.
- Regression covers bounded radial falloff, monotonic size taper, source provenance and runtime consumption through the existing instanced mesh scale. Target-PC visual inspection and GPU profiling remain outstanding.


## Build 335: continuous mountain forest and alpine ecotones

- Replaced hard altitude cutoffs for conifers, broadleaf trees and alpine scrub with deterministic smoothstep suitability envelopes. Species density now fades progressively across lower and upper elevation bands rather than ending abruptly at fixed contour heights.
- Each accepted ecology record retains its altitude suitability weight for diagnostics and reproducible density analysis. Existing grove clustering, clearing masks, slope rejection, road-envelope clearance, destination-specific population budgets, deterministic seeds and streamed instance batches remain intact.
- Regression covers transition bounds, finite suitability, unknown-kind fallback, and candidate-to-height suitability consistency. Target-PC visual inspection and density/GPU profiling remain outstanding.


## Build 336: graded roadside forest ecotones

- Mountain ecology now uses indexed distance-to-road-envelope data to feather forest and scrub density outward from the hard road safety boundary. The density multiplier rises smoothly from a configurable minimum at the clearance edge to full density at the outer fade distance, avoiding a sharp vegetation wall along mountain roads.
- The existing hard clearance remains authoritative; no candidate can enter the road exclusion envelope. Custom road indices without distance queries fall back to the shared exact road-envelope distance function. Road-free regions retain full ecological suitability.
- Regression covers bounded edge weights, exact fade-function consistency, hard-clearance preservation, invalid settings and road-free behaviour. Target-PC visual inspection, density balance and GPU profiling remain outstanding.


## Build 337: topographic shelter-driven mountain ecology

- Mountain ecology now samples four nearby terrain heights around each candidate and derives a bounded topographic-position index: hollows receive positive shelter values and exposed ridges receive negative values. This is a local terrain-shape proxy, not a hydrology simulation.
- Conifer and broadleaf acceptance probabilities rise modestly in sheltered terrain, while alpine scrub favours more exposed positions. The species-specific modifier is bounded (0.88–1.12), composes with the existing altitude and roadside ecotone weights, and preserves hard road clearance, slope rejection, deterministic placement and population caps.
- Accepted records retain the terrain-position and shelter weights for diagnostics. Regression covers hollow/ridge polarity, invalid-sample fallback, bounded species response and deterministic plan output. Target-PC visual inspection and density/GPU profiling remain outstanding.


## Build 381: farmstead grain weighbridges

- Eligible machinery yards now receive a deterministic static grain weighbridge beside the yard, with a raised deck, low approach ramps, safety rails, edge markings and a small operator display kiosk. The planner inherits farmyard orientation and filters undersized or malformed yard records.
- The weighbridge is built inside the existing streamed architecture-detail cell and reuses shared materials and static box batching. It adds no moving machinery, gameplay interaction, collision, traffic, road-graph or vehicle-physics work.
- Regression covers deterministic placement, yard eligibility, orientation/offset, deck/ramp dimensions, configuration bounds and runtime integration. Target-PC visual inspection and frame-time/GPU profiling remain required.


## GrassUp cache invalidation follow-through

- The entry module URL carries `build-667-grassup-scope-fix-1` to force clients to fetch the corrected `src/main.js` rather than reuse an older cached module response.
- The service-worker shell cache advances to `shell-v4`; the existing activation handler removes older `macro-drift-pwa-*` caches.
- A dedicated regression test checks both guarantees. Existing tabs may need one reload after the updated deployment becomes available.


## GrassNormal vegetation scope repair

- A source-level inspection found the roadside grass instancing pass used `grassNormal` without declaring it; the earlier `grassUp` correction did not cover this separate scratch vector.
- `grassNormal` is initialized once beside `grassUp` at the top of `buildWorld()` and reused for terrain-normal alignment, avoiding per-blade vector allocation.
- Regression verifies the shared declaration exists in `buildWorld()` and precedes all references. The entry-module URL is cache-busted so deployed clients fetch the corrected module.


## Runtime visual stability — soft drift-smoke fallback (Build 670)

- Drift smoke now uses a shared radial-alpha canvas texture in addition to the existing PC/mobile volumetric shader patches. If a device fails to compile or apply a custom point-sprite shader, the base Three.js material still renders soft-edged smoke rather than square quads.
- The existing bounded particle pool, per-particle age/scale attributes, surface response and PC/mobile volumetric shading remain intact.
- Regression coverage verifies the smoke texture is radial-alpha, attached to the PointsMaterial, and retains the shader configuration hooks.
- Recording review identified square particles around the car; this change addresses the drift-smoke fallback path. It does not claim to fix the separate broad/flat terrain appearance or vehicle grounding.


## Vehicle collision stability repair

- Replaced the one-contact-per-substep static/dynamic obstacle resolver with a bounded four-pass deepest-contact separation loop. Each pass re-queries after moving the chassis, so overlapping corner proxies are separated in sequence rather than repeatedly pinning the car against the first contact.
- Removed the collision-only steering-dependent yaw kick and lateral escape impulse. These impulses could create repeated yaw injection while the chassis remained in contact; post-impact rotation is now left to tyre forces and driver steering.
- Exact-on-surface segment normals now oppose incoming velocity, and coincident circle contacts use the opposite velocity direction for deterministic separation.
- Regression coverage includes overlapping corner contacts, stable heading under straight-ahead impacts, and preservation of normal steering response.
- This repair addresses collision response stability. It does not yet prove every rendered collider is visible or correctly placed; visual/collider parity remains a separate audit.

## Runtime control correction — progressive joystick steering

- Separates joystick longitudinal response from steering response. Forward and reverse demand retain their magnitude; reverse is explicitly signalled to the engine instead of accidentally receiving zero throttle. Steering uses a progressive curve and reaches full lock only near the physical pad edge.
- Sanitizes non-finite axis values and clamps travel/deadzone configuration before normalization. Diagonal thumbstick movement remains radially bounded.
- Automatic gearbox mode no longer treats a stale manual reverse-gear value as an active reverse command.
- Deterministic unit coverage checks the deadzone, progressive left/right steering, forward/reverse demand, diagonal bounds and automatic/manual gear interaction.
- This is a code-level control correction; real-device iOS touch validation and target-PC driving verification are still required.

## Runtime collision correction — tree trunk visual parity

- Tree collision circles now use the active destination tree species' rendered trunk bottom radius, multiplied by the same per-tree scale used by the trunk InstancedMesh. The previous fixed `0.72` radius could exceed the visible trunk footprint for several destination species and produce apparent invisible impacts.
- The collision factory default now matches the default desk-map trunk profile. Runtime wiring computes the species profile before creating tree colliders and passes its exact bottom radius.
- Regression coverage checks the destination profile range, per-tree scale, and runtime wiring order. This narrows tree collision proxies only; it does not claim all invisible-collider causes are resolved. Other scenery, architecture, LOD visibility, and map lifecycle still require separate parity checks.

## Roadside rock collision geometry parity

- Roadside outcrop collision circles now use the exported maximum radial extent of the actual faceted instanced-rock mesh, rather than a smaller `0.72` multiplier. The bound accounts for the profile radius, lobe variation and angular warping; it is applied to the larger horizontal instance scale so rotated ellipsoidal outcrops remain enclosed.
- Regression coverage samples the generated mesh vertices over all current destination seed offsets and verifies the collision circle encloses the rendered horizontal extent. This complements the tree-trunk radius correction; other scenery categories still need independent geometry parity checks.


## Driving regression investigation — restore predictable steering yaw

- Commit history isolated a major handling-model change in Build 317 (2027-01-01 08:54 UTC): the prior direct steering-to-yaw response was removed and replaced by an experimental tyre-moment/inertia yaw integrator. Builds 319–323 subsequently layered chassis-force projection, transient tyre-force relaxation and suspension-load estimation onto that new model.
- The Build 317 tests checked yaw sign, moment integration and rate bounds, but did not establish handling parity against the previous model during sustained steering, release, reverse and countersteer manoeuvres. Its own notes explicitly left yaw inertia, damping and tyre stiffness calibration outstanding.
- Restore the pre-Build-317 steering-to-yaw response as the primary handling model, including its established drift yaw assistance and reduced airborne steering authority. Keep four-corner tyre forces, contact-force projection, tyre relaxation and the tyre-derived yaw moment as grip/diagnostic systems; the estimated moment no longer overrides steering heading.
- Add engine-level regression coverage for steering response, yaw release, reverse steering and airborne steering reduction. This is a targeted rollback of the uncalibrated yaw-control transition, not a claim that every remaining driving symptom is resolved. Further handling validation is still required on a real device and target PC.


## Follow-up: disable the spring-residual normal-load observer in live driving

- The Build 323 observer was found to oppose the immediate braking load-transfer target: on brake onset, the expected front suspension travel rises before the actual suspension can compress, while rear travel has not yet rebounded. Treating this target-versus-actual lag as a spring-force residual biases load back toward the rear at exactly the moment braking should load the front.
- The live engine now feeds the established acceleration/braking/aerodynamic load target directly into the transient load-transfer filter, restoring the pre-Build-323 path. The observer module and its isolated unit tests remain available for later redesign, but it is no longer in the gameplay force loop.
- A dedicated engine integration test now asserts that a hard-braking input transfers load forward in the same substep. This corrects a real transient sign/feedback problem rather than tuning around it.


## Driving regression follow-up — disable Build 323 spring-load observer in production

- Further source tracing found a concrete transient sign conflict in the Build 323 integration: the engine already supplies an acceleration-derived braking load target, then the observer compares lagging suspension travel against a travel target derived from that same future load distribution. At brake onset, the front suspension has not yet compressed and the rear has not yet extended, so the residual can subtract load from the front and add it to the rear while the acceleration model is correctly transferring load forward.
- Removed the observer from the production tyre-load path. The acceleration/aerodynamic load target again feeds the existing bounded suspension-load-transfer filter directly. The experimental observer module and its isolated unit tests remain available for later calibration, but no longer perturb live handling.
- Added engine integration coverage for first-step braking load direction and transient suspension displacement. This corrects one demonstrated suspension/load-transfer fault; it does not by itself resolve the separate Build 317 yaw-model regression.


## Build 393 — terrain-following alpine boulder fields

- Added `src/openWorldMountainBoulderFields.js` for deterministic clustered boulder placement on exact rendered mountain triangle facets and their surface normals.
- Rejects road safety envelopes, peak rock-clearance zones and slopes above the configured limit; enforces minimum spacing and a hard 190-boulder per-map cap.
- Uses one shared low-poly dodecahedron geometry, destination mountain rock palette and deterministic per-instance tones. Instances are partitioned into 500 m regional cells and registered with the existing vegetation visibility system.
- Added regression coverage for deterministic distribution, terrain alignment, road/peak clearance, slope limits, malformed settings and renderer integration.
- The renderer seats boulder centres against the sampled surface. Close-range visual inspection and target-PC GPU/frame-time profiling remain outstanding.


## Build 394 — terrain-following alpine scree fans

- Added `src/openWorldMountainScree.js`, a deterministic talus/scree fan planner sampling the exact rendered continuous mountain-belt triangles and their normals.
- Fan candidates are distributed downslope from valid mountain peaks, filtered by slope band, radial bounds, road safety envelopes and exposed-peak clearance. The planner validates terrain grids, road descriptors and count/range settings, and returns immutable placements.
- Integrated up to 420 small faceted stones per map into 500 m regional instance cells using the existing vegetation visibility scheduler. The renderer applies destination rock coloration and normal-aligned transforms; no collision, terrain deformation, hydraulic simulation or vehicle-physics changes are introduced.
- Added regression tests for deterministic seeding, finite dimensions and unit normals, malformed inputs, road/peak clearance, and renderer integration.
- Visual close-range inspection and target-PC GPU/frame-time profiling remain outstanding.


## Build 395 — mountain stream-margin gravel bars

- Added `src/openWorldMountainStreamGravelBars.js`, which deterministically places shallow, irregular gravel shoals alongside valid routed mountain streams.
- Every patch samples the exact continuous mountain-belt triangle surface and is rejected on missing/over-steep terrain or inside the shared road safety envelope. Placement, dimensions and mineral tones are seed-stable and bounded by a 24-bar per-map cap.
- Renderer batches all patches into one vertex-coloured, double-sided static mesh with terrain-conforming heights; no per-bar draw calls, collision changes, stream-flow changes or vehicle-physics changes.
- Added regression coverage for deterministic placement, exact terrain conformity, cap/input validation, road clearance and renderer integration.
- Close-range visual inspection and target-PC GPU/frame-time profiling remain outstanding.


## Build 396 — mountain stream-margin driftwood

- Added `src/openWorldMountainStreamDriftwood.js` for deterministic, flow-aligned fallen logs along routed mountain stream margins.
- Each log samples the exact continuous mountain-belt terrain at its centre and both ends, derives a terrain-following pitch, and rejects steep banks or excessive end-to-end height changes.
- The full log centreline is checked against the shared road safety envelope. Placements are bounded to 32 per map and remain static scenery with no collision or vehicle-physics changes.
- Integrated low-poly cylinder instances into 500 m regional visibility batches, retaining a small number of draw calls and the existing distance-based scenery scheduler.
- Added regression coverage for deterministic placement, terrain sampling, slope/height limits, road clearance, input validation and renderer integration. Close-range visual inspection and target-PC GPU/frame-time profiling remain outstanding.


## Photo Mode pro camera controls

- Extends the existing open-world free camera with 24/35/50/85 mm focal-length presets, a clamped ±15° horizon roll control, and a sun-time slider that temporarily maps the existing destination-specific 12-minute day/night cycle to the requested hour.
- The photo time override is active only while Photo Mode is enabled; exiting restores the live world clock. Existing map-specific phase offsets are retained.
- Adds PNG shutter capture from the current WebGL canvas after a fresh render, plus responsive touch controls and live readouts. Captures are local browser downloads; no upload is performed.
- Pure helper tests cover focal-length/FOV mapping, roll limits, day/night cycle round trips and input clamping. Browser screenshot output and visual grading still require desktop/mobile browser validation.


## Wind-audio loop lifecycle hardening

- The wind ambience loop now schedules a short gain fade and a timed source stop when driving becomes inactive, speed drops below the audible threshold, or audio is disabled. It no longer leaves a silent looping buffer source running indefinitely.
- Rapid reactivation starts a fresh loop while the previous source completes its fade; source-ended callbacks only clear the currently active loop, preventing an older source from clearing a newer one.
- Explicit disposal still stops and disconnects immediately. The game SFX module URL is cache-busted for deployed clients.
- Regression coverage exercises repeated inactive updates, timed stop scheduling, reactivation during fade-out, and source ownership after overlapping transitions.


## Build 397 — single-face outer-settlement sign rendering

- Separated the readable sign artwork from its solid backing board. Each landmark now uses a dedicated, correctly oriented front-facing plane rather than mapping the canvas texture onto every face of a rectangular box.
- Sign artwork remains cached per unique landmark name; backing boards continue through the existing static box batching path. The eight face meshes are static, cast no shadows, and add no collision or per-frame simulation.
- Regression coverage checks the dedicated plane geometry, face identity and yaw-relative placement. In-browser close-range readability and target-PC GPU/frame-time profiling remain outstanding.


## Build 1280 — mobile vehicle LOD failure recovery

- Hardened the mobile vehicle loader so a mobile GLB that downloads and parses but fails the runtime geometry/dimension quality gate is discarded safely and retried using the pinned full-resolution original GLB.
- The retry restores any partially modified wheel geometry before disposing the rejected LOD, then records the LOD failure and fallback outcome in runtime status and fallback diagnostics.
- A failed mobile LOD can no longer directly leave the player on the procedural default when the original supplied vehicle remains loadable. If both assets fail, the combined failure is retained for diagnosis.
- Added regression assertions for the quality-gate fallback path, wheel-state restoration and loader module cache invalidation. HTTP asset delivery and on-device visual verification remain separate checks.

- Follow-up cache hardening: the HTML entry point also versions the main module URL so browsers with a previously cached main script receive the new mobile-LOD fallback logic.
