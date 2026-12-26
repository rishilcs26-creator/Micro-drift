# Micro-drift race cameras

Four camera views, selected with keys 1–4 (or C to cycle), the on-screen CAMERA buttons, or the saved camera setting.

## The four views

**1 · ACTION** (default)
A low, tight chase camera just behind the car. It banks into corners, shakes on hard hits and widens its field of view on boost, for an aggressive, in-the-moment feel.

**2 · CLOSE**
The closest view. The camera sits low behind the car, which fills the lower part of the frame, and it follows the heading tightly with only a slight bank.

**3 · STEADY**
A higher, calmer follow camera. It responds slowly to steering, never banks, and shakes very little, keeping a stable horizon for clean, readable racing.

**4 · FIXED**
A locked-off chase camera. It keeps its distance and barely rotates, so the car swings across the frame on corners and drifts back to centre as the camera catches up.

## How the views differ

| View   | Distance | Camera height | Field of view | Heading response | Bank into corners | Shake | Car on screen            |
|--------|----------|---------------|---------------|------------------|-------------------|-------|--------------------------|
| ACTION | 3.0 m    | 1.35 m        | 66° (+boost)  | fast (9/s)       | yes, up to 4°     | high  | centred, lower frame     |
| CLOSE  | 2.4 m    | 0.90 m        | 64°           | fastest (11/s)   | slight, up to 1.4°| medium| centred, lower frame     |
| STEADY | 3.0 m    | 1.00 m        | 58°           | slow (2.2/s)     | never             | low   | centred, lower frame     |
| FIXED  | 3.4 m    | 1.10 m        | 62°           | slowest (1.8/s)  | never             | low   | swings across the frame  |

Car on screen is measured at rest: the car's centre sits at 70% (ACTION), 66% (CLOSE), 63% (STEADY) and 60% (FIXED) of the frame height from the top, and about 20–27% of the frame width.

## Tuning

All values live in `src/viewCameras.js`, in `VIEW_PRESETS`:

- `distance`, `height`: where the camera sits relative to the car.
- `carScreenY`: where the car's centre lands on the frame (0 top, 1 bottom). The look-at height is solved from this automatically, so change the screen position, not the angle.
- `fov`, `fovSpeed`, `fovBoost`: base field of view, extra at top speed, and extra on boost.
- `headingRate`: how quickly the camera turns to follow the car. Higher is tighter.
- `rollGain`, `rollMax`, `rollRate`: how much the camera banks in corners.
- `shake`: maximum positional shake on impacts.
- `lookAhead`: how far ahead of the car the camera looks.

`lookLiveHeading` on FIXED makes its look target follow the car's live heading while the camera lags, which is what makes the car swing across the frame.

## Verification

`tests/viewCameras.test.mjs` checks, using an independent projection:

- each view places the car low in frame and at the expected size,
- the car stays behind the camera and above ground while driving straight,
- ACTION banks in a corner while STEADY and FIXED don't roll,
- ACTION widens on boost while STEADY barely does,
- driving the real engine through a corner keeps ACTION, CLOSE and STEADY centred, and FIXED swings the car across the frame but keeps it on screen.

These numbers are matched by eye against sampled frames of a reference video (see the commit message). They reproduce the composition and character of the reference views, not a pixel-exact copy. Adjust the presets against your own footage if you want a closer match.
