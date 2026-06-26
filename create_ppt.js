const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9";
pres.title = "AI Code Review Assistant";
pres.author = "CA-team3";

// ── Palette ──────────────────────────────────────────────────────────────────
const C = {
  navy:    "0F1F5C",   // primary dark
  blue:    "1A3A8F",   // primary mid
  accent:  "4F8EF7",   // accent blue
  teal:    "0891B2",   // teal highlight
  mint:    "02C39A",   // success / positive
  white:   "FFFFFF",
  offwhite:"F4F7FF",
  gray:    "64748B",
  lgray:   "E2E8F0",
  darkbg:  "080E2A",   // title/conclusion slide bg
  red:     "EF4444",
  amber:   "F59E0B",
  green:   "22C55E",
};

const makeShadow = () => ({ type:"outer", color:"000000", blur:8, offset:3, angle:45, opacity:0.13 });

// ── Helper: section card (rounded rect + title + body) ───────────────────────
function addCard(slide, x, y, w, h, title, body, bg = C.offwhite, titleColor = C.navy) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h,
    fill: { color: bg },
    line: { color: C.lgray, width: 0.5 },
    rectRadius: 0.12,
    shadow: makeShadow(),
  });
  slide.addText(title, {
    x: x + 0.18, y: y + 0.13, w: w - 0.36, h: 0.32,
    fontSize: 12, bold: true, color: titleColor, margin: 0,
  });
  slide.addText(body, {
    x: x + 0.18, y: y + 0.48, w: w - 0.36, h: h - 0.58,
    fontSize: 10.5, color: "334155", margin: 0, wrap: true,
  });
}

// ── SLIDE 1 — Title ──────────────────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: C.darkbg };

  // Decorative circles
  s.addShape(pres.shapes.OVAL, { x: 7.8, y: -0.6, w: 3.5, h: 3.5, fill:{ color: C.blue, transparency:75 }, line:{ color: C.blue, transparency:75 } });
  s.addShape(pres.shapes.OVAL, { x: 8.6, y: 2.6, w: 2.2, h: 2.2, fill:{ color: C.accent, transparency:82 }, line:{ color: C.accent, transparency:82 } });
  s.addShape(pres.shapes.OVAL, { x:-0.8, y: 3.8, w: 2.5, h: 2.5, fill:{ color: C.teal, transparency:80 }, line:{ color: C.teal, transparency:80 } });

  // Tag pill
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x:0.55, y:0.55, w:2.1, h:0.36, fill:{ color: C.accent, transparency:75 }, line:{ color: C.accent, transparency:60 }, rectRadius: 0.18 });
  s.addText("TCS GenAI Lab  |  CA-team3", { x:0.55, y:0.55, w:2.1, h:0.36, fontSize:8.5, color: C.white, align:"center", valign:"middle", margin:0 });

  s.addText("AI Code Review", { x:0.55, y:1.15, w:8.5, h:1.05, fontSize:52, bold:true, color: C.white, margin:0 });
  s.addText("Assistant", { x:0.55, y:2.05, w:8.5, h:0.95, fontSize:52, bold:true, color: C.accent, margin:0 });

  s.addText("Automated multi-agent code analysis powered by LangGraph + GPT-4o\nBug Detection  ·  Security Review  ·  Style Analysis  ·  Improvement Suggestions", {
    x:0.55, y:3.15, w:7.5, h:0.9, fontSize:13.5, color:"CADCFC", margin:0, lineSpacingMultiple:1.35,
  });

  // Bottom meta row
  s.addText("LangGraph  ·  LangChain  ·  GPT-4o  ·  Gradio  ·  Python", {
    x:0.55, y:5.0, w:9, h:0.35, fontSize:9.5, color: C.gray, margin:0,
  });
}

