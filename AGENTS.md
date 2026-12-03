# Agents

This repo is maintained by agents. Rules live in checks, not prose: if something here and a check
disagree, the check wins and this file is wrong.

- `just verify` must pass before every push (the pre-push hook runs it). It writes evidence to
  the `.verify` folder; quote its report and attach its screenshots when you report work.
  Run it outside any agent sandbox: it needs Docker, the user's Playwright browser cache and a
  writable temporary folder for gitleaks.
- `just check` runs the static checks only; `just fmt` fixes formatting.
- `just contracts` after changing `services/api/src/daybook_api/models.py` or the routes.
- Copy the patterns already in the code. If a pattern is wrong, fix it everywhere rather than
  adding a variant.
- When a mistake is caught, add a check or fixture that would have caught it.

How code is written:

- [docs/code-guidelines.md](docs/code-guidelines.md): laws, standards and practices, each with
  what enforces it.
- [docs/design-system.md](docs/design-system.md): where every look goes. Feature code composes
  design-system components; Tailwind stays in the design system.
- [docs/comment-criteria.md](docs/comment-criteria.md) and
  [docs/test-criteria.md](docs/test-criteria.md): what to keep, write or delete. Apply them to the
  whole of every file you edit, not only your lines.

Stop and ask the owner before changing any of these:

- the entry format (`services/api/src/daybook_api/models.py`) or storage
  (`services/api/src/daybook_api/storage`);
- a suppression cap or pinned setting (`tools/guards/src/daybook_guards`), or raising the Tailwind
  baseline (`tools/guards/tailwind-baseline.json`);
- any dependency (`docs/dependencies.md` must list it with a reason).

Never commit real diary content. Test data is synthetic; the local data folder and `.diary` files
stay on this machine.

Background: [docs/decisions.md](docs/decisions.md), [docs/architecture.md](docs/architecture.md).
