# Skill Registry - Proyecto-SV

## Compact Rules

### Architecture & Clean Code (auto-resolved)
- **SOLID**: Apply strictly. SRP for files/functions, OCP for furniture types, LSP for interfaces/schemas, ISP for specific use cases, DIP for controllers/repositories.
- **Backend N-Capas**: 
  - `repositories/`: Pure SQL, close cursors in `finally`.
  - `models/`: Pydantic validation only.
  - `routers/`: Controller logic only, NO SQL.
- **Frontend separation**: 
  - Business logic in pure `.ts` files.
  - State/API calls in custom hooks.
  - Components (`.tsx`) for UI/Tailwind only.
- **Strong Typing**: Explicit TS interfaces for all objects/API responses.

### Database (auto-resolved)
- Use `postgres-local` MCP for `bd_pg_sv`.
- Role `db_readonly` for reads.
- Plan-First for SQL queries: check schema -> analyze data -> write query.

### Workflow (auto-resolved)
- **Plan-First**: Propose numbered plan before massive code generation.
- **Zero-Trust**: No unapproved `npm/pip install` or terminal commands.

## User Skills

| Skill | Triggers | Path |
|-------|----------|------|
| branch-pr | PR creation, opening PR | C:\Users\Oficina\.gemini\antigravity\skills\branch-pr\SKILL.md |
| chained-pr | large changes, >400 lines | C:\Users\Oficina\.gemini\antigravity\skills\chained-pr\SKILL.md |
| cognitive-doc-design | guides, READMEs, RFCs | C:\Users\Oficina\.gemini\antigravity\skills\cognitive-doc-design\SKILL.md |
| comment-writer | PR comments, feedback | C:\Users\Oficina\.gemini\antigravity\skills\comment-writer\SKILL.md |
| go-testing | Go tests | C:\Users\Oficina\.gemini\antigravity\skills\go-testing\SKILL.md |
| issue-creation | GitHub issues, bug reports | C:\Users\Oficina\.gemini\antigravity\skills\issue-creation\SKILL.md |
| judgment-day | review adversarial, dual review | C:\Users\Oficina\.gemini\antigravity\skills\judgment-day\SKILL.md |
| sdd-apply | implementing tasks | C:\Users\Oficina\.gemini\antigravity\skills\sdd-apply\SKILL.md |
| sdd-archive | archiving change | C:\Users\Oficina\.gemini\antigravity\skills\sdd-archive\SKILL.md |
| sdd-design | technical design | C:\Users\Oficina\.gemini\antigravity\skills\sdd-design\SKILL.md |
| sdd-explore | investigating ideas | C:\Users\Oficina\.gemini\antigravity\skills\sdd-explore\SKILL.md |
| sdd-onboard | onboarding walkthrough | C:\Users\Oficina\.gemini\antigravity\skills\sdd-onboard\SKILL.md |
| sdd-propose | change proposal | C:\Users\Oficina\.gemini\antigravity\skills\sdd-propose\SKILL.md |
| sdd-spec | writing specs | C:\Users\Oficina\.gemini\antigravity\skills\sdd-spec\SKILL.md |
| sdd-tasks | task breakdown | C:\Users\Oficina\.gemini\antigravity\skills\sdd-tasks\SKILL.md |
| sdd-verify | validation against spec | C:\Users\Oficina\.gemini\antigravity\skills\sdd-verify\SKILL.md |
| skill-creator | creating new skills | C:\Users\Oficina\.gemini\antigravity\skills\skill-creator\SKILL.md |
| skill-registry | updating skills | C:\Users\Oficina\.gemini\antigravity\skills\skill-registry\SKILL.md |
| work-unit-commits | implementing change, commits | C:\Users\Oficina\.gemini\antigravity\skills\work-unit-commits\SKILL.md |
