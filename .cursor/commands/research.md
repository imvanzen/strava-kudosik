---
name: /research
description: Research a task by Jira ID or description. Gathers context from Jira, Confluence, codebase, and Figma; produces a structured research document in docs/specifications/. Use when starting work on a ticket or when you need full context for a feature.
variables:
  - name: task_id
    description: Jira ticket ID (e.g. PAIC-123) or short task description
    required: true
agent: business-analyst
skills:
  - task-analysis
  - codebase-analysis
---

# Research Task

Research the task based on the provided **Jira ID** or **task description**.

**Usage:** `/research <JIRA_ID>` or `/research <task description>`

**Example:** `/research PAIC-478` or `/research cart cleanup after payment`

## Outcome

- **File:** A markdown file named after the task in kebab-case with `.research.md` suffix (e.g. `PAIC-478.research.md`, `user-authentication.research.md`).
- **Location:** `docs/specifications/<issue-id-or-task-name-kebab-case>/` (e.g. `docs/specifications/PAIC-478/PAIC-478.research.md`).
- **Content:** All relevant information needed to build a comprehensive context for the task or feature—requirements, user stories, acceptance criteria, key flows. No implementation details.

## Required Skills

Before starting, the agent loads and follows:

- **task-analysis** – Structured research process and output template
- **codebase-analysis** – Analyzing the existing codebase in the context of task requirements

## Workflow

1. **Gather** all information related to the task from the codebase, Atlassian tools (Jira, Confluence), and other relevant sources.
2. **Analyze** the task thoroughly, including parents and subtasks if applicable, to get the full picture of the requirements.
3. **Analyze** the tech stack, industry, and domain of the project to understand best practices for implementation.
4. **Check** all external links in the task (e.g. Confluence pages) to gather more requirements and process details.
5. **Figma:** Unless the user asked for non-frontend only, if Figma designs are linked to the task, review them using the Figma MCP and include relevant information in the context.
6. **Validate** – If there are ambiguities or missing information, ask for clarification before finalizing the context.
7. **Focus** on requirements, user stories, acceptance criteria, and key flows—do not provide implementation details.
8. **Save** the gathered information using the template from the task-analysis skill (`research.example.md`).
9. **Keep** the research file clear, concise, and tailored to the development team.

Follow the template structure and naming conventions strictly. If new information is gathered in later interactions, update the research file.