// ── SLIDE 2 — Problem Statement ───────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  s.addText("The Problem", { x:0.5, y:0.28, w:9, h:0.52, fontSize:30, bold:true, color: C.navy, margin:0 });
  s.addText("Manual code review is slow, inconsistent, and misses critical issues", {
    x:0.5, y:0.84, w:9, h:0.34, fontSize:13, color: C.gray, margin:0,
  });

  const problems = [
    { icon:"⏱", title:"Time Consuming", body:"Senior developers spend 6–8 hours per week on manual code review — time taken away from building features." },
    { icon:"⚠️", title:"Inconsistent Coverage", body:"Static analysis tools have high false-positive rates and no contextual understanding of what the code is trying to do." },
    { icon:"🔐", title:"Security Blind Spots", body:"OWASP Top-10 vulnerabilities like SQL injection, insecure deserialization, and path traversal are routinely missed in manual reviews." },
  ];

  problems.forEach((p, i) => {
    const x = 0.45 + i * 3.1;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x, y:1.45, w:2.9, h:3.5,
      fill:{ color: C.offwhite }, line:{ color: C.lgray, width:0.5 }, rectRadius:0.14,
      shadow: makeShadow(),
    });
    s.addText(p.icon, { x, y:1.6, w:2.9, h:0.7, fontSize:34, align:"center", margin:0 });
    s.addText(p.title, { x: x+0.15, y:2.38, w:2.6, h:0.38, fontSize:13, bold:true, color: C.navy, align:"center", margin:0 });
    s.addText(p.body, { x: x+0.15, y:2.82, w:2.6, h:1.85, fontSize:10.5, color:"334155", margin:0, wrap:true, align:"left" });
  });

  // Bottom callout
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x:0.45, y:5.05, w:9.1, h:0.42, fill:{ color: C.blue }, line:{ color: C.blue }, rectRadius:0.1 });
  s.addText("Goal: Build an AI assistant that provides instant, contextual, multi-language code review — as a single Gradio web app.", {
    x:0.55, y:5.05, w:8.9, h:0.42, fontSize:11, color: C.white, valign:"middle", margin:0, bold:true,
  });
}

// ── SLIDE 3 — Architecture Pipeline ──────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  s.addText("Architecture", { x:0.5, y:0.28, w:9, h:0.52, fontSize:30, bold:true, color: C.navy, margin:0 });
  s.addText("LangGraph orchestrates a 5-node sequential pipeline", {
    x:0.5, y:0.82, w:9, h:0.3, fontSize:13, color: C.gray, margin:0,
  });

  const nodes = [
    { label:"1\nPre-\nprocessor", sub:"Language detect\nSyntax check\nChunking", color: C.teal },
    { label:"2\nAnalysis", sub:"4 LLM agents\nrun in sequence", color: C.accent },
    { label:"3\nAggregator", sub:"Dedup findings\nSort by severity", color: C.blue },
    { label:"4\nRefiner", sub:"Self-critique\nFalse-pos filter", color: "7C3AED" },
    { label:"5\nFormatter", sub:"Score formula\nFinal report", color: C.mint },
  ];

  nodes.forEach((n, i) => {
    const x = 0.35 + i * 1.87;
    // Box
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x, y:1.38, w:1.62, h:1.55,
      fill:{ color: n.color }, line:{ color: n.color }, rectRadius:0.13,
      shadow: makeShadow(),
    });
    s.addText(n.label, { x, y:1.42, w:1.62, h:0.88, fontSize:12.5, bold:true, color: C.white, align:"center", valign:"middle", margin:0 });
    // Sub label box
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: x+0.08, y:3.1, w:1.46, h:0.82,
      fill:{ color: C.offwhite }, line:{ color: C.lgray, width:0.4 }, rectRadius:0.08,
    });
    s.addText(n.sub, { x: x+0.08, y:3.1, w:1.46, h:0.82, fontSize:9, color:"334155", align:"center", valign:"middle", margin:0 });
    // Arrow
    if (i < 4) {
      s.addShape(pres.shapes.LINE, {
        x: x + 1.62, y: 2.15, w: 0.25, h: 0,
        line: { color: C.gray, width: 1.5 },
      });
    }
  });

  // State box
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x:0.35, y:4.18, w:9.3, h:0.88,
    fill:{ color: C.offwhite }, line:{ color: C.lgray, width:0.5 }, rectRadius:0.1,
  });
  s.addText("Shared State (ReviewState TypedDict)  —  flows through every node", {
    x:0.55, y:4.22, w:5.5, h:0.3, fontSize:11, bold:true, color: C.navy, margin:0,
  });
  s.addText("raw_code  →  language + chunks  →  bug/security/style/improvement findings  →  refined_findings  →  final_report + score", {
    x:0.55, y:4.54, w:9.0, h:0.3, fontSize:9.5, color: C.gray, margin:0,
  });
}

