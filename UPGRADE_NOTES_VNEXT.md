# UENote vNext – Editor & Developer Workflow

## Added
- Classic / Modern editor mode switch on Create Note and Edit Note.
- Modern visual editor uses the existing Markdown renderer and serializes edited content back to Markdown in the existing `content` / `new_content` form field.
- Editor mode preference is remembered in browser local storage.
- Rich text toolbar in Modern mode: bold, italic, underline, paragraph/headings, lists, checklist, code block, quote, table, link and divider.
- Command palette (`Ctrl+/`) with keyboard navigation and quick insertion actions.
- Personal reusable text/code snippets stored locally in the current browser.
- Additional Bug Report and Session Notes templates.
- Existing draft recovery, Markdown export, word count, reading time, focus mode, preview, code highlighting and copy buttons retained.

## Compatibility
- No database schema or Flask controller changes.
- Create Note continues posting `title` and `content`.
- Edit Note continues posting `new_title` and `new_content`.
- Existing notes remain Markdown and can still be edited in Classic mode.
- User preferences and personal snippets are browser-local; they are not synchronized between devices.

## Notes
- The visual editor supports common Markdown structures (headings, paragraphs, emphasis, links, images, lists, checklists, quotes, code fences, tables, horizontal rules and details blocks). For complex or unsupported Markdown, use Classic mode to avoid unexpected formatting changes.
- Code snippets are stored in localStorage and should not be used for secrets, credentials or private keys.
- Run the app locally and test Create/Edit with a copy of the database before replacing a working installation.

## vNext+ — Local Code Studio
- Added a compact Code Studio to Create Note and Edit Note for C++, Python, JavaScript and C#.
- Added lightweight, language-aware completion suggestions and starter class/function snippets. Press `Ctrl+Space` to open suggestions; type a prefix to filter them.
- Added a local syntax-check endpoint (`POST /api/code/check`). C++ uses `g++` or `clang++` with `-fsyntax-only`; Python uses `ast.parse`; JavaScript uses `node --check`; C# uses `csc` or `mcs`, with a .NET SDK `dotnet build` fallback.
- Added an Insert into note action that places the current source in a fenced Markdown code block.
- Code Studio is configured for local use; the endpoint rejects non-loopback clients. Source is size-limited, compiler calls have a timeout, and commands are run without a shell.
- **Safety / scope:** submitted code is not executed. These checks validate syntax only; they are not a secure execution sandbox. Unreal Engine C++ requires the actual Unreal project, generated headers and Unreal Build Tool, so the standalone C++ check cannot build a UE module.
- Compiler availability depends on the computer running Flask. On Windows, install MinGW-w64 (g++), Node.js, and .NET SDK/Mono as needed, then ensure their compiler executables are on `PATH` before launching UENote.
