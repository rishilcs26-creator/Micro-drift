# MACRO DRIFT — Alpine biome foundation

Build 294 adds a native Unreal biome dressing actor to the Build 293 Alpine Pass world foundation.

## Contents
- Deterministic conifer population with three overlapping tiered crown sections and varied height/radius.
- Broadleaf canopy geometry with irregular multi-lobed silhouettes.
- Faceted, noise-perturbed rock outcrops with varied dimensions.
- Three merged procedural mesh sections (conifers, broadleafs, rocks) to avoid one actor/draw call per individual tree or rock.
- Editable population counts and world extent for density and scale iteration.

## Integration
Place `AMacroDriftBiomeBuilder` in `/Game/Maps/MacroDrift_AlpinePass` beside `AMacroDriftWorldBuilder`. The Python map script will place both actors after compiling the C++ module.

## Quality gates
This is an authored geometry foundation, not final photorealistic foliage. Material instances are currently neutral material-tint scaffolds; production bark, needles, leaf translucency, wind animation, rock strata and terrain blending remain next-stage work. The meshes are generated at construction time. Unreal compile, editor viewport capture, collision review and packaged-PC performance are not yet verified.
