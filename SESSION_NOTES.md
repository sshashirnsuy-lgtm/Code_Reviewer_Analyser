# AI Code Review Assistant — Session Notes
**Date:** 2026-06-25  
**Model:** Claude Sonnet 4.6  
**Project:** CA-team3  
**Path:** `C:\Users\Administrator\Desktop\CA-team3`

---

## Problem Statement

Software development teams spend significant time performing manual code reviews to identify bugs, security issues, and style inconsistencies. Automated static analysis tools produce many false positives and lack contextual understanding. The goal was to build an AI assistant that accepts code snippets, analyzes them using GenAI, and returns structured review comments.

**Constraints:**
- Lab environment — no real-time data, no vector DB
- Internal LiteLLM endpoint (self-signed SSL certificate)
- Endpoint: `https://genailab.tcs.in/litellm/openai/deployments/genailab-maas-gpt-4o`
- Model: `genailab-maas-gpt-4o`

---

## Architecture

### Tech Stack
| Component | Library / Tool |
|---|---|
| LLM Orchestration | LangGraph 0.4.3 |
| LLM Chains | LangChain 0.2 + langchain-openai 0.3.35 |
| LLM Backend | LiteLLM proxy → GPT-4o |
| UI | Gradio 5.29.0 |
| Language Detection | Custom heuristics (zero dependencies) |
| HTTP Client | httpx with `verify=False` (lab SSL bypass) |

### LangGraph Pipeline

```
preprocessor → analysis → aggregator → refiner →(conditional)→ formatter → END
```

- **preprocessor** — language detection, syntax check, chunking (80 lines with 10-line overlap)
- **analysis** — calls all 4 specialist agents sequentially
- **aggregator** — deduplicates findings by similarity + line, sorts by severity
- **refiner** — self-critique LLM pass to filter false positives (max 2 rounds)
- **formatter** — builds final report with score, inline comments, per-category grouping

### Four Specialist Agents
| Agent | Focus |
|---|---|
| Bug Detector | Null refs, off-by-one, resource leaks, logic errors, exception handling |
| Security Agent | OWASP Top-10, SQL injection, hardcoded secrets, XSS, insecure deserialization |
| Style Agent | PEP-8/language-specific conventions, bare except, mutable defaults, naming |
| Improvement Agent | Idiomatic rewrites, performance, modern language features |

Each agent:
- Has language-aware system prompts (adapts checks to Python vs Go vs Java etc.)
- Enforces JSON schema output via `JsonOutputParser`
- Tracks errors in `agent_errors` state key (no silent failures)
- Adjusts line numbers correctly for chunked code

### State Schema (`state.py`)
```python
class ReviewState(TypedDict):
    raw_code, filename, repo_path          # inputs
    language, language_family, framework_hints  # detection
    cleaned_code, syntax_valid, syntax_error, chunks, total_lines  # preprocessing
    bug_findings, security_findings, style_findings, improvements  # agent outputs
    all_findings, refined_findings, critique_rounds  # aggregation
    agent_errors                           # error tracking
    final_report, error                    # output
```

---

## Files Created

```
CA-team3/
├── main.py                          CLI: review / scan / ui commands
├── graph.py                         LangGraph assembly + run_review()
├── state.py                         ReviewState TypedDict
├── llm_client.py                    ChatOpenAI with SSL bypass
├── language_detector.py             30+ language detection (extension/shebang/keyword)
├── smoke_test.py                    Offline unit tests (no LLM needed)
├── validate_planted_bugs.py         End-to-end validation (single file)
├── validate_project_scan.py         End-to-end validation (project scan)
├── requirements.txt
├── .env.example
├── agents/
│   ├── bug_detector.py
│   ├── security_agent.py
│   ├── style_agent.py
│   └── improvement_agent.py
├── nodes/
│   ├── preprocessor.py
│   ├── aggregator.py
│   ├── refiner.py
│   └── formatter.py
├── ui/
│   └── gradio_app.py                Two-tab UI (Single File + Project Scan)
├── utils/
│   ├── repo_scanner.py              Local directory walker (skips node_modules etc.)
│   ├── github_loader.py             GitHub URL loader (optional)
│   └── project_analyzer.py         Multi-file orchestration + project report
└── data/
    └── synthetic_examples/
        ├── buggy_python.py
        ├── buggy_javascript.js
        ├── buggy_java.java
        ├── buggy_go.go
        ├── buggy_rust.rs
        ├── buggy_shell.sh
        └── buggy_typescript.ts
```

---

## Bugs Fixed During Session

### 1. `gr.Code` placeholder argument (Gradio 5.x)
**Error:** `TypeError: Code.__init__() got an unexpected keyword argument 'placeholder'`  
**Fix:** Removed unsupported `placeholder=` kwarg from `gr.Code`.

### 2. LangGraph 0.4 parallel fan-out incompatibility
**Error:** `InvalidUpdateError: At key 'result': Can receive only one value per step`  
**Root Cause:** LangGraph 0.4 requires `Annotated` reducer functions on every state key written by parallel branches. Original design used `Send()` fan-out to 4 agents in parallel.  
**Fix:** Replaced `Send()` fan-out with a single `analysis_node` that calls all 4 agents sequentially. Graph shape simplified to linear pipeline.

