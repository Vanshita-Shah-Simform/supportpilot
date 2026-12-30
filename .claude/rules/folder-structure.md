# Folder structure

```
apps/
  api/src/
    main.ts  app.module.ts  worker.ts
    common/        # guards, filters, interceptors, decorators, pipes
    config/        # env schema + ConfigModule
    infra/         # prisma, redis, queue, llm, storage, telemetry modules
    modules/<name>/  # auth tenants kb chat tickets incidents ops usage
      <name>.module.ts  <name>.controller.ts  <name>.service.ts
      schemas/ (api-only; shared ones live in packages/shared)  types/  <name>.repository.ts (only if raw SQL)  *.spec.ts
  web/src/   app/ (routes, providers)  features/<name>/{components,hooks,api,types}  shared/{ui,lib,hooks}
  widget/src/  # tiny standalone bundle, minimal deps
packages/shared/   # Zod schemas + inferred types shared by api/web/widget
prisma/            # schema.prisma, migrations/, seed.ts
infra/terraform/   # modules/, envs/{dev,staging,prod}
.github/workflows/ # ci.yml, deploy.yml, infra.yml
docs/  .claude/
```
Rules: a module never imports another module's internals — only its exported service. `features/` never import each other; share via `shared/`. Files <200 lines; split by responsibility.
