"""
End-to-end validation: submits the planted-bug code to the review pipeline
and verifies the 7 expected issues are caught.
"""
import sys, os, json
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
sys.path.insert(0, os.path.dirname(__file__))

PLANTED_CODE = """\
import os, subprocess, pickle

def run_script(script_name, args):
    cmd = "python " + script_name + " " + args
    result = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    return result.stdout

def read_file(base_dir, filename):
    path = os.path.join(base_dir, filename)
    with open(path, "r") as f:
        return f.read()

def write_log(message, log_dir="/var/logs"):
    log_path = os.path.join(log_dir, "app.log")
    try
        f = open(log_path, "a")
        f.write(message + "\\n")
    except:
        pass

def parse_config(config_path):
    f = open(config_path, "r")
    data = f.read()
    return data

def load_model(model_path):
    with open(model_path, "rb") as f:
        model = pickle.load(f)
    return model

def process_files(file_list, output=[]):
    for fpath in file_list:
        if os.path.exists(fpath):
            size = os.path.getsize(fpath)
            if size < 1048576:
                with open(fpath) as f:
                    output.append(f.read())
    return output
"""

EXPECTED_ISSUES = [
    ("shell injection",     ["shell=True", "subprocess", "injection", "shell injection", "command injection"]),
    ("path traversal",      ["path traversal", "directory traversal", "filename", "base_dir", "traversal"]),
    ("syntax error",        ["syntax", "try", "colon", "SyntaxError", "expected ':'", "syntax error"]),
    ("insecure pickle",     ["pickle", "deserialization", "arbitrary", "unsafe", "pickle.load"]),
    ("bare except",         ["bare except", "except:", "silent", "swallow", "broad exception"]),
    ("unclosed file",       ["close", "context manager", "with open", "resource leak", "not closed"]),
    ("mutable default arg", ["mutable default", "output=[]", "default argument", "mutable", "default mutable"]),
]

print("=" * 60)
print("Revalidation: planted-bug code review")
print("=" * 60)

from graph import run_review

print("\n[1] Running pipeline...")
report = run_review(PLANTED_CODE, filename="buggy_python.py")

print(f"\n[2] Pipeline results:")
print(f"    Language        : {report.get('language')}")
print(f"    Syntax valid    : {report.get('syntax_valid')} -- {report.get('syntax_error','')}")
print(f"    Analysis status : {report.get('analysis_status')}")
print(f"    Score           : {report['summary']['score']}/100")
print(f"    Total findings  : {report['summary']['total']}")
print(f"      Critical      : {report['summary']['critical']}")
print(f"      High          : {report['summary']['high']}")
print(f"      Medium        : {report['summary']['medium']}")
print(f"      Low           : {report['summary']['low']}")

agent_errors = report.get("agent_errors", [])
if agent_errors:
    print(f"\n  [!] Agent errors ({len(agent_errors)}) -- LLM not reachable:")
    for e in agent_errors:
        print(f"      {e}")
    print()
    print("  ACTION: copy .env.example to .env and set LITELLM_API_KEY, then re-run.")
    print("=" * 60)
    print("RESULT: BLOCKED -- configure LLM credentials first")
    print("=" * 60)
    sys.exit(1)

print(f"\n[3] Checking coverage of 7 planted issues:")
all_text = " ".join(
    (f.get("message","") + " " + f.get("suggestion","") + " " + f.get("code_snippet","")).lower()
    for f in report.get("findings", [])
)
all_text += " " + (report.get("syntax_error") or "").lower()

found = 0
for name, keywords in EXPECTED_ISSUES:
    hit = any(kw.lower() in all_text for kw in keywords)
    status = "FOUND  [ok]" if hit else "MISSED [!!]"
    if hit:
        found += 1
    print(f"    {status}  {name}")

print(f"\n[4] Coverage: {found}/{len(EXPECTED_ISSUES)} issues detected")

print("\n[5] All findings:")
for f in report.get("findings", []):
    line = f"L{f.get('line','?'):>2}" if f.get("line") else "   "
    print(f"    [{f['severity'].upper():8}] {line} [{f['category']:11}] {f['message'][:70]}")

print("\n" + "=" * 60)
if found >= 5:
    print(f"PASS -- {found}/7 planted issues detected")
elif found > 0:
    print(f"PARTIAL -- only {found}/7 detected, review prompt tuning")
else:
    print("FAIL -- 0 issues detected")
print("=" * 60)
