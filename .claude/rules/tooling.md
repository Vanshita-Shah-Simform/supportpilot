# Scaffolding, versions, language

## Use official generators, never hand-write scaffolding
- Install/scaffold only with the tool's official command, then edit the generated output:
  `nest new` / `nest g module|controller|service` (Nest CLI), `pnpm create vite` (React+TS), `pnpm dlx prisma init`,
  `pnpm init`, `pnpm add <pkg>`, `npx husky init`, `pnpm dlx shadcn` etc. Check the tool's current docs for the exact command.
- Never hand-create `package.json` deps, lockfiles, tsconfig/eslint/vite/nest configs, or boilerplate that a generator produces.
  Add deps with the package manager so the lockfile stays correct.
- Hand-written files are for our own code and config the generators do not provide (compose, CI, Terraform, docs).
- Workspace file: `pnpm config set --location=project packages '["apps/*","packages/*"]' --json` (writes pnpm-workspace.yaml).
- No official generator exists? Say so and ask before hand-writing.

## Latest versions
- Install the latest stable release (`pnpm add pkg@latest`; generators with `@latest`). Never copy versions from memory:
  check with `pnpm view <pkg> version` or the official docs.
- No pre-release/beta/rc unless the user approves. If latest breaks peer deps, report it and ask; do not silently pin old versions.
- Pin Node via `.nvmrc` to the current LTS; record the versions chosen in the commit body.

## TypeScript everywhere
- All app code, config, scripts, seeds, tests and shared packages are `.ts`/`.tsx`. Prefer TS config files (`eslint.config.ts`, `vite.config.ts`).
- `strict: true` from the shared tsconfig. No `.js` source files, no `any`, no `@ts-ignore` without a reason comment.
- Exceptions (unavoidable plain files): `.json`, `.yml`, `.sh`, Dockerfiles, Terraform.