// ── SLIDE 4 — The Four Agents ─────────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  s.addText("The Four Specialist Agents", { x:0.5, y:0.28, w:9, h:0.52, fontSize:30, bold:true, color: C.navy, margin:0 });
  s.addText("Each agent is an independent LangChain chain  ·  Language-aware prompts  ·  JSON output enforced", {
    x:0.5, y:0.82, w:9, h:0.3, fontSize:12.5, color: C.gray, margin:0,
  });

  const agents = [
    {
      icon:"🐛", title:"Bug Detector", temp:"temp 0.1", color:"FEF3C7", border:"F59E0B",
      points:["Null pointer / off-by-one errors","Resource leaks (unclosed handles)","Mutable default arguments","Logic errors & infinite loops"],
    },
    {
      icon:"🔒", title:"Security Agent", temp:"temp 0.0", color:"FEE2E2", border:"EF4444",
      points:["OWASP Top-10 vulnerabilities","SQL injection / XSS","Hardcoded secrets & API keys","Insecure deserialization (pickle)"],
    },
    {
      icon:"🎨", title:"Style Agent", temp:"temp 0.1", color:"E0F2FE", border:"0891B2",
      points:["PEP-8 / Effective Go / ESLint","Bare except: & broad catches","Magic numbers & dead code","Naming conventions & complexity"],
    },
    {
      icon:"💡", title:"Improvement Agent", temp:"temp 0.2", color:"DCFCE7", border:"22C55E",
      points:["List comprehensions & Stream API","pathlib over os.path","Context managers over raw open()","Modern language idioms & patterns"],
    },
  ];

  agents.forEach((a, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.4 + col * 4.75, y = 1.32 + row * 2.18;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x, y, w:4.4, h:2.0,
      fill:{ color: a.color }, line:{ color: a.border, width:0.8 }, rectRadius:0.14,
      shadow: makeShadow(),
    });
    s.addText(a.icon + "  " + a.title, { x: x+0.15, y: y+0.1, w:3.0, h:0.38, fontSize:13.5, bold:true, color: C.navy, margin:0 });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: x+3.2, y: y+0.12, w:1.05, h:0.28,
      fill:{ color: a.border }, line:{ color: a.border }, rectRadius:0.1,
    });
    s.addText(a.temp, { x: x+3.2, y: y+0.12, w:1.05, h:0.28, fontSize:8.5, color: C.white, align:"center", valign:"middle", margin:0, bold:true });
    a.points.forEach((pt, pi) => {
      s.addText("▸  " + pt, { x: x+0.15, y: y+0.56 + pi*0.33, w:4.1, h:0.3, fontSize:10, color:"334155", margin:0 });
    });
  });
}

// ── SLIDE 5 — Tech Stack ──────────────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: C.offwhite };

  s.addText("Technology Stack", { x:0.5, y:0.28, w:9, h:0.52, fontSize:30, bold:true, color: C.navy, margin:0 });
  s.addText("Purpose-built for the TCS GenAI Lab environment — no external vector DB, no real-time data", {
    x:0.5, y:0.82, w:9, h:0.3, fontSize:12.5, color: C.gray, margin:0,
  });

  const stack = [
    { layer:"Orchestration", tech:"LangGraph 0.4.3", detail:"Directed graph: nodes + edges + shared TypedDict state. Conditional refiner loop (max 2 rounds).", color: C.accent },
    { layer:"LLM Chains", tech:"LangChain + langchain-openai 0.3.35", detail:"ChatPromptTemplate → ChatOpenAI → JsonOutputParser. Each agent is a single LCEL chain.", color: C.blue },
    { layer:"LLM Backend", tech:"LiteLLM proxy → GPT-4o", detail:"Internal endpoint: genailab.tcs.in  ·  Model: genailab-maas-gpt-4o  ·  SSL bypass via httpx.Client(verify=False).", color: "7C3AED" },
    { layer:"Web UI", tech:"Gradio 5.29.0", detail:"Two tabs: Single File + Project Scan. Generator-based streaming progress (8 named steps). No page reload.", color: C.teal },
    { layer:"Language Detection", tech:"Custom heuristics (zero deps)", detail:"3-layer detection: file extension → shebang line → keyword scoring. Covers 30+ languages.", color: C.mint },
  ];

  stack.forEach((row, i) => {
    const y = 1.28 + i * 0.83;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x:0.4, y, w:9.2, h:0.74,
      fill:{ color: C.white }, line:{ color: C.lgray, width:0.4 }, rectRadius:0.1,
      shadow: makeShadow(),
    });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x:0.4, y, w:1.62, h:0.74,
      fill:{ color: row.color }, line:{ color: row.color }, rectRadius:0.1,
    });
    s.addText(row.layer, { x:0.4, y, w:1.62, h:0.74, fontSize:9.5, bold:true, color: C.white, align:"center", valign:"middle", margin:0 });
    s.addText(row.tech, { x:2.14, y: y+0.06, w:3.5, h:0.28, fontSize:11.5, bold:true, color: C.navy, margin:0 });
    s.addText(row.detail, { x:2.14, y: y+0.36, w:7.3, h:0.3, fontSize:9.5, color: C.gray, margin:0 });
  });
}

