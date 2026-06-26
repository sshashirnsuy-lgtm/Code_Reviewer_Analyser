from typing import TypedDict, List, Optional, Dict, Any


class Finding(TypedDict):
    line: Optional[int]
    end_line: Optional[int]
    file: Optional[str]
    category: str        # "bug" | "security" | "style" | "improvement"
    severity: str        # "critical" | "high" | "medium" | "low"
    message: str
    suggestion: str
    code_snippet: Optional[str]
    confidence: float    # 0.0 – 1.0


class ReviewState(TypedDict):
    # inputs
    raw_code: str
    filename: Optional[str]
    repo_path: Optional[str]

    # detected language & context
    language: str
    language_family: str   # "c-style" | "scripting" | "jvm" | "functional" | "markup" | "config"
    framework_hints: List[str]

    # preprocessing
    cleaned_code: str
    syntax_valid: bool
    syntax_error: Optional[str]
    chunks: List[str]
    total_lines: int

    # agent findings
    bug_findings: List[Finding]
    security_findings: List[Finding]
    style_findings: List[Finding]
    improvements: List[Finding]

    # aggregation
    all_findings: List[Finding]
    refined_findings: List[Finding]
    critique_rounds: int

    # agent error tracking
    agent_errors: List[str]

    # final output
    final_report: Dict[str, Any]
    error: Optional[str]
