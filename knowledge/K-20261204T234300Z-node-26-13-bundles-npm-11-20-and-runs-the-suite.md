---
id: K-20261204T234300Z-node-26-13-bundles-npm-11-20-and-runs-the-suite
statement: "Node v26.13.0 ships npm 11.20.0 (the planning record named npm 10.9.9), and the 128 unit tests, the build and npm ci run on it with 0 vulnerabilities, matching the CI pin 26.14.0."
status: current
supersedes: []
tags: [subject:nodejs-release-lines, tech:nodejs, phase:implementation]
applies_to_version: Node 26.13.0 and 26.14.0
source: { url: "", doi: "", title: "EXECUTION_LOG.md", locator: "S-000 attempt 2 probe line; DEVIATIONS row 2", accessed: "2026-12-04", tier: 1 }
confidence: verified
derived_from: []
discovered_by: implementer
run: gen-20261204T153623Z-pipe-intersection-pages-app
recorded_at: 2026-12-04T23:43:00Z
---
The reviewer later ran 168 tests on 26.13.0 locally and CI ran the same on 26.14.0, all green.
