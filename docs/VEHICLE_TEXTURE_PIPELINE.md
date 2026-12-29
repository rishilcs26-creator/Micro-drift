# Supplied vehicle texture pipeline

## Source asset inspection

The four supplied GLBs were inspected before integration. Each contains one embedded 2048×2048 JPEG base-colour texture and a single material. The source assets did not contain dedicated normal, roughness, or metalness maps. They also use a combined mesh, so the wheel-recovery stage identifies disconnected wheel components.

## Runtime treatment

When a supplied GLB is present under `public/models/` and loaded on the PC path:

- The original embedded base-colour texture is retained.
- Existing source normal and roughness maps are respected.
- If those maps are absent, Build 168 derives a restrained tangent-space normal map and a bounded roughness map from the embedded base-colour image.
- Generated maps are capped at 1024 pixels on the longest axis to avoid duplicating the full 2K texture memory footprint.
- Generated maps use linear/non-colour data space and mipmapped filtering.
- Generated texture resources are disposed with the imported model.
- Runtime diagnostics record the generated-map count and identify the maps as derived, not artist-authored source maps.

These generated maps add subtle surface response; they are not a substitute for true scanned normal, roughness, or metalness maps.

## Installation status

The repository currently contains only `public/models/.gitkeep`. The four GLB binaries are not committed under `public/models/`, so the hosted game still uses procedural vehicles. Build 168 improves the import material pipeline but does not install or activate the supplied cars. Actual in-game model appearance, texture fidelity, wheel animation, and target-PC performance still require binary installation and browser/hardware verification.
