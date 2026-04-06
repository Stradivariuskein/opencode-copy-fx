# Skill Registry

**Delegator use only.** Any agent that launches sub-agents reads this registry to resolve compact rules, then injects them directly into sub-agent prompts. Sub-agents do NOT read this registry or individual SKILL.md files.

See `_shared/skill-resolver.md` for the full resolution protocol.

## User Skills

| Trigger | Skill | Path |
|---------|-------|------|
| When creating a GitHub issue, reporting a bug, or requesting a feature. | issue-creation | /home/mrkein/.config/opencode/skills/issue-creation/SKILL.md |
| When creating a pull request, opening a PR, or preparing changes for review. | branch-pr | /home/mrkein/.config/opencode/skills/branch-pr/SKILL.md |
| When user asks to create a new skill, add agent instructions, or document patterns for AI. | skill-creator | /home/mrkein/.config/opencode/skills/skill-creator/SKILL.md |
| When writing Go tests, using teatest, or adding test coverage. | go-testing | /home/mrkein/.config/opencode/skills/go-testing/SKILL.md |
| When user says "judgment day", "judgment-day", "review adversarial", "dual review", "doble review", "juzgar", "que lo juzguen". | judgment-day | /home/mrkein/.config/opencode/skills/judgment-day/SKILL.md |

## Compact Rules

Pre-digested rules per skill. Delegators copy matching blocks into sub-agent prompts as `## Project Standards (auto-resolved)`.

### issue-creation
- Blank issues are disabled — MUST use a template (bug report or feature request)
- Every issue gets `status:needs-review` automatically on creation
- A maintainer MUST add `status:approved` before any PR can be opened
- Questions go to Discussions, not issues

### branch-pr
- Every PR MUST link an approved issue — no exceptions
- Every PR MUST have exactly one `type:*` label
- Automated checks must pass before merge is possible
- Blank PRs without issue linkage will be blocked by GitHub Actions
- Branch names MUST match: `^(feat|fix|chore|docs|style|refactor|perf|test|build|ci|revert)\/[a-z0-9._-]+$`
- Commit messages MUST match conventional commits: `^(build|chore|ci|docs|feat|fix|perf|refactor|revert|style|test)(\([a-z0-9\._-]+\))?!?: .+`

### skill-creator
- Create a skill when patterns are used repeatedly, project-specific conventions differ, complex workflows need guidance
- Don't create a skill when documentation exists, pattern is trivial, or it's a one-off task
- SKILL.md frontmatter must include: name, description (with Trigger), license, metadata.author, metadata.version
- references/ should point to LOCAL files, not web URLs
- After creating skill, add to AGENTS.md

### go-testing
- Use table-driven tests for multiple test cases
- Test Model state transitions directly in Bubbletea
- Use teatest.NewTestModel() for full TUI flow testing
- Use golden file testing for visual output comparison
- Mock dependencies for tests with side effects
- Use t.TempDir() for file operation tests

### judgment-day
- Launch TWO sub-agents via delegate (async, parallel)
- Each agent receives SAME target but works INDEPENDENTLY
- Neither agent knows about the other — no cross-contamination
- Compare results: Confirmed (both found), Suspect (one found), Contradiction (disagree)
- Max 2 fix iterations — escalate after that
- Judge prompts must include Project Standards if available

## Project Conventions

| File | Path | Notes |
|------|------|-------|
| None found | - | No convention files in project root |

No convention files found in this project. The registry is built from user-level skills only.
