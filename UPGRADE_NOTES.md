# UENote UI Upgrade

## What changed
- Added reusable note templates: Code, Learning, Command, and Quick Idea.
- Added Markdown toolbar for headings, emphasis, lists, quotes, code, tables, tips, warnings, and links.
- Added slash block menu: type `/` at the start of a line and choose a block.
- Added local browser draft saving for Create/Edit pages. Drafts are restored only after confirmation.
- Added automatic title generation from the first non-empty content line when the title is left blank.
- Improved rendered note layout with heading hierarchy, table of contents, collapsible H2 sections, and Copy buttons for code blocks.
- Kept the existing Flask routes, database models, and Markdown storage format unchanged.

## Files changed / added
- `templates/application_ui/create_note.html`
- `templates/application_ui/edit_note.html`
- `templates/application_ui/view_note.html`
- `static/css/note-editor.css` (new)
- `static/js/note-editor.js` (new)

## How to use
1. Extract this project over a copy of your current project (keep a backup first).
2. Run the app as usual.
3. On Create/Edit Note, select a template or start blank.
4. Use the toolbar or type `/` on a new line to insert a block.
5. Drafts are saved in the current browser's local storage; they are not synced between browsers or devices.
6. On a rendered note, use the Copy buttons, table of contents, and H2 collapse arrows.

## Notes
- No database migration is required.
- Existing notes remain in the same Markdown format.
- Browser local storage is only a safety draft, not a server-side autosave. The Save Note button still submits to Flask and stores the note in SQLite.
