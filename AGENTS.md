# AGENT.md

Read this file fully at the start of every session.

---

## 1. Scope

### Allowed (read + write)
- `client/` folder ONLY. All changes must be inside `client/`.

### Read-only
- `server/` folder: you may READ it only (to see endpoints, request/response shapes, etc.).
- NEVER create, edit, delete, or rename anything in `server/`.

---

## 2. Design Consistency

The same element must look the same across sessions and pages. Do not change existing colors or styles on your own.

- All colors, fonts, radii, spacing, and shadows come from the theme tokens in `client/src/app/globals.css` (and/or the Tailwind config). Check them first and reuse them.
- NEVER hardcode colors (no hex, no `rgb()`, no `bg-[#22c55e]`, no ad-hoc `bg-green-500`). Use semantic tokens (`bg-primary`, `bg-background`, `text-muted-foreground`, `border-border`, `bg-destructive`, etc., plus custom tokens already in `globals.css` such as `bg-brand-green`).
- Do NOT change an existing color, token, or theme value unless I explicitly ask.
- If I ask for a change, change it in ONE place (the token) so it updates everywhere.
- If a new color is truly needed, add a new token in the theme, then use it. Tell me about it.
- Before editing or adding UI, look at similar existing components/pages and match them.

---

## 3. Components: shadcn/ui

- Use **shadcn/ui** components as the default for all UI.
- Before building anything custom, check whether a shadcn/ui component exists. If yes, use it.
- shadcn components live in `client/src/components/ui/`. Use their `variant` and `size` props instead of restyling them each time.
- Put reusable project components in `client/src/components/shared/` and reuse them instead of copy-pasting markup.




Coding Rules
Do not create or write test cases unless explicitly asked.
If you automatically scan or read project files, skip node_modules/ and package-lock.json by default.
If you do not normally scan or read project files automatically, do not perform additional file scanning or reading just because of these rules.
If information from node_modules/ or package-lock.json is specifically needed for the task, inspect only the relevant parts. Never read or scan the entire node_modules/ directory or the entire package-lock.json file.
These reading restrictions apply only to node_modules/ and package-lock.json. All other project files can be read, scanned, and modified normally when needed to complete the task.
Do not add these restrictions to other files or directories.

## Summary Rule

After completing any coding task, always add a short summary at the end listing:

- Files created (new files)
- Files updated / edited (existing files with changes)

Just list the file names (with a one-line note of what changed). Do not change your normal response behavior or stop showing the code you'd normally show — this summary is only an addition at the very end, nothing else.