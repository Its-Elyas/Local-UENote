from pathlib import Path
import zipfile, os, shutil

project = Path("/mnt/data/UENote-modal-fix/Local-UENote-main")
readme = r'''<div align="center">

# 🎮 Local UENote

**A local-first knowledge workspace for game developers, Unreal Engine learners, and programmers.**

Organize projects, technical notes, gameplay ideas, quests, and reusable code — all in one lightweight Flask application running on your own computer.

![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3.1-000000?logo=flask&logoColor=white)
![Database](https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite&logoColor=white)
![UI](https://img.shields.io/badge/UI-Bootstrap%205-7952B3?logo=bootstrap&logoColor=white)
![Platform](https://img.shields.io/badge/Platform-Local%20%2F%20Cross--platform-informational)

</div>

<p align="center">
  <img src="static/readme_files/home.gif" alt="Local UENote home page preview" width="900">
</p>

---

## 📚 Table of Contents

- [Overview](#-overview)
- [Screenshots](#-screenshots)
- [Features](#-features)
- [Code Studio and Local Syntax Checking](#-code-studio-and-local-syntax-checking)
- [Technology Stack](#-technology-stack)
- [Requirements](#-requirements)
- [Installation](#-installation)
- [Installing Local Compilers and Runtimes](#-installing-local-compilers-and-runtimes)
- [How to Use](#-how-to-use)
- [Keyboard Shortcuts](#-keyboard-shortcuts)
- [Data Storage and Privacy](#-data-storage-and-privacy)
- [Troubleshooting](#-troubleshooting)
- [Limitations and Security Notes](#-limitations-and-security-notes)
- [Project Structure](#-project-structure)
- [Contributing](#-contributing)
- [License](#-license)

## 🌌 Overview

Local UENote is a lightweight, local-first note-taking and documentation tool built for people who create software and games.

Instead of keeping development notes scattered across text files, documents, and code editors, UENote gives you a structured workspace where you can:

- Create separate projects for your games, courses, or software.
- Keep notes associated with each project.
- Document Unreal Engine classes, systems, APIs, bugs, and development sessions.
- Write Markdown or use a visual editor.
- Keep code examples and reusable snippets close to your documentation.
- Perform basic syntax checks using tools installed on your own machine.

UENote runs locally with Flask and stores its project and note data in SQLite. It does not require a hosted backend or a cloud account.

<p align="center">
  <img src="static/readme_files/dashboard.gif" alt="Local UENote dashboard preview" width="900">
</p>

## 🖼️ Screenshots

The included preview GIFs demonstrate the home page and dashboard. More screenshots can be added to `static/readme_files/` and linked here as the interface evolves.

## ✨ Features

### 🗂️ Project and Note Organization

- Create and manage multiple projects.
- Add a description to each project.
- Keep project-specific notes together.
- View, edit, and delete notes.
- Use the dashboard to navigate your workspace.

### ✍️ Markdown Note Editor

The note editor is designed for technical documentation and longer development notes.

- **Classic mode:** write Markdown directly.
- **Modern mode:** use a visual editing surface for common formatting.
- Live Markdown preview.
- Headings, bold, italic, links, lists, numbered lists, and checklists.
- Quotes, tables, dividers, images, and fenced code blocks.
- Syntax highlighting for code blocks.
- Copy buttons for rendered code blocks.
- Templates for learning notes, code/class documentation, commands, ideas, bug reports, and session notes.
- Word count, character count, and estimated reading time.
- Focus mode and expanded editor.
- Export a note as a `.md` file.

> Tip: Use Classic mode for complex or less common Markdown syntax. The Modern editor is intended for common Markdown structures.

### ⚡ Faster Writing Workflow

- Command palette for quick editor actions.
- Slash-based quick blocks while writing.
- Personal reusable text and code snippets.
- Automatic local draft recovery.
- Remembered editor-mode preference.
- Responsive layout for different screen sizes.

Personal snippets, draft recovery, and editor preferences are stored in the browser's local storage. They are not automatically synchronized between browsers or devices.

### 💻 Local Code Studio

Code Studio is available on the Create Note and Edit Note pages.

Supported languages:

| Language | Syntax-check method | Required local tool |
| --- | --- | --- |
| C++ | `g++ -std=c++20 -fsyntax-only` or `clang++` | MinGW-w64 / GCC or LLVM Clang |
| Python | Python AST parser (`ast.parse`) | The same Python installation running UENote |
| JavaScript | `node --check` | Node.js |
| C# | `csc`, `mcs`, or a generated `.NET 8` project build | .NET 8 SDK or Mono |

Code Studio includes:

- Language-specific starter templates.
- Lightweight, curated completion suggestions.
- Suggestions filtered by the current token.
- `Ctrl + Space` to open suggestions.
- Arrow keys to navigate suggestions and `Enter` to accept one.
- Syntax checking through the local Flask backend.
- An action to insert the current source into the note as a fenced Markdown code block.

**Important:** These are lightweight editor suggestions, not a full language server or a complete IDE IntelliSense implementation.

## 🧰 Technology Stack

| Area | Technologies |
| --- | --- |
| Backend | Python, Flask |
| ORM / Database | Flask-SQLAlchemy, SQLAlchemy, SQLite |
| Frontend | HTML, CSS, JavaScript, Jinja |
| UI framework | Bootstrap 5.3 (included locally) |
| Markdown | Marked |
| Code highlighting | Highlight.js |
| Date handling | PersianTools |
| Local syntax checking | Python AST, GCC/Clang, Node.js, C# compiler / .NET SDK |

Frontend libraries required by the application are included in the repository under `static/`; a CDN connection is not required for the bundled Bootstrap and highlighting assets.

## 🖥️ Requirements

### Required

- Windows, Linux, or macOS.
- Python **3.10 or newer** recommended.
- `pip` (included with standard Python installations).
- A modern browser such as Chrome, Edge, or Firefox.

### Optional — only for the languages you want to check

- C++: MinGW-w64/GCC or LLVM Clang.
- JavaScript: Node.js.
- C#: .NET 8 SDK or Mono.
- Python syntax checking uses the Python interpreter installed for UENote; no separate compiler is needed.

You can use UENote's note-taking and Markdown features without installing any of the optional C++ / JavaScript / C# tools.

## 🚀 Installation

### 1. Install Python

Download Python from:

- https://www.python.org/downloads/

On Windows, enable **Add Python to PATH** during installation.

Verify the installation:

```bash
python --version
pip --version
```

If your system uses the Python launcher on Windows, `py --version` can be used instead.

### 2. Download the project

Clone the repository:

```bash
git clone https://github.com/Its-Elyas/Local-UENote.git
cd Local-UENote
```

Alternatively, download the repository as a ZIP file from GitHub and extract it.

### 3. Create a virtual environment

**Windows — Command Prompt:**

```bat
python -m venv .venv
.venv\Scripts\activate
```

**Windows — PowerShell:**

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

If PowerShell blocks activation, either use Command Prompt or follow Microsoft's execution-policy guidance. You can also run the environment's Python directly without activating it.

**Linux / macOS:**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 4. Install Python dependencies

With the virtual environment activated:

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

The main dependencies are Flask, Flask-SQLAlchemy, SQLAlchemy, and PersianTools. Exact package versions are pinned in `requirements.txt`.

### 5. Start UENote

From the project root:

```bash
python app.py
```

The development server listens on:

```text
http://127.0.0.1:8080
```

Open that address in your browser.

On Windows, `start_server.bat` is also provided as a convenience launcher. It expects a virtual environment at `venv\`; if you created `.venv` instead, activate `.venv` yourself and run `python app.py`, or update the batch file to match your environment folder.

### 6. First launch and database

UENote uses SQLite. The application creates its database tables when it starts. The database path is:

```text
database/UENote.db
```

Keep a backup of this file if it contains notes you want to preserve.

## 🔧 Installing Local Compilers and Runtimes

The Code Studio syntax-check button uses programs installed on the **same computer that runs Flask**. Installing a compiler on a different computer, or only inside an unrelated IDE, will not make it available to UENote.

After installation, make sure the compiler or runtime executable is available through the system `PATH`. Close and reopen the terminal (and restart UENote) after changing `PATH`.

### C++ — MinGW-w64 / GCC (Windows)

One convenient option is MSYS2:

1. Download and install MSYS2: https://www.msys2.org/
2. Open the **MSYS2 UCRT64** terminal.
3. Install the GCC toolchain:

```bash
pacman -S --needed mingw-w64-ucrt-x86_64-gcc
```

4. Add this directory to the Windows `PATH`:

```text
C:\msys64\ucrt64\bin
```

5. Open a new Command Prompt and verify:

```bat
g++ --version
where g++
```

UENote uses `g++` if available and falls back to `clang++`. It checks C++20 syntax; it does not link or run the program.

**Alternative:** LLVM/Clang can be installed from https://releases.llvm.org/ . Ensure the directory containing `clang++.exe` is on `PATH`, then verify with:

```bat
clang++ --version
where clang++
```

### Python

No additional compiler is needed. UENote uses Python's built-in AST parser to validate Python syntax.

Verify that the Python executable used to start UENote works:

```bash
python --version
```

If you have multiple Python installations, install the project dependencies and launch UENote with the same interpreter.

### JavaScript — Node.js

1. Download the **LTS** release from https://nodejs.org/
2. Install it and ensure the installer adds Node.js to `PATH`.
3. Open a new terminal and verify:

```bash
node --version
npm --version
```

UENote runs `node --check` for JavaScript syntax validation. It does not execute the submitted JavaScript.

### C# — .NET 8 SDK (recommended)

1. Download the .NET 8 SDK from https://dotnet.microsoft.com/en-us/download/dotnet/8.0
2. Install the **SDK**, not only the runtime.
3. Open a new terminal and verify:

```bash
dotnet --info
dotnet --list-sdks
```

UENote creates a temporary .NET 8 class-library project and runs `dotnet build` when `csc` and `mcs` are not available.

**Alternative:** Mono can provide the `mcs` compiler on supported platforms. See https://www.mono-project.com/download/stable/ . Make sure `mcs` is available on `PATH`:

```bash
mcs --version
```

The standalone `csc` / `mcs` route may have different language-version support from the .NET 8 SDK.

### Quick tool availability check

Run these commands in a new terminal. A command that is not installed will return a “not recognized” or “command not found” message.

```bash
python --version
g++ --version
clang++ --version
node --version
dotnet --info
mcs --version
```

You only need the tools for the languages you intend to syntax-check.

## 🧭 How to Use

### 1. Open the dashboard

Start the Flask application and visit `http://127.0.0.1:8080/`. Use the dashboard to access your workspace.

### 2. Create a project

1. Open **Projects** from the navigation.
2. Choose **Add Project**.
3. Enter a project title and, optionally, a description.
4. Save the project.

You can create separate workspaces for different games, courses, prototypes, or software projects.

### 3. Add notes to a project

1. Open the desired project.
2. Navigate to its notes.
3. Select **Create Note**.
4. Enter a title and write your content.
5. Save the note.

Useful note categories include:

- Unreal Engine classes and components.
- C++ header and implementation references.
- Blueprint workflows.
- Gameplay mechanics and AI behavior.
- Bugs, fixes, and debugging sessions.
- Quest design, dialogue, and narrative ideas.
- Tutorials, commands, and learning summaries.

### 4. Choose an editor mode

Use **Classic** to edit Markdown source directly, or **Modern** to write with a visual toolbar.

The preview panel shows the rendered Markdown. You can switch modes while editing; for complex Markdown, review the result in Classic mode before saving.

### 5. Use templates and quick actions

Use the editor toolbar, slash menu, or command palette to insert common structures such as headings, code blocks, tables, checklists, tips, and warnings.

Open the snippet manager to save selected text or code for reuse. Snippets are stored in the current browser's local storage.

### 6. Use Code Studio

1. Open Create Note or Edit Note.
2. Scroll to **Code Studio**.
3. Select C++, Python, JavaScript, or C#.
4. Write or paste your code.
5. Press `Ctrl + Space` or click **Suggestions** to open completion suggestions.
6. Click **Check syntax** to validate the code locally.
7. Use **Insert into note** to add the code to your Markdown note.

If a compiler is missing, Code Studio displays an installation hint for that language.

### 7. Export and back up your notes

Use the `.md` button in the editor to download the current note as a Markdown file.

For a full local backup, stop UENote and copy:

```text
database/UENote.db
```

Also keep any Markdown exports you want to store separately.

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl + Space` | Open Code Studio suggestions |
| `Ctrl + /` | Open the editor command palette |
| `Arrow Up / Arrow Down` | Navigate code suggestions |
| `Enter` | Accept the selected suggestion |
| `Escape` | Close suggestions / command palette |
| `Tab` | Insert indentation in Code Studio |

On macOS, browser and editor shortcuts may use `Command` where supported; the documented Code Studio shortcut is implemented with Ctrl/Meta handling for the platform.

## 💾 Data Storage and Privacy

- Project and note records are stored in the local SQLite database at `database/UENote.db`.
- Draft recovery, editor mode preference, and personal snippets are stored in browser `localStorage`.
- The application does not require a cloud database or user account.
- Browser-local preferences and snippets do not automatically move with the SQLite database.
- Back up both the SQLite database and any exported files you want to preserve.

## 🛡️ Limitations and Security Notes

- UENote is intended for local personal use and is not designed as a hardened public web service.
- Keep the Flask development server bound to localhost. Do not expose it to the public internet or an untrusted network.
- The Code Studio endpoint accepts requests only from loopback clients.
- Submitted source code is **not executed**. Syntax checking is not a sandbox and does not prove that a program is correct, safe, or able to compile in its real project.
- C++ checks are standalone syntax checks. They do not build Unreal Engine modules, process Unreal generated headers, invoke Unreal Build Tool (UBT), or validate Blueprint integration. Use the actual Unreal Engine project and its normal build tools for that.
- The completion list is a small built-in suggestion catalogue; it is not full IntelliSense, autocomplete backed by project symbols, or an LSP.
- The Modern editor focuses on common Markdown structures. Use Classic mode for complex Markdown that may not round-trip exactly.
- Personal snippets and drafts are browser-local. Do not store passwords, API keys, private keys, or other secrets in them.

## 🗃️ Project Structure

```text
Local-UENote/
├── app.py                  # Flask application and routes
├── code_tools.py           # Local syntax-check handlers
├── configuration.py        # Application configuration module
├── extensions.py           # Flask extensions (SQLAlchemy)
├── requirements.txt        # Python dependencies
├── start_server.bat        # Windows convenience launcher
├── controller/
│   └── user.py             # Project and note views / controllers
├── models/
│   └── models.py           # SQLAlchemy models
├── database/
│   └── UENote.db           # Local SQLite database
├── forms/
│   └── UE_forms.py         # Form definitions
├── feature/
│   └── quries/             # Query helpers
├── templates/              # Jinja templates
└── static/
    ├── bootstrap-5.3.8/     # Local Bootstrap assets
    ├── css/                # Application styles
    ├── js/                 # Editor and UI scripts
    ├── highlight/          # Highlight.js assets
    ├── marked/             # Markdown parser assets
    └── readme_files/       # README preview GIFs
```

## 🤝 Contributing

Issues, suggestions, and pull requests are welcome.

When proposing a change:

1. Describe the problem or feature clearly.
2. Keep the local-first workflow in mind.
3. Avoid introducing unnecessary external dependencies.
4. Test note creation, editing, Markdown preview, and database compatibility.
5. For Code Studio changes, document the required local tools and make sure source is never executed by the syntax-check endpoint.

## 📄 License

See the [`LICENSE`](LICENSE) file for license details.
'''
(project / "README.md").write_text(readme, encoding="utf-8")

# Build a fresh distributable ZIP containing the complete project tree.
zip_path = Path("/mnt/data/UENote-vNextPlus-Documented.zip")
if zip_path.exists():
    zip_path.unlink()
with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as z:
    for p in project.rglob("*"):
        if p.is_file() and not any(part in {".venv", "venv", "__pycache__", ".git"} for part in p.parts):
            z.write(p, Path("Local-UENote-main") / p.relative_to(project))

# Validate README presence and ZIP integrity.
with zipfile.ZipFile(zip_path) as z:
    bad = z.testzip()
    names = z.namelist()
    assert bad is None, bad
    assert "Local-UENote-main/README.md" in names
    readme_in_zip = z.read("Local-UENote-main/README.md").decode("utf-8")
    assert "Installing Local Compilers and Runtimes" in readme_in_zip
    assert "Unreal Build Tool" in readme_in_zip

print(f"README written: {project / 'README.md'}")
print(f"ZIP created: {zip_path} ({zip_path.stat().st_size:,} bytes)")
print(f"Files archived: {len(names)}; ZIP integrity: OK")