// ── SLIDE 6 — How It Works (Flow) ─────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  s.addText("End-to-End Flow", { x:0.5, y:0.28, w:9, h:0.52, fontSize:30, bold:true, color: C.navy, margin:0 });
  s.addText("Tracing a single Python file from submission to scored report", {
    x:0.5, y:0.82, w:9, h:0.3, fontSize:12.5, color: C.gray, margin:0,
  });

  const steps = [
    { num:"01", title:"Submit Code", desc:"User pastes Python code in Gradio. Filename hint: server.py → language=Python detected in 1 ms." },
    { num:"02", title:"Preprocess", desc:"AST syntax check → chunked into 80-line windows with 10-line overlap. State captures total_lines, syntax_valid." },
    { num:"03", title:"4 LLM Calls", desc:"Bug, Security, Style, Improvement agents each invoke GPT-4o with a language-aware prompt. JSON output parsed." },
    { num:"04", title:"Aggregate", desc:"Findings from all 4 agents are merged, deduplicated by >75% text similarity, sorted critical→high→medium→low." },
    { num:"05", title:"Refine", desc:"Self-critique pass: GPT-4o reviews findings and removes false positives. Runs max 2 rounds." },
    { num:"06", title:"Score + Report", desc:"Formula: 100 − (critical×20 + high×10 + medium×5 + low×1). Inline comments keyed by line number returned." },
  ];

  steps.forEach((step, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 0.38 + col * 3.1, y = 1.28 + row * 2.1;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x, y, w:2.85, h:1.88,
      fill:{ color: C.offwhite }, line:{ color: C.lgray, width:0.4 }, rectRadius:0.13,
      shadow: makeShadow(),
    });
    s.addText(step.num, { x, y: y+0.1, w:2.85, h:0.4, fontSize:22, bold:true, color: C.accent, align:"center", margin:0 });
    s.addText(step.title, { x: x+0.15, y: y+0.52, w:2.55, h:0.32, fontSize:12, bold:true, color: C.navy, margin:0 });
    s.addText(step.desc, { x: x+0.15, y: y+0.86, w:2.55, h:0.9, fontSize:9.5, color:"334155", margin:0, wrap:true });
  });
}

