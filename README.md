
# 🎮 Local UENote
![Local-UENote Preview](static//readme_files/home.gif)
A lightweight local note-taking application designed for:

- Unreal Engine learners
- Game developers
- Programmers
- Quest Designers

Local UENote helps developers organize technical notes, code snippets, gameplay ideas, and quest documentation in a simple local workspace.

![Local-UENote Preview](static//readme_files/dashboard.gif)

---

# ✨ Features

## 📝 Note System
- Create and manage local notes
- Organize game development documentation
- Store gameplay and design ideas

## 💻 Code Support
- Syntax Highlighting
- Live Preview while editing notes or code
- Fast local workflow for technical documentation

## 🔍 Search Support
- Text highlighting using Mark.js
- Easy navigation between notes

## 🗄️ Local Storage
- SQLite database
- Fully local application
- Lightweight and simple architecture

---

# 🛠️ Technologies Used

## Backend
- Python
- Flask

## UI
- Bootstrap

## Libraries
- Highlight.js
- Mark.js

## Database
- SQLite

---

# 🎯 Use Cases

- Unreal Engine learning notes
- Quest writing and narrative documentation
- Gameplay system documentation
- Personal game development wiki
- Code snippet management

---

# 🚀 Goal

The goal of this project is to create a lightweight local workspace for game developers and designers to document ideas, write technical notes, and manage development knowledge efficiently.

---

# 📌 Status

Currently under development.
```


## Code Studio (vNext+)

Create Note and Edit Note include a local Code Studio for C++, Python, JavaScript and C#. It offers lightweight completion suggestions (`Ctrl+Space`), starter templates, syntax checks and insertion of code fences into Markdown notes. Syntax checking is performed by the machine running Flask; install MinGW-w64/Clang, Node.js and the .NET 8 SDK (as needed) and ensure their executables are on `PATH`.

Code Studio does not execute submitted source. C++ syntax checks are standalone and do not replace Unreal Build Tool or a build of the actual Unreal project.
