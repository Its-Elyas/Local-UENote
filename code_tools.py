"""Local, syntax-only checks for UENote's Code Studio.

No submitted source is executed. Compiler processes are invoked without a shell,
inside a temporary directory, with a short timeout and bounded source/output size.
"""
from __future__ import annotations

import ast
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

MAX_SOURCE_CHARS = 100_000
TIMEOUT_SECONDS = 25


def _run(command: list[str], cwd: str) -> dict:
    try:
        result = subprocess.run(
            command, cwd=cwd, capture_output=True, text=True,
            timeout=TIMEOUT_SECONDS, shell=False,
            env={**os.environ, "DOTNET_CLI_TELEMETRY_OPTOUT": "1"},
        )
        output = (result.stdout + "\n" + result.stderr).strip()
        return {"ok": result.returncode == 0, "output": output[:12000] or ("No errors found." if result.returncode == 0 else "Compiler returned an error."), "returncode": result.returncode}
    except subprocess.TimeoutExpired:
        return {"ok": False, "output": f"Syntax check exceeded {TIMEOUT_SECONDS} seconds and was stopped.", "returncode": -1}


def check_source(language: str, source: str) -> dict:
    language = (language or "").lower()
    if language not in {"cpp", "python", "js", "csharp"}:
        return {"ok": False, "output": "Unsupported language.", "returncode": -1}
    if not isinstance(source, str) or not source.strip():
        return {"ok": False, "output": "Enter some code first.", "returncode": -1}
    if len(source) > MAX_SOURCE_CHARS:
        return {"ok": False, "output": f"Source is too large (limit: {MAX_SOURCE_CHARS:,} characters).", "returncode": -1}

    if language == "python":
        try:
            ast.parse(source)
            return {"ok": True, "output": "Python syntax is valid (AST parse passed).", "returncode": 0, "compiler": "Python AST"}
        except SyntaxError as exc:
            return {"ok": False, "output": f"Line {exc.lineno}, column {exc.offset}: {exc.msg}", "returncode": 1, "compiler": "Python AST"}

    with tempfile.TemporaryDirectory(prefix="uenote-check-") as temp_dir:
        root = Path(temp_dir)
        if language == "cpp":
            compiler = shutil.which("g++") or shutil.which("clang++")
            if not compiler:
                return {"ok": False, "output": "No local C++ compiler found. Install MinGW-w64 (g++) or LLVM/Clang and make sure it is on PATH.", "returncode": -1}
            source_file = root / "main.cpp"
            source_file.write_text(source, encoding="utf-8")
            result = _run([compiler, "-std=c++20", "-fsyntax-only", str(source_file)], temp_dir)
            result["compiler"] = Path(compiler).name
            return result

        if language == "js":
            node = shutil.which("node")
            if not node:
                return {"ok": False, "output": "Node.js was not found. Install Node.js and add node to PATH.", "returncode": -1}
            source_file = root / "main.js"
            source_file.write_text(source, encoding="utf-8")
            result = _run([node, "--check", str(source_file)], temp_dir)
            result["compiler"] = "Node.js --check"
            return result

        compiler = shutil.which("csc") or shutil.which("mcs")
        source_file = root / "Main.cs"
        source_file.write_text(source, encoding="utf-8")
        if compiler:
            if Path(compiler).name.lower().startswith("mcs"):
                command = [compiler, "-target:library", f"-out:{root / 'Check.dll'}", str(source_file)]
            else:
                command = [compiler, "/nologo", "/target:library", f"/out:{root / 'Check.dll'}", str(source_file)]
            result = _run(command, temp_dir)
            result["compiler"] = Path(compiler).name
            return result
        dotnet = shutil.which("dotnet")
        if dotnet:
            project_file = root / "CodeCheck.csproj"
            project_file.write_text('<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><TargetFramework>net8.0</TargetFramework><OutputType>Library</OutputType><EnableDefaultCompileItems>false</EnableDefaultCompileItems><ImplicitUsings>enable</ImplicitUsings><Nullable>enable</Nullable></PropertyGroup><ItemGroup><Compile Include="Main.cs" /></ItemGroup></Project>', encoding="utf-8")
            result = _run([dotnet, "build", str(project_file), "--nologo", "--verbosity", "quiet"], temp_dir)
            result["compiler"] = "dotnet build"
            return result
        return {"ok": False, "output": "No C# compiler found. Install the .NET 8 SDK or Mono (mcs), then make sure dotnet/csc/mcs is on PATH.", "returncode": -1}
