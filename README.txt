Micro-drift: four race cameras (Action, Close, Steady, Fixed) - camera code only

src/viewCameras.js            Camera math, presets and the four descriptions (new file)
tests/viewCameras.test.mjs    Tests for the camera views (new file)
docs/CAMERA_VIEWS.md          Descriptions and tuning guide (new file)
camera-wiring.patch           Camera changes to existing files: main.js, index.html, style.css,
                              playerPreferences.js, simBot.js, and two test files. It also
                              deletes the four old camera modules.

To apply to a repo at commit 137246b:
  1. Copy the three new files into the same paths in the repo.
  2. git apply camera-wiring.patch
  3. node --test tests/*.test.mjs   (209 tests should pass)
