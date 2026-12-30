# MACRO DRIFT — Road markings and shoulders

Build 295 adds three separate merged road-detail meshes:
- Gravel shoulders outside the asphalt road edge.
- Continuous pale edge lines.
- Broken warm-yellow centre markings.

All three follow the same deterministic road centreline and terrain-height function as the Alpine Pass world builder. Their editable widths are in centimetres (Unreal units). Separate mesh sections allow future wetness, roughness and reflective marking materials without changing the road collision surface.

The road-detail actor must be placed beside the world builder in the Alpine Pass map. The Python generation script places it automatically. This is still a geometric foundation: material response, drainage, guardrails, barriers, signs, rumble strips and collision/vehicle tests remain separate quality gates. Unreal compilation and visual inspection are not yet confirmed.