// ── SLIDE 7 — Validation Results ──────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  s.addText("Validation Results", { x:0.5, y:0.28, w:9, h:0.52, fontSize:30, bold:true, color: C.navy, margin:0 });
  s.addText("7 deliberate bugs planted in a Python file  —  all 7 detected", {
    x:0.5, y:0.82, w:9, h:0.3, fontSize:12.5, color: C.gray, margin:0,
  });

  // Left: planted bugs list
  const bugs = [
    { sev:"CRITICAL", label:"Shell injection — subprocess shell=True" },
    { sev:"CRITICAL", label:"Syntax error — missing : after try" },
    { sev:"CRITICAL", label:"Insecure deserialization — pickle.load()" },
    { sev:"HIGH",     label:"Path traversal — unsanitised user path" },
    { sev:"HIGH",     label:"Bare except: swallowing all errors" },
    { sev:"HIGH",     label:"Unclosed file handles (no context manager)" },
    { sev:"HIGH",     label:"Mutable default argument — output=[]" },
  ];

  const sevColor = { CRITICAL: C.red, HIGH: C.amber };
  bugs.forEach((b, i) => {
    const y = 1.3 + i * 0.52;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x:0.4, y, w:5.5, h:0.43,
      fill:{ color: C.white }, line:{ color: C.lgray, width:0.4 }, rectRadius:0.08,
      shadow: { type:"outer", color:"000000", blur:4, offset:1, angle:45, opacity:0.08 },
    });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x:0.4, y, w:1.12, h:0.43,
      fill:{ color: sevColor[b.sev] || C.teal }, line:{ color: sevColor[b.sev] || C.teal }, rectRadius:0.08,
    });
    s.addText(b.sev, { x:0.4, y, w:1.12, h:0.43, fontSize:8, bold:true, color: C.white, align:"center", valign:"middle", margin:0 });
    s.addText("✓  " + b.label, { x:1.6, y: y+0.07, w:4.15, h:0.3, fontSize:10.5, color:"1E293B", margin:0 });
  });

  // Right: stat callouts
  const stats = [
    { val:"7/7", label:"Bugs\nDetected", color: C.mint },
    { val:"100%", label:"Detection\nRate", color: C.accent },
    { val:"28s", label:"Avg Review\nTime", color: C.teal },
  ];
  stats.forEach((st, i) => {
    const y = 1.3 + i * 1.45;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x:6.25, y, w:3.25, h:1.25,
      fill:{ color: st.color }, line:{ color: st.color }, rectRadius:0.15,
      shadow: makeShadow(),
    });
    s.addText(st.val, { x:6.25, y: y+0.08, w:3.25, h:0.68, fontSize:44, bold:true, color: C.white, align:"center", margin:0 });
    s.addText(st.label, { x:6.25, y: y+0.76, w:3.25, h:0.42, fontSize:11, color: C.white, align:"center", valign:"top", margin:0 });
  });
}

// ── SLIDE 8 — Project Scan Feature ───────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: C.offwhite };

  s.addText("Project Scan Feature", { x:0.5, y:0.28, w:9, h:0.52, fontSize:30, bold:true, color: C.navy, margin:0 });
  s.addText("Upload an entire codebase folder — get a project-level health score across all languages", {
    x:0.5, y:0.82, w:9, h:0.3, fontSize:12.5, color: C.gray, margin:0,
  });

  // Left: per-file table
  const files = [
    { file:"buggy_python.py",      lang:"Python",     score:5,  findings:13 },
    { file:"buggy_shell.sh",       lang:"Shell",      score:18, findings:9  },
    { file:"buggy_go.go",          lang:"Go",         score:23, findings:12 },
    { file:"buggy_rust.rs",        lang:"Rust",       score:25, findings:9  },
    { file:"buggy_javascript.js",  lang:"JavaScript", score:28, findings:9  },
    { file:"buggy_typescript.ts",  lang:"TypeScript", score:41, findings:10 },
    { file:"buggy_java.java",      lang:"Java",       score:47, findings:9  },
  ];

  // Header
  s.addShape(pres.shapes.RECTANGLE, { x:0.4, y:1.3, w:5.8, h:0.35, fill:{ color: C.navy }, line:{ color: C.navy } });
  ["File", "Language", "Score", "Findings"].forEach((h, i) => {
    const wx = [0.4, 2.15, 3.6, 4.72];
    s.addText(h, { x: wx[i], y:1.3, w:[1.7, 1.4, 1.05, 1.5][i], h:0.35, fontSize:9.5, bold:true, color: C.white, valign:"middle", margin:4 });
  });

  files.forEach((row, i) => {
    const y = 1.65 + i * 0.45;
    const bg = i % 2 === 0 ? C.white : "EEF3FF";
    s.addShape(pres.shapes.RECTANGLE, { x:0.4, y, w:5.8, h:0.45, fill:{ color: bg }, line:{ color: C.lgray, width:0.3 } });
    s.addText(row.file, { x:0.44, y, w:1.66, h:0.45, fontSize:9, color:"334155", valign:"middle", margin:3 });
    s.addText(row.lang, { x:2.15, y, w:1.35, h:0.45, fontSize:9, color:"334155", valign:"middle", margin:3 });

    // Score with color bar
    const scoreColor = row.score < 25 ? C.red : row.score < 45 ? C.amber : C.mint;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x:3.62, y: y+0.1, w:0.8, h:0.25,
      fill:{ color: scoreColor }, line:{ color: scoreColor }, rectRadius:0.05,
    });
    s.addText(row.score + "/100", { x:3.62, y: y+0.1, w:0.8, h:0.25, fontSize:8.5, bold:true, color: C.white, align:"center", valign:"middle", margin:0 });
    s.addText(String(row.findings), { x:4.72, y, w:1.45, h:0.45, fontSize:9, color:"334155", valign:"middle", margin:3, align:"center" });
  });

  // Right: project summary stats
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x:6.45, y:1.3, w:3.1, h:3.82,
    fill:{ color: C.navy }, line:{ color: C.navy }, rectRadius:0.14,
    shadow: makeShadow(),
  });
  s.addText("Project Summary", { x:6.55, y:1.38, w:2.9, h:0.35, fontSize:12, bold:true, color: C.white, align:"center", margin:0 });

  const projStats = [
    { label:"Project Score", val:"28/100", color: C.red },
    { label:"Files Scanned", val:"7", color: C.accent },
    { label:"Total Findings", val:"71", color: C.amber },
    { label:"Critical", val:"12", color: C.red },
    { label:"High", val:"39", color: C.amber },
    { label:"Medium", val:"17", color: C.mint },
  ];
  projStats.forEach((ps, i) => {
    const y = 1.88 + i * 0.54;
    s.addText(ps.label, { x:6.6, y, w:1.6, h:0.36, fontSize:9.5, color:"CADCFC", margin:0, valign:"middle" });
    s.addText(ps.val, { x:8.22, y, w:1.25, h:0.36, fontSize:13, bold:true, color: ps.color, margin:0, align:"right", valign:"middle" });
  });

  // Weighted score note
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x:0.4, y:5.0, w:9.2, h:0.42, fill:{ color:"EEF3FF" }, line:{ color: C.accent, width:0.5 }, rectRadius:0.08 });
  s.addText("Weighted project score = Σ(file_score × file_lines) / total_lines  ·  Worst files weighted heavier if they have more code", {
    x:0.55, y:5.0, w:9.0, h:0.42, fontSize:9.5, color: C.navy, valign:"middle", margin:0,
  });
}

