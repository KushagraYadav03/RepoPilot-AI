"""LangGraph node for analyzing code changes.

The node receives the payload created by the ``retrieve`` node and runs static
analysis / LLM‑driven reasoning.  The result is stored under the ``analysis``
key in the shared ``WorkflowState``.
"""

from typing import Any, Dict

from app.core.workflow import WorkflowState, NodeStatus


async def analyze(state: WorkflowState) -> WorkflowState:
    state.set_node_status("analyze", NodeStatus.RUNNING)
    # Placeholder – in production call the analysis service.
    analysis_result: Dict[str, Any] = {
        "issues": [],
        "summary": "No issues detected (placeholder).",
    }
    state.data["analysis"] = analysis_result
    state.set_node_status("analyze", NodeStatus.SUCCESS)
    return state
