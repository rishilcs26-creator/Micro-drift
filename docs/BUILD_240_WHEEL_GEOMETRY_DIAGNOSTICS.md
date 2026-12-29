# Build 240 — per-vehicle wheel geometry diagnostics

This pipeline downloads the pinned original GLB release, verifies each original file against its SHA-256 manifest, parses the GLB JSON/BIN chunks and produces a per-vehicle geometry report.

## What it measures

- Mesh/primitive/material/texture and accessor structure.
- Triangle counts and vertex attributes.
- Four separately calibrated wheel centres per car.
- Axle orientation per asset (the Hot Attack and Kei use a different longitudinal orientation from the Outlaw and JDM).
- Candidate triangle counts, radial residuals, axial offsets and small sample triangle IDs around each wheel envelope.

## Important safety boundary

The radial/axial envelope is a *candidate locator*, not a semantic classifier. Wheel arches, fenders, brake hardware and body panels can occupy similar space. The report is explicitly marked `UNVERIFIED`; it does not alter source GLBs, split geometry, enable wheel articulation or change runtime loading. Candidate lists must be inspected against the actual source geometry and exclusions before a per-car whitelist can be approved.

The report is attached to the GitHub Actions run as an artifact. CI verifies that the four original GLBs can be parsed and that the diagnostic report can be generated; this is not a claim that the wheel candidates are visually correct.
