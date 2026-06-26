"""Quick validation of the project scan feature against synthetic examples."""
import sys, os, warnings
warnings.filterwarnings("ignore")
sys.path.insert(0, os.path.dirname(__file__))
sys.stdout.reconfigure(encoding="utf-8", errors="replace")

from utils.project_analyzer import analyze_local_folder

msgs = []
def cb(frac, msg):
    msgs.append(msg)
    print(f"  [{int(frac*100):3d}%] {msg}")

print("=" * 60)
print("Project scan: data/synthetic_examples")
print("=" * 60)

report = analyze_local_folder("data/synthetic_examples", cb)

print()
print(f"Files analysed : {report['files_analyzed']}")
print(f"Languages      : {report['language_distribution']}")
print(f"Project score  : {report['project_score']}/100")
print(f"Total findings : {report['summary']['total']}")
print(f"  Critical     : {report['summary']['critical']}")
print(f"  High         : {report['summary']['high']}")
print(f"  Medium       : {report['summary']['medium']}")
print()
print("Per-file scores (worst first):")
for r in report["per_file"]:
    fn = r["filename"]
    sc = r["score"]
    fc = r["findings_count"]
    print(f"  {fn:35s}  score={sc:3d}/100  findings={fc}")

print()
print("Top 3 critical findings across project:")
for i, f in enumerate(report["top_critical_findings"][:3], 1):
    fname = os.path.basename(f.get("file","?"))
    print(f"  {i}. [{f.get('severity','?').upper():8s}] {fname}:L{f.get('line','?')} -- {f.get('message','')[:60]}")

print()
print("=" * 60)
if report["files_analyzed"] > 0 and report["summary"]["total"] > 0:
    print(f"PASS -- {report['files_analyzed']} files, {report['summary']['total']} total findings")
else:
    print("FAIL -- no findings returned")
print("=" * 60)
