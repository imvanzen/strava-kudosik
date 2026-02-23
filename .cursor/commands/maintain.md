---
name: /maintain
description: Run dependency maintenance: fix audit (security) issues and update outdated packages. Prioritizes security and non-breaking updates; defers major upgrades unless you approve. Use when you want to resolve vulnerabilities, update packages, or run maintenance.
skills:
  - maintenance
---

# Dependency Maintenance

Resolve audit (security) findings and update outdated packages with prioritization by **breaking-change risk** and **value** (security and features over API churn).

**Usage:** `/maintain` or "fix audit", "resolve vulnerabilities", "update packages", "run maintenance"

## Outcome

- **Audit**: Vulnerabilities addressed via minimal version bumps or overrides; critical/high resolved first.
- **Updates**: Patch and minor updates applied; major upgrades **not** applied unless you explicitly approve.
- **Summary**: What was fixed/updated and what was deferred (with reasons).

## Required Skills

Before starting, load and follow:

- **maintenance** – audit resolution, outdated classification (patch/minor/major), prioritization, overrides, and validation

## Workflow

1. **Audit**: Run `pnpm audit` (or project package manager) from repo root. Capture severity and affected packages.
2. **Outdated**: Run `pnpm outdated`. Classify each package as patch, minor, or major; do not apply major by default.
3. **Prioritize**: Fix audit (critical/high → moderate/low) with minimal version changes or overrides; then apply patch and minor updates only.
4. **Apply**: Resolve vulnerabilities first; update packages within semver ranges (patch/minor). Re-run audit and install after changes.
5. **Verify**: Run `pnpm install`, then `pnpm audit`, `pnpm lint`, and `pnpm test`. Report any failures.
6. **Summarize**: Output maintenance summary (resolved, updated, deferred major upgrades with short reason).

Do not upgrade to a new major version unless you explicitly ask to include major upgrades or approve a deferred item.
