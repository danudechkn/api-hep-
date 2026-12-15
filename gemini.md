# Project Rules & Custom Skills Integration

Whenever you assist with tasks in this project (`gebaom-setup`), you MUST strictly adhere to the project's specialized skills located in `.agents/skills/`.

## Specialized Skills Master Index

1. **Frontend Development (`.agents/skills/frontend-guru/SKILL.md`)**:
   - Next.js 16 (App Router), React 19, TypeScript Clean Code guidelines, folder architecture, and server/client boundary.
2. **HeroUI Components (`.agents/skills/heroui-react/SKILL.md`)**:
   - HeroUI v3 component library with Tailwind CSS v4 & React Aria (Buttons, Modals, Forms, Tables, Popovers, etc.).
3. **HeroUI Migration Guide (`.agents/skills/heroui-migration/SKILL.md`)**:
   - Reference when upgrading or migrating HeroUI components from v2 to v3.
4. **UX/UI Design Standards (`.agents/skills/ux-ui/SKILL.md`)**:
   - Modern, minimal, clean design system. Frosted glassmorphism, proper spacing, typography, and interactive micro-animations.
5. **Form Handling & Validation (`.agents/skills/tanstack-form/SKILL.md`)**:
   - @tanstack/react-form architecture integrated with Zod and HeroUI v3.
6. **Zod Schema Validation (`.agents/skills/zod/SKILL.md`)**:
   - Data validation rules, type inference, request schemas, and error formatting.
7. **Backend Engineering (`.agents/skills/backend-guru/SKILL.md`)**:
   - Node.js (TypeScript), Express / NestJS, Sequelize v7, controller-service pattern, clean code principles.
8. **High-Performance Database Architecture (`.agents/skills/database-design/SKILL.md`)**:
   - MySQL 8.x InnoDB / PostgreSQL + Sequelize v7, composite indexes (ESR rule), Dual-ID (UUIDv7/BIGINT), avoid N+1 and race conditions.
9. **Production Security Standards (`.agents/skills/security/SKILL.md`)**:
   - OWASP Top 10 compliance, Dual-JWT token rotation, HttpOnly Cookies, Argon2id, AES-256-GCM, Rate Limiting, Helmet, CSRF/CORS.
10. **Testing & QA (`.agents/skills/tester/SKILL.md`)**:
    - Unit, Integration, and E2E testing best practices for frontend & backend.

---

> **Instruction for the Agent**: Before generating, refactoring, or reviewing code for Frontend, Backend, UI/UX, or Database, read the corresponding SKILL.md from .agents/skills/<skill-name>/SKILL.md and follow its instructions unconditionally.