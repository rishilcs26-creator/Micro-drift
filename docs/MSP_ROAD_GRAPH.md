# MSP Road Graph — Build 601

## Purpose
Build a deterministic, spatially split road graph from the existing road centreline segments. The graph is a shared data contract for future navigation, minimap routing, route QA and road reachability audits; it does not replace authored road geometry or the existing road-network audit.

## Topology
- Road endpoints are clustered within a configurable metre tolerance.
- At-grade X/T intersections are detected using a bounded spatial-hash broad phase and split into shared graph nodes.
- Edges retain road kind, width, source road index and geometric length; traversal is bidirectional.
- Deterministic node IDs use map identity and quantized world coordinates. Edge IDs preserve source road and split order.
- Connected components, degree, isolated nodes and per-kind counts are included in immutable diagnostics.

## Routing
- Nearest-node lookup maps a world position to the graph.
- Dijkstra routing supports distance and a simple width-derived time cost. It is a baseline routing cost, not a traffic-aware ETA.

## Scope boundary
This is a pure graph builder and routing foundation. It is not yet wired into the in-game minimap, traffic, player navigation or autonomous QA route selection. Runtime integration follows only after all-eleven-map graph construction and performance budgets are measured.

## Validation
Tests cover connected chains, X/T intersections, disconnected islands, shortest paths, edge metadata, deterministic identities and sparse-network broad-phase bounds.
