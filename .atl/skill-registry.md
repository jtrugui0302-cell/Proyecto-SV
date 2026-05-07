# 🛠️ Skill Registry - Proyecto-SV

## User Skills
- **branch-pr**: PR creation workflow.
- **chained-pr**: Split large changes into reviewable slices.
- **cognitive-doc-design**: Optimized documentation design.
- **comment-writer**: Human-centric collaboration feedback.
- **issue-creation**: GitHub issue reporting and feature requests.
- **judgment-day**: Parallel adversarial review protocol.
- **skill-creator**: New skill development.
- **work-unit-commits**: Structure commits as deliverable work units.

## Project Standards (Compact Rules)

### 🏛️ Architecture & SOLID
- **N-Layer Architecture**: Strict separation of concerns.
- **SOLID Principles**: S (Single Responsibility), O (Open/Closed), L (Liskov), I (Interface Segregation), D (Dependency Inversion).
- **Backend Layers**: `core/database` (connection), `models/schemas` (validation), `repositories` (SQL), `routers` (control).
- **Frontend Layers**: Pure TS (business logic), Custom Hooks (state/API), TSX (visual/events).

### 🗄️ Database (Zero-Trust)
- **MCP usage**: `postgres-local` only.
- **Context**: Schema `public`, DB `bd_pg_sv` (lowercase only), user `db_readonly`.
- **Safety**: No `CREATE/DROP/ALTER`. Always verify `information_schema` before queries.
- **Lifecycle**: Connection/cursor must be closed in a `finally` block.

### 🛑 Guardrails
- **Plan-First**: Step-by-step approval before code generation.
- **Zero-Trust Commands**: No `npm install`, `pip install`, or terminal execution without explicit permission.
- **Anti-Hallucination**: Request code read if context is missing.

## 🔗 Referenced Files
- [agent.md](file:///c:/Users/Oficina/Desktop/ProyectoWebSV/agent.md)