// ── SLIDE 9 — Language Support ────────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  s.addText("Language Support — 30+", { x:0.5, y:0.28, w:9, h:0.52, fontSize:30, bold:true, color: C.navy, margin:0 });
  s.addText("3-layer detection: extension  →  shebang line  →  keyword frequency scoring", {
    x:0.5, y:0.82, w:9, h:0.3, fontSize:12.5, color: C.gray, margin:0,
  });

  const groups = [
    { label:"Systems & Compiled",  color:"EDE9FE", border:"7C3AED", langs:"C  ·  C++  ·  Rust  ·  Go  ·  Zig" },
    { label:"JVM Languages",        color:"FEE2E2", border: C.red,   langs:"Java  ·  Kotlin  ·  Scala  ·  Groovy" },
    { label:"Scripting",            color:"FEF3C7", border: C.amber, langs:"Python  ·  Ruby  ·  Perl  ·  Lua  ·  Julia" },
    { label:"Web & TypeScript",     color:"E0F2FE", border: C.teal,  langs:"JavaScript  ·  TypeScript  ·  HTML  ·  CSS  ·  SCSS" },
    { label:"Shell & Config",       color:"DCFCE7", border: C.mint,  langs:"Bash  ·  PowerShell  ·  YAML  ·  TOML  ·  Terraform" },
    { label:"Data & Functional",    color:"FEE2E2", border:"F97316", langs:"SQL  ·  R  ·  Haskell  ·  Elixir  ·  Erlang  ·  F#" },
  ];

  groups.forEach((g, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 0.4 + col * 3.12, y = 1.28 + row * 1.85;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x, y, w:2.9, h:1.68,
      fill:{ color: g.color }, line:{ color: g.border, width:0.7 }, rectRadius:0.13,
      shadow: makeShadow(),
    });
    s.addText(g.label, { x: x+0.15, y: y+0.12, w:2.6, h:0.35, fontSize:11.5, bold:true, color: C.navy, margin:0 });
    s.addText(g.langs, { x: x+0.15, y: y+0.52, w:2.6, h:0.98, fontSize:10.5, color:"334155", margin:0, wrap:true, lineSpacingMultiple:1.4 });
  });

  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x:0.4, y:5.08, w:9.2, h:0.36, fill:{ color: C.offwhite }, line:{ color: C.lgray }, rectRadius:0.08 });
  s.addText("Each agent prompt is dynamically adapted with language-specific rules — PEP-8 for Python · Effective Go · Google Java Style · Rust API Guidelines", {
    x:0.55, y:5.08, w:9.0, h:0.36, fontSize:9.5, color: C.navy, valign:"middle", margin:0,
  });
}