### 3. Silent agent failures → false 100/100 score
**Error:** All agents returned `[]` silently when LLM failed; formatter scored 0 findings as 100/100.  
**Root Cause:** `except Exception as e: print(...)` in each agent swallowed all errors.  
**Fix:**
- Each agent now appends errors to `agent_errors: List[str]` in state
- `analysis_node` in `graph.py` merges all agent errors
- `formatter_node` returns `score=0` when `agent_errors` present + zero findings
- UI shows ❌ / ⚠️ banner with exact error messages instead of false clean score

### 4. SSL certificate verification failure (lab environment)
**Error:** `SSL: CERTIFICATE_VERIFY_FAILED — unable to get local issuer certificate`  
**Root Cause:** langchain-openai 0.3 uses `httpx` for HTTP, which enforces SSL by default. The lab endpoint uses an internal/self-signed certificate not trusted by Python.  
**Fix:** `llm_client.py` now passes `http_client=httpx.Client(verify=False)` to `ChatOpenAI`.

### 5. langchain-openai 0.3 API parameter rename
**Error:** `APIConnectionError: Connection error` (silent, after SSL fix revealed it)  
**Root Cause:** langchain-openai 0.3 renamed `openai_api_base` → `base_url` and `openai_api_key` → `api_key`.  
**Fix:** Updated `llm_client.py` to use new parameter names.

### 6. Bare except not detected (style agent prompt gap)
**Symptom:** 6/7 planted issues found; `bare except:` missed.  
**Fix:** Added explicit instruction to style agent prompt:  
> "Bare/broad exception handling: bare `except:` or `except Exception:` with no logging swallows errors silently — always catch specific exceptions and log or re-raise"

---

## Validation Results

### Single File (planted-bug code)
7 issues planted:
| Issue | Status |
|---|---|
| Shell injection (`subprocess` + `shell=True`) | ✅ FOUND — CRITICAL |
| Path traversal (`read_file`, `parse_config`) | ✅ FOUND — HIGH |
| Syntax error (missing `:` after `try`) | ✅ FOUND — CRITICAL |
| Insecure deserialization (`pickle.load`) | ✅ FOUND — CRITICAL |
| Bare `except:` swallowing errors | ✅ FOUND — HIGH |
| Unclosed file handles | ✅ FOUND — HIGH |
| Mutable default argument (`output=[]`) | ✅ FOUND — HIGH |

**Result: 7/7 — PASS**

### Project Scan (7 synthetic files)
| File | Score | Findings |
|---|---|---|
| buggy_python.py | 5/100 | 13 |
| buggy_shell.sh | 18/100 | 9 |
| buggy_go.go | 23/100 | 12 |
| buggy_rust.rs | 25/100 | 9 |
| buggy_javascript.js | 28/100 | 9 |
| buggy_typescript.ts | 41/100 | 10 |
| buggy_java.java | 47/100 | 9 |

**Overall project score: 28/100 | Total findings: 71 (12 critical, 39 high, 17 medium)**

---

## UI Features

### Tab 1 — Single File Review
- Code editor (any language, syntax highlighting)
- Filename hint for language detection
- Category filter (All / Bug / Security / Style / Improvement)
- **Live progress bar** — streams 8 named steps while LLM runs (background thread + generator)
- Button disables during analysis, re-enables on completion
- 4 output tabs: Summary · Findings · Inline View · Raw JSON

### Tab 2 — Project Folder Scan (new)
- **Upload Folder** sub-tab — `gr.File(file_count="directory")` browser folder picker
- **Local Path** sub-tab — text input for absolute path (best for lab use)
- Per-file progress: `[1/7] Reviewing buggy_go.go…`
- 4 output tabs: Project Summary · File Breakdown · Top Issues · Raw JSON
- File breakdown table sorted worst-score-first
- Top 15 critical/high issues across entire codebase

---

## How to Run

```bash
# Install dependencies
pip install langgraph langchain langchain-openai langchain-core gradio httpx python-dotenv

# Configure credentials
copy .env.example .env
# Edit .env: set LITELLM_API_KEY

# Launch web UI
python main.py ui
# → http://localhost:7860

# CLI: review a single file
python main.py review path/to/file.py

# CLI: scan a local repo
python main.py scan ./my-project

# Run smoke tests (no LLM needed)
python smoke_test.py

# Run full validation (LLM needed)
python validate_planted_bugs.py
python validate_project_scan.py
```

---

## Language Support (30+)

Python · JavaScript · TypeScript · Java · Go · Rust · C · C++ · C# · Kotlin · Scala · Swift · Dart · Ruby · PHP · Perl · Shell/Bash · PowerShell · SQL · R · Lua · Julia · MATLAB · Haskell · Elixir · Erlang · Clojure · F# · HTML · CSS · SCSS · XML · JSON · YAML · TOML · Terraform

Detection priority: filename extension → shebang line → keyword heuristics

---

## .env Configuration

```env
LITELLM_API_KEY=sk-sjX4EDvoDM-4_TkWS-lzrQ
LITELLM_BASE_URL=https://genailab.tcs.in/litellm/openai/deployments/genailab-maas-gpt-4o
MODEL_NAME=genailab-maas-gpt-4o
GITHUB_TOKEN=optional_for_github_loading
```
