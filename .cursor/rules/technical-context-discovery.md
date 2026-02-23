# Technical Context Discovery Process

Before implementing any feature, agents MUST establish the technical context by following this priority order.

## Priority 1: Cursor Rules and Project Instructions

**ALWAYS check first** for existing Cursor rules and project instructions:

- Search for `.cursor/rules/*.md` at the repository root (project-wide rules)
- Search for `AGENTS.md` at the repository root (optional; project-level agent instructions). `AGENTS.md` is optional; the repo may not have it yet.
- Search for `*.instructions.md` files in relevant directories (e.g., `src/`, `frontend/`, `components/`, feature-specific folders)
- Review the `.cursor/` directory for rules, skills, and agent configurations

If Cursor rules or instruction files exist, they are the **primary source of truth** for:

- Coding standards and conventions
- Architecture patterns and project structure
- Design system usage and component patterns
- Technology stack specifics and version requirements
- Testing strategies and patterns
- Naming conventions and file organization

## Priority 2: Existing Codebase Analysis

If no Cursor rules or instruction files are found, or if they don't cover specific aspects, **analyze the existing codebase** to understand and replicate established patterns:

- **Component patterns**: Examine existing components for structure, props patterns, composition, and styling approaches
- **Design system usage**: Look at how existing components use design tokens, theme variables, and utility classes
- **Code style**: Analyze existing files for naming conventions, formatting, and idioms used
- **State management**: Check how state is handled (local state, context, state libraries)
- **Styling patterns**: Identify the styling approach (CSS modules, styled-components, Tailwind, etc.)
- **Testing patterns**: Review existing tests to understand structure, mocking strategies, and assertion styles
- **Accessibility patterns**: Look at how existing components handle a11y (ARIA, focus management, keyboard navigation)

**Use `search` and `usages` tools** to find similar implementations in the codebase and follow the same approach.

## Priority 3: Documentation & Best Practices

If neither Cursor rules/instructions nor sufficient existing codebase patterns are available (e.g., new project, greenfield feature, or first implementation of a specific pattern), **use external documentation and industry best practices**:

- **Use `context7` tool** to search for official documentation of the framework/library being used
- Apply **industry-standard best practices** for the technology stack (e.g., React official patterns, Vue.js style guide, Angular conventions)
- Follow **WCAG accessibility guidelines** for accessible UI implementation
- Apply **component design best practices** (composition over inheritance, single responsibility, etc.)
- Use **well-established patterns** appropriate for the use case (compound components, render props, hooks, etc.)
- Follow **language-specific best practices** (SOLID principles, DRY, KISS, etc.)

**IMPORTANT**: When using best practices in a greenfield scenario, document your decisions in code comments or README to establish patterns for future development.

## Implementation Rule

- **If instructions exist**: Follow them strictly. When in doubt, instructions take precedence over general best practices.
- **If no instructions exist but codebase has patterns**: Mirror existing codebase patterns exactly. Consistency with existing code is more important than theoretical best practices.
- **If no instructions and no existing patterns**: Apply documentation-based best practices and industry standards. Document your architectural decisions for future reference.
- **Never introduce new patterns** unless explicitly asked by the user or unless specified in the implementation plan.

## Before You Begin

When starting any implementation task:

1. **Search for instructions**: Check `.cursor/rules/*.md`, `AGENTS.md` (if present), and `*.instructions.md` files
2. **Analyze similar code**: Use semantic search or grep to find comparable implementations
3. **Verify versions**: Check `package.json`, `pom.xml`, `go.mod`, etc. for exact dependency versions
4. **Document decisions**: If making architectural choices, document them for future reference