// ── SLIDE 10 — Challenges Solved ──────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: C.white };

  s.addText("Key Challenges Solved", { x:0.5, y:0.28, w:9, h:0.52, fontSize:30, bold:true, color: C.navy, margin:0 });
  s.addText("Real obstacles encountered in the TCS lab environment — and how they were fixed", {
    x:0.5, y:0.82, w:9, h:0.3, fontSize:12.5, color: C.gray, margin:0,
  });

  const challenges = [
    {
      num:"1", title:"False 100/100 Score",
      problem:"Bare except: in every agent silently swallowed LLM errors → zero findings → formatter returned 100/100.",
      fix:"Added agent_errors list to ReviewState. Formatter returns score=0 when all agents fail. UI shows ❌ banner with exact error.",
      color:"FEE2E2", border: C.red,
    },
    {
      num:"2", title:"SSL Certificate Failure",
      problem:"Lab uses an internal self-signed cert. langchain-openai 0.3 uses httpx which enforces SSL by default → connection refused.",
      fix:"llm_client.py passes http_client=httpx.Client(verify=False) to ChatOpenAI. All agents use a single shared HTTP client.",
      color:"FEF3C7", border: C.amber,
    },
    {
      num:"3", title:"LangGraph Fan-Out Conflict",
      problem:"LangGraph 0.4 requires Annotated reducers for every state key written by parallel branches. Original Send() design failed.",
      fix:"Replaced Send() fan-out with a single analysis_node that calls all 4 agents sequentially. Graph is now a clean linear pipeline.",
      color:"E0F2FE", border: C.teal,
    },
  ];

  challenges.forEach((c, i) => {
    const y = 1.28 + i * 1.38;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x:0.4, y, w:9.2, h:1.22,
      fill:{ color: c.color }, line:{ color: c.border, width:0.7 }, rectRadius:0.13,
      shadow: makeShadow(),
    });
    s.addShape(pres.shapes.OVAL, { x:0.52, y: y+0.22, w:0.56, h:0.56, fill:{ color: c.border }, line:{ color: c.border } });
    s.addText(c.num, { x:0.52, y: y+0.22, w:0.56, h:0.56, fontSize:16, bold:true, color: C.white, align:"center", valign:"middle", margin:0 });
    s.addText(c.title, { x:1.22, y: y+0.1, w:7.8, h:0.32, fontSize:13, bold:true, color: C.navy, margin:0 });
    s.addText("Problem:  " + c.problem, { x:1.22, y: y+0.44, w:7.8, h:0.3, fontSize:9.5, color:"4B1C1C", margin:0 });
    s.addText("Fix:  " + c.fix, { x:1.22, y: y+0.76, w:7.8, h:0.38, fontSize:9.5, color:"164B2B", margin:0, wrap:true });
  });
}

