"""
Language & framework detection from filename extension and code content.
No external dependencies — pure heuristics so this works in the air-gapped lab.
"""
import re
from typing import Tuple, List

EXTENSION_MAP = {
    # scripting
    ".py": ("Python", "scripting"),
    ".rb": ("Ruby", "scripting"),
    ".php": ("PHP", "scripting"),
    ".pl": ("Perl", "scripting"),
    ".sh": ("Shell", "scripting"),
    ".bash": ("Shell", "scripting"),
    ".zsh": ("Shell", "scripting"),
    ".ps1": ("PowerShell", "scripting"),
    # c-style
    ".c": ("C", "c-style"),
    ".h": ("C", "c-style"),
    ".cpp": ("C++", "c-style"),
    ".cc": ("C++", "c-style"),
    ".cxx": ("C++", "c-style"),
    ".cs": ("C#", "c-style"),
    ".java": ("Java", "jvm"),
    ".kt": ("Kotlin", "jvm"),
    ".scala": ("Scala", "jvm"),
    ".go": ("Go", "c-style"),
    ".rs": ("Rust", "c-style"),
    ".swift": ("Swift", "c-style"),
    # web / js
    ".js": ("JavaScript", "scripting"),
    ".mjs": ("JavaScript", "scripting"),
    ".cjs": ("JavaScript", "scripting"),
    ".ts": ("TypeScript", "scripting"),
    ".tsx": ("TypeScript", "scripting"),
    ".jsx": ("JavaScript", "scripting"),
    # functional
    ".hs": ("Haskell", "functional"),
    ".ex": ("Elixir", "functional"),
    ".exs": ("Elixir", "functional"),
    ".erl": ("Erlang", "functional"),
    ".clj": ("Clojure", "functional"),
    ".fs": ("F#", "functional"),
    # markup / config
    ".html": ("HTML", "markup"),
    ".htm": ("HTML", "markup"),
    ".css": ("CSS", "markup"),
    ".scss": ("SCSS", "markup"),
    ".sass": ("Sass", "markup"),
    ".xml": ("XML", "markup"),
    ".json": ("JSON", "config"),
    ".yaml": ("YAML", "config"),
    ".yml": ("YAML", "config"),
    ".toml": ("TOML", "config"),
    ".tf": ("Terraform", "config"),
    ".sql": ("SQL", "scripting"),
    ".dart": ("Dart", "c-style"),
    ".r": ("R", "scripting"),
    ".R": ("R", "scripting"),
    ".lua": ("Lua", "scripting"),
    ".m": ("MATLAB", "scripting"),
    ".jl": ("Julia", "scripting"),
}

SHEBANG_MAP = {
    "python": ("Python", "scripting"),
    "ruby": ("Ruby", "scripting"),
    "php": ("PHP", "scripting"),
    "node": ("JavaScript", "scripting"),
    "bash": ("Shell", "scripting"),
    "sh": ("Shell", "scripting"),
    "zsh": ("Shell", "scripting"),
    "perl": ("Perl", "scripting"),
}

KEYWORD_PATTERNS: List[Tuple[str, str, str]] = [
    (r"\bdef\s+\w+\(", "Python", "scripting"),
    (r"\bimport\s+\w+\s*$", "Python", "scripting"),
    (r"\bfn\s+\w+\(", "Rust", "c-style"),
    (r"\bfunc\s+\w+\(", "Go", "c-style"),
    (r"\bpublic\s+class\b", "Java", "jvm"),
    (r"\bfun\s+\w+\(", "Kotlin", "jvm"),
    (r"\bconst\s+\w+\s*=\s*\(", "JavaScript", "scripting"),
    (r"\binterface\s+\w+\s*\{", "TypeScript", "scripting"),
    (r"<\?php", "PHP", "scripting"),
    (r"\bSELECT\b.*\bFROM\b", "SQL", "scripting"),
    (r"\bpackage\s+main\b", "Go", "c-style"),
]

FRAMEWORK_SIGNALS = {
    "Python": {
        "django": ["from django", "import django", "django.db"],
        "flask": ["from flask", "Flask(__name__)"],
        "fastapi": ["from fastapi", "FastAPI()"],
        "pytest": ["import pytest", "def test_"],
        "pandas": ["import pandas", "pd.DataFrame"],
        "sqlalchemy": ["from sqlalchemy", "import sqlalchemy"],
    },
    "JavaScript": {
        "react": ["import React", "from 'react'", "JSX"],
        "express": ["require('express')", "express()"],
        "nextjs": ["from 'next'", "getStaticProps"],
    },
    "TypeScript": {
        "angular": ["@Component", "@NgModule", "@Injectable"],
        "nestjs": ["@Controller", "@Module", "@Injectable"],
        "react": ["import React", "from 'react'"],
    },
    "Java": {
        "spring": ["@SpringBootApplication", "@RestController", "@Service"],
        "junit": ["@Test", "import org.junit"],
    },
}


def detect_language(code: str, filename: str | None = None) -> Tuple[str, str, List[str]]:
    """Returns (language, language_family, framework_hints)."""
    # 1. filename extension
    if filename:
        import os
        ext = os.path.splitext(filename)[1].lower()
        if ext in EXTENSION_MAP:
            lang, family = EXTENSION_MAP[ext]
            return lang, family, _detect_frameworks(code, lang)

    # 2. shebang line
    first_line = code.strip().splitlines()[0] if code.strip() else ""
    if first_line.startswith("#!"):
        for keyword, (lang, family) in SHEBANG_MAP.items():
            if keyword in first_line:
                return lang, family, _detect_frameworks(code, lang)

    # 3. keyword heuristics
    for pattern, lang, family in KEYWORD_PATTERNS:
        if re.search(pattern, code, re.MULTILINE):
            return lang, family, _detect_frameworks(code, lang)

    return "Unknown", "scripting", []


def _detect_frameworks(code: str, language: str) -> List[str]:
    hints = []
    signals = FRAMEWORK_SIGNALS.get(language, {})
    for framework, patterns in signals.items():
        if any(p in code for p in patterns):
            hints.append(framework)
    return hints
