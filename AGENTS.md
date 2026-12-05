## When asked to maintain after edits

Maintenance is handled by the `./course_maintenance`, read its `AGENTS.md`.

When edits are in, look at the latest revision hash in `revision.json`.
Create it if doesn't exist.

Maintenance scripts don't handle translations, 
translate into the languages that have been missed by the update.

When translating, try to match the style of the original and keep things sounding natural,
the translation should not feel mechanical.
Do up to 5 rounds of reviews of the translation in fresh subagents,
spotting unnatural sounding constructions, and fix those with subagents.
Only work on the diffs, reading the context around the diffs if needed.

If the revision json didn't exist, run maintenance on all labs.
If it did, see which files have changed, and run maintenance on those files.

Commit once you're done.

## When opening a pull request

Always add the `ci-ready` label when the PR is ready for validation.
Without it, the `validate` job in `course-site.yml` fails on purpose and branch protection stays red.
Create the label if it doesn't exist yet (`gh label create ci-ready ...`), then `gh pr create --label ci-ready` or add it via `gh pr edit --add-label ci-ready`.

## When asked to add an example to a lab or edit one

Always edit both `en/` and `ru/` versions of the lab identically.
If only one language is meant, the request will say so explicitly.

Insert the examples at their logical position in the document.
Disregard the fact that they'd have a duplicate number, 
that's going to be handled by the maintenance scripts.
Match the style in the target document, or the other documents 
(first few documents have most care put into them).


## When adding execution traces (visualizations)

Add a trace only where watching memory change is what the example teaches.
Do not tag an example just because the tracer supports it.

Skip examples that are about something the trace does not show,
such as type deduction, a compile error, naming, or syntax alone.

`nix develop .#visualizations --command node visualizations/discover.mjs` lists the candidates and writes nothing.
Read each candidate in the lesson, then tag the chosen ones with
`--tag PATH:LINE`, in both `en/` and `ru/`.

Add `--types` to both commands when the example teaches types:
a conversion, a narrowing or widening cast, or a line that fails because the types don't match.
Typed tags read `<!-- <visualization types> -->`; keep untyped ones where types are not the point.

Use `--bits` instead when the example is about how integers are stored in bytes and bits,
and `--punning` when it reads or writes through a pointer to another type or reads uninitialized memory.
A `<!-- <visualization template="layout"> -->` tag, placed by hand inside an answer block,
shows a struct's fields, padding and alignment.

Use `--decoy` (`<!-- <visualization decoy> -->`) on examples that intentionally do not compile,
so a missing playground button or Execution trace block does not give away that the code fails
to compile. Add `unsupported` (`<!-- <visualization decoy unsupported> -->`) when a decoy is
placed on valid C++ that the tracer does not support, so it explains that the example is
unsupported instead of claiming it does not compile.

CI traces every tag, and a tag that cannot be traced fails the build,
so run maintenance after tagging to check them.
