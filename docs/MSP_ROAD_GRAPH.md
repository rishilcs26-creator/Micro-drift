# MSP Road Graph — Build 254

## Purpose
Build a deterministic, spatially split road graph from the existing road centreline segments. The graph is a shared data contract for navigation, minimap routing foundations, route QA and road reachability audits; it does not replace authored road geometry or the existing road-network audit.

## Topology
- Road endpoints are clustered within a configurable metre tolerance.
- At-grade X/T intersections are detected using a bounded spatial-hash broad phase and split into shared graph nodes.
- Edges retain road kind, width, source road index and geometric length; traversal is bidirectional.
- Deterministic node IDs use map identity and quantized world coordinates. Edge IDs preserve source road and split order.
- Connected components, degree, isolated nodes and per-kind counts are included in immutable diagnostics.

## Routing
- Nearest-node lookup maps a world position to the graph using an expanding spatial-cell search; the exact result matches exhaustive nearest-node search while avoiding a full node scan for local queries.
- Empty graphs and bounded-distance misses return `null`; deterministic ties retain the first graph node encountered in the indexed traversal.
- Dijkstra routing supports distance and a simple width-derived time cost. It is a baseline routing cost, not a traffic-aware ETA.

## Scope boundary
The selected world builds the graph at runtime and exposes immutable topology diagnostics. The autonomous QA fleet now builds the same graph lazily per destination, samples each agent's nearest road node, and persists unique road-node coverage in its checkpoint. Each agent retains at most 32 distinct road-node IDs to bound long-lived checkpoint growth. This is topology-coverage telemetry, not graph-driven steering or route selection; minimap, traffic and player navigation remain unconnected.

## Validation
Tests cover connected chains, X/T intersections, disconnected islands, shortest paths, edge metadata, deterministic identities, sparse-network broad-phase bounds, exact nearest-node lookup and persistent QA road-node coverage.