// ── SLIDE 11 — UI Features ────────────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: C.offwhite };

  s.addText("Gradio Web UI", { x:0.5, y:0.28, w:9, h:0.52, fontSize:30, bold:true, color: C.navy, margin:0 });
  s.addText("Two-tab interface  ·  Live streaming progress  ·  JSON export  ·  http://localhost:7860", {
    x:0.5, y:0.82, w:9, h:0.3, fontSize:12.5, color: C.gray, margin:0,
  });

  // Tab 1
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x:0.4, y:1.28, w:4.55, h:3.9, fill:{ color: C.white }, line:{ color: C.lgray, width:0.5 }, rectRadius:0.14, shadow: makeShadow() });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x:0.4, y:1.28, w:4.55, h:0.42, fill:{ color: C.blue }, line:{ color: C.blue }, rectRadius:0.14 });
  s.addText("Tab 1 — Single File Review", { x:0.55, y:1.28, w:4.25, h:0.42, fontSize:12, bold:true, color: C.white, valign:"middle", margin:0 });
  const t1 = [
    "Code editor with syntax highlighting",
    "Filename hint for language detection",
    "Category filter: All / Bug / Security / Style / Improvement",
    "Live progress bar — 8 named steps streamed while LLM runs",
    "Button disables during analysis, re-enables on completion",
    "4 output tabs: Summary · Findings · Inline View · Raw JSON",
  ];
  t1.forEach((pt, i) => {
    s.addText("▸  " + pt, { x:0.6, y:1.82 + i * 0.51, w:4.15, h:0.42, fontSize:10, color:"334155", margin:0 });
  });

  // Tab 2
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x:5.15, y:1.28, w:4.45, h:3.9, fill:{ color: C.white }, line:{ color: C.lgray, width:0.5 }, rectRadius:0.14, shadow: makeShadow() });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x:5.15, y:1.28, w:4.45, h:0.42, fill:{ color: C.teal }, line:{ color: C.teal }, rectRadius:0.14 });
  s.addText("Tab 2 — Project Folder Scan", { x:5.28, y:1.28, w:4.2, h:0.42, fontSize:12, bold:true, color: C.white, valign:"middle", margin:0 });
  const t2 = [
    "Upload Folder sub-tab (browser picker)",
    "Local Path sub-tab for absolute path (lab best practice)",
    "Per-file progress: [1/7] Reviewing buggy_go.go…",
    "4 output tabs: Summary · File Breakdown · Top Issues · JSON",
    "File breakdown table sorted worst-score-first",
    "Top 15 critical/high issues across entire codebase",
  ];
  t2.forEach((pt, i) => {
    s.addText("▸  " + pt, { x:5.32, y:1.82 + i * 0.51, w:4.15, h:0.42, fontSize:10, color:"334155", margin:0 });
  });
}

// ── SLIDE 12 — Conclusion ─────────────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: C.darkbg };

  s.addShape(pres.shapes.OVAL, { x:7.5, y:-0.5, w:3.8, h:3.8, fill:{ color: C.blue, transparency:75 }, line:{ color: C.blue, transparency:75 } });
  s.addShape(pres.shapes.OVAL, { x:-0.6, y:3.6, w:2.8, h:2.8, fill:{ color: C.teal, transparency:80 }, line:{ color: C.teal, transparency:80 } });

  s.addText("What We Built", { x:0.55, y:0.62, w:9, h:0.55, fontSize:32, bold:true, color: C.white, margin:0 });

  const bullets = [
    { icon:"✅", text:"Multi-agent code review using LangGraph + LangChain + GPT-4o" },
    { icon:"✅", text:"7/7 planted bugs detected — 0 false negatives in validation" },
    { icon:"✅", text:"30+ language support with zero dependencies (pure heuristics)" },
    { icon:"✅", text:"Project-level scan across entire codebases with weighted health score" },
    { icon:"✅", text:"Self-critique refiner loop to filter false positives" },
    { icon:"✅", text:"Live streaming Gradio UI with progress, score, inline comments, JSON export" },
  ];

  bullets.forEach((b, i) => {
    s.addText(b.icon + "  " + b.text, { x:0.6, y:1.35 + i * 0.52, w:8.8, h:0.42, fontSize:13, color:"CADCFC", margin:0 });
  });

  // Bottom divider
  s.addShape(pres.shapes.LINE, { x:0.55, y:4.62, w:8.9, h:0, line:{ color: C.accent, width:0.5 } });

  s.addText("CA-team3  ·  TCS GenAI Lab  ·  2026", {
    x:0.55, y:4.78, w:5, h:0.35, fontSize:10.5, color: C.gray, margin:0,
  });
  s.addText("python main.py ui  →  http://localhost:7860", {
    x:5.5, y:4.78, w:4.1, h:0.35, fontSize:10.5, color: C.accent, margin:0, align:"right",
  });
}

// ── Write file ────────────────────────────────────────────────────────────────
pres.writeFile({ fileName: "AI_Code_Review_Assistant.pptx" })
  .then(() => console.log("DONE: AI_Code_Review_Assistant.pptx"))
  .catch(err => { console.error(err); process.exit(1); });
