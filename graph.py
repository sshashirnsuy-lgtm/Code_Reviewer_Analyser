"""
LangGraph assembly — wires all nodes into the review pipeline.
Agents run sequentially within a single analysis node to keep the
state schema simple and compatible with LangGraph 0.4+.
"""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

import warnings
warnings.filterwarnings("ignore", category=DeprecationWarning)
warnings.filterwarnings("ignore", category=PendingDeprecationWarning)

from langgraph.graph import StateGraph, END

from state import ReviewState
from nodes.preprocessor import preprocessor_node
from nodes.aggregator import aggregator_node
from nodes.refiner import refiner_node, should_retry
from nodes.formatter import formatter_node
from agents.bug_detector import bug_detector_node
from agents.security_agent import security_agent_node
from agents.style_agent import style_agent_node
from agents.improvement_agent import improvement_agent_node


def analysis_node(state: ReviewState) -> dict:
    """
    Runs all four specialist agents and merges their findings into state.
    Agents are called sequentially; each one makes independent LLM calls.
    All agent_errors are accumulated so the UI can surface LLM failures.
    """
    bug_result      = bug_detector_node(state)
    security_result = security_agent_node(state)
    style_result    = style_agent_node(state)
    improve_result  = improvement_agent_node(state)

    # Accumulate errors from all agents (deduplicated)
    all_errors = []
    seen = set()
    for res in (bug_result, security_result, style_result, improve_result):
        for e in res.get("agent_errors", []):
            if e not in seen:
                all_errors.append(e)
                seen.add(e)

    return {
        "bug_findings":      bug_result.get("bug_findings", []),
        "security_findings": security_result.get("security_findings", []),
        "style_findings":    style_result.get("style_findings", []),
        "improvements":      improve_result.get("improvements", []),
        "agent_errors":      all_errors,
    }


def build_graph():
    graph = StateGraph(ReviewState)

    graph.add_node("preprocessor", preprocessor_node)
    graph.add_node("analysis",     analysis_node)
    graph.add_node("aggregator",   aggregator_node)
    graph.add_node("refiner",      refiner_node)
    graph.add_node("formatter",    formatter_node)

    graph.set_entry_point("preprocessor")
    graph.add_edge("preprocessor", "analysis")
    graph.add_edge("analysis",     "aggregator")
    graph.add_edge("aggregator",   "refiner")
    graph.add_conditional_edges(
        "refiner",
        should_retry,
        {"formatter": "formatter", "aggregator": "aggregator"},
    )
    graph.add_edge("formatter", END)

    return graph.compile()


review_app = build_graph()


def run_review(code: str, filename: str | None = None, repo_path: str | None = None) -> dict:
    """Entry point — returns the final_report dict."""
    initial_state: ReviewState = {
        "raw_code": code,
        "filename": filename,
        "repo_path": repo_path,
        "language": "",
        "language_family": "",
        "framework_hints": [],
        "cleaned_code": "",
        "syntax_valid": True,
        "syntax_error": None,
        "chunks": [],
        "total_lines": 0,
        "bug_findings": [],
        "security_findings": [],
        "style_findings": [],
        "improvements": [],
        "all_findings": [],
        "refined_findings": [],
        "critique_rounds": 0,
        "agent_errors": [],
        "final_report": {},
        "error": None,
    }
    result = review_app.invoke(initial_state)
    return result.get("final_report", {})
