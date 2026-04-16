# Skill Registry — gaspre-tech

Generated: 2026-04-16

## User Skills

| Skill | Trigger |
|-------|---------|
| branch-pr | When creating a pull request, opening a PR, or preparing changes for review |
| go-testing | When writing Go tests, using teatest, or adding test coverage |
| issue-creation | When creating a GitHub issue, reporting a bug, or requesting a feature |
| judgment-day | When user says "judgment day", "judgment-day", "review adversarial", "dual review", "doble review", "juzgar", "que lo juzguen" |
| skill-creator | When user asks to create a new skill, add agent instructions, or document patterns for AI |

## SDD Skills (auto-resolved by orchestrator)

| Skill | Phase |
|-------|-------|
| sdd-explore | /sdd-explore |
| sdd-propose | /sdd-propose |
| sdd-spec | /sdd-spec |
| sdd-design | /sdd-design |
| sdd-tasks | /sdd-tasks |
| sdd-apply | /sdd-apply |
| sdd-verify | /sdd-verify |
| sdd-archive | /sdd-archive |

## Project Conventions

No AGENTS.md, CLAUDE.md, GEMINI.md, or .cursorrules found.
Project is brand new — conventions will be established during sdd-apply.

## Compact Rules

### TypeScript
- Use strict mode (`"strict": true` in tsconfig)
- No implicit `any` — all types must be explicit
- Use interfaces for domain types, not classes
- Prefer `readonly` arrays where mutation is not intended

### Testing (Jest + ts-jest)
- One test file per operation/module
- Follow Arrange/Act/Assert pattern
- Test file naming: `<module>.test.ts`
- Coverage threshold: 80% minimum

### Architecture
- Separate: validation / traversal / business logic
- Domain types live in `src/domain/types.ts`
- Operations are pure functions (no side effects)
- Errors returned as thrown Error or null (be consistent per operation)
