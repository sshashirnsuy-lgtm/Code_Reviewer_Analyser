"""
CLI entry point for the AI Code Review Assistant.

Usage:
  # Review a single file
  python main.py review path/to/file.py

  # Review a GitHub URL (file or directory)
  python main.py review https://github.com/owner/repo/blob/main/app.py

  # Review all files in a local repo
  python main.py scan ./my-project

  # Launch the Gradio web UI
  python main.py ui
"""
import sys
import os
import json
import argparse

sys.path.insert(0, os.path.dirname(__file__))


def cmd_review(args):
    from graph import run_review
    target = args.target

    if target.startswith("https://github.com"):
        from utils.github_loader import load_from_url
        print(f"Loading from GitHub: {target}")
        files = load_from_url(target, max_files=args.max_files)
    else:
        if not os.path.exists(target):
            print(f"Error: file not found: {target}", file=sys.stderr)
            sys.exit(1)
        with open(target, encoding="utf-8", errors="replace") as f:
            code = f.read()
        files = [(code, target)]

    for code, filepath in files:
        print(f"\n{'='*60}")
        print(f"Reviewing: {filepath}")
        print(f"{'='*60}")
        report = run_review(code, filename=filepath)
        _print_report(report, args.format)


def cmd_scan(args):
    from graph import run_review
    from utils.repo_scanner import scan_repo

    root = args.path
    if not os.path.isdir(root):
        print(f"Error: not a directory: {root}", file=sys.stderr)
        sys.exit(1)

    print(f"Scanning repo: {root}\n")
    total_findings = 0
    files_reviewed = 0

    for code, filepath in scan_repo(root, max_files=args.max_files):
        print(f"\n{'='*60}")
        print(f"[{files_reviewed + 1}] {filepath}")
        print(f"{'='*60}")
        report = run_review(code, filename=filepath, repo_path=root)
        _print_report(report, args.format)
        total_findings += report.get("summary", {}).get("total", 0)
        files_reviewed += 1

    print(f"\n{'='*60}")
    print(f"SCAN COMPLETE: {files_reviewed} files, {total_findings} total findings")


def cmd_ui(args):
    from ui.gradio_app import demo
    print("Starting Gradio UI at http://localhost:7860")
    demo.launch(server_name="0.0.0.0", server_port=7860, share=False)


def _print_report(report: dict, fmt: str):
    if fmt == "json":
        print(json.dumps(report, indent=2))
        return

    s = report.get("summary", {})
    lang = report.get("language", "Unknown")
    print(f"Language : {lang}  |  Score: {s.get('score', 0)}/100  |  Findings: {s.get('total', 0)}")
    if not report.get("syntax_valid", True):
        print(f"  ⚠ SYNTAX ERROR: {report.get('syntax_error')}")

    findings = report.get("findings", [])
    if not findings:
        print("  ✓ No issues found.")
        return

    sev_icons = {"critical": "🔴", "high": "🟠", "medium": "🟡", "low": "🔵"}
    cat_icons = {"bug": "🐛", "security": "🔒", "style": "✨", "improvement": "💡"}

    for f in findings:
        line = f"L{f.get('line','?')}" if f.get("line") else "   "
        sev  = sev_icons.get(f.get("severity", "low"), "⚪")
        cat  = cat_icons.get(f.get("category", "bug"), "📌")
        print(f"  {sev}{cat} {line:>5}  {f.get('message', '')}")
        print(f"         → {f.get('suggestion', '')}")


def main():
    parser = argparse.ArgumentParser(description="AI Code Review Assistant")
    sub = parser.add_subparsers(dest="command")

    p_review = sub.add_parser("review", help="Review a file or GitHub URL")
    p_review.add_argument("target", help="Local file path or GitHub URL")
    p_review.add_argument("--format", choices=["text", "json"], default="text")
    p_review.add_argument("--max-files", type=int, default=5, dest="max_files")
    p_review.set_defaults(func=cmd_review)

    p_scan = sub.add_parser("scan", help="Scan all source files in a local repo")
    p_scan.add_argument("path", help="Path to local repository")
    p_scan.add_argument("--format", choices=["text", "json"], default="text")
    p_scan.add_argument("--max-files", type=int, default=20, dest="max_files")
    p_scan.set_defaults(func=cmd_scan)

    p_ui = sub.add_parser("ui", help="Launch the Gradio web interface")
    p_ui.set_defaults(func=cmd_ui)

    args = parser.parse_args()
    if not args.command:
        parser.print_help()
        sys.exit(0)
    args.func(args)


if __name__ == "__main__":
    main()
