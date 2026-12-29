# Build 212 — supplied GLBs replace the legacy vehicle visuals safely

The four original reference GLBs are the rendered body and wheel source for their matching garage identities:

- `timeAttack` — Time-Attack Hot Hatch
- `outlaw` — Twin-Turbo Outlaw
- `kei` — Kei Drift Truck
- `jdm` — 90s JDM Drift Coupe

The player spawn and garage vehicle-swap paths both invoke `loadReferenceVehicleModel`. Once the imported GLB has loaded, passed asset inspection, fitted to the chassis and yielded four recovered wheel assemblies, the old procedural body, aero, engine-bay and exhaust visuals are hidden. Existing physics chassis and wheel pivots remain in place; imported wheel geometry is mounted on those live pivots.

## Atomic visual replacement and rollback

This build records the exact prior visibility of legacy body groups and procedural wheel visuals before hiding them. If a vehicle is retried or swapped away, cleanup removes and disposes the imported model and recovered wheel meshes, restores the previous legacy visibility state, and clears the saved references. A failed load leaves the old car visible. This prevents double-rendered wheels, blank vehicles, and visibility corruption after retries.

The original model files remain served from `/models/` by the GitHub Pages release-asset installation pipeline. No Netlify workflow is used.

## Scope

Only the four matching identities use the supplied GLBs. Other garage identities keep their existing procedural models rather than being incorrectly assigned one of these four cars. Physics, tuning, garage persistence, and player control remain attached to the existing chassis.

## Validation

Regression tests cover the four-model mapping, PC-only wheel recovery gate, swap cleanup, restoration of previously visible/invisible body groups, and restoration of procedural wheel visuals. Actual appearance and performance still require in-game review on the target PC hardware.
