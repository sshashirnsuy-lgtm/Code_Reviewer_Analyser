"""Quick offline smoke test — no LLM calls needed."""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from language_detector import detect_language
from nodes.preprocessor import preprocessor_node
from nodes.aggregator import aggregator_node
from nodes.formatter import formatter_node
from utils.repo_scanner import scan_repo

print("=== Import check ===")
print("OK: language_detector, preprocessor, aggregator, formatter, repo_scanner")

print("\n=== Language detection ===")
cases = [
    ("def foo(): pass", None, "Python"),
    ("public class Foo {}", "Foo.java", "Java"),
    ("func main() {}", "main.go", "Go"),
    ("fn main() {}", "lib.rs", "Rust"),
    ("const x = 1", "index.js", "JavaScript"),
    ("interface Foo {}", "app.ts", "TypeScript"),
    ("#!/bin/bash\necho hi", "deploy.sh", "Shell"),
    ("SELECT * FROM users WHERE id=1", "query.sql", "SQL"),
]
all_pass = True
for code, fname, expected in cases:
    lang, family, hints = detect_language(code, fname)
    ok = "PASS" if lang == expected else f"FAIL (got {lang})"
    if "FAIL" in ok:
        all_pass = False
    print(f"  {ok}  expected={expected}")

print("\n=== Preprocessor node ===")
state = {
    "raw_code": "def hello(name):\n    print('Hello ' + name)\n\nhello('world')\n",
    "filename": "hello.py",
    "repo_path": None,
}
result = preprocessor_node(state)
assert result["language"] == "Python", f"Expected Python, got {result['language']}"
assert result["syntax_valid"] is True, "Expected syntax_valid=True"
assert len(result["chunks"]) >= 1, "Expected at least 1 chunk"
print(f"  PASS  language={result['language']} chunks={len(result['chunks'])} lines={result['total_lines']}")

print("\n=== Syntax error detection ===")
bad_state = {"raw_code": "def foo(\n    pass\n", "filename": "bad.py", "repo_path": None}
bad_result = preprocessor_node(bad_state)
assert bad_result["syntax_valid"] is False, "Expected syntax_valid=False for broken code"
print(f"  PASS  syntax_error='{bad_result['syntax_error']}'")

print("\n=== Aggregator dedup ===")
findings = [
    {"line": 10, "category": "bug", "severity": "high", "message": "null deref", "suggestion": "check null", "confidence": 0.9, "code_snippet": None, "end_line": None, "file": None},
    {"line": 10, "category": "bug", "severity": "high", "message": "null dereference", "suggestion": "add null check", "confidence": 0.8, "code_snippet": None, "end_line": None, "file": None},
    {"line": 20, "category": "security", "severity": "critical", "message": "sql injection", "suggestion": "use params", "confidence": 0.95, "code_snippet": None, "end_line": None, "file": None},
]
agg_state = {**result, "bug_findings": findings[:2], "security_findings": [findings[2]], "style_findings": [], "improvements": []}
agg_result = aggregator_node(agg_state)
deduped = agg_result["all_findings"]
assert len(deduped) == 2, f"Expected 2 after dedup, got {len(deduped)}"
assert deduped[0]["severity"] == "critical", "Critical should be first"
print(f"  PASS  {len(findings)} findings -> {len(deduped)} after dedup, sorted by severity")

print("\n=== Formatter score ===")
fmt_state = {**agg_result, "refined_findings": deduped, "total_lines": 50, "language": "Python",
             "framework_hints": [], "syntax_valid": True, "syntax_error": None}
fmt_result = formatter_node(fmt_state)
report = fmt_result["final_report"]
assert "score" in report["summary"]
assert report["summary"]["critical"] == 1
print(f"  PASS  score={report['summary']['score']} critical={report['summary']['critical']}")

print("\n=== Repo scanner ===")
files = list(scan_repo(".", max_files=20))
print(f"  Found {len(files)} files in project")
assert any("buggy_python" in f.replace("\\", "/") for _, f in files), "Should find synthetic example"
print(f"  PASS")

print(f"\n{'='*40}")
print("ALL SMOKE TESTS PASSED" if all_pass else "SOME LANGUAGE DETECTION TESTS FAILED")
