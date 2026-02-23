---
name: /create-pr
description: Create a pull request from the current branch. Fills title, body from template, labels, and assignees. Use when the branch is ready for review or the user asks to open a PR.
skills:
  - create-pull-request
---

# Create Pull Request

Create a GitHub pull request from the current branch with a conventional title, template-filled body, labels, and assignees.

**Usage:** `/create-pr` or "create a PR" / "open a PR" / "branch is ready for review"

## Outcome

- A new pull request in the repository with:
  - Conventional title: `type(scope): ticket description`
  - Body filled from the repo PR template (or minimal template if none)
  - Appropriate labels (e.g. `enhancement`, `bug`, `documentation`)
  - Current user as assignee

## Required Skills

Before starting, load and follow:

- **create-pull-request** – PR title/body construction, template handling, GitHub MCP usage, validation and error handling

## Workflow

1. **Gather context**: From branch name, commit messages, and changed files derive ticket number, commit type, scope, short description, and analysis of changes. Ask the user only when required (e.g. missing ticket, ambiguous type).
2. **Resolve template**: Locate and read the PR template (`.github/pull_request_template.md` or equivalents). Preserve all sections and placeholders when filling.
3. **Validate preconditions**: Ensure current branch is not the default branch, branch is pushed, and there are no uncommitted changes. Warn and stop if uncommitted changes exist.
4. **Create PR**: Follow the create-pull-request skill procedure (title, body, head, base, labels, assignees). Use GitHub MCP to create the pull request.
5. **Confirm**: Report PR number, URL, title, and key details (labels, assignee).

Do not create the PR if the branch is the default branch or there are no commits ahead of base. Do not remove or alter template structure; fill placeholders only.
