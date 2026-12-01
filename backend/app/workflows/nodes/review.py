"""LangGraph node for reviewing code changes.

The node consumes the analysis payload and decides what kind of patch (if any)
should be generated.  In a full implementation it would call an LLM service.
"""

from app.core.workflow import WorkflowState, NodeStatus


async def review(state: WorkflowState) -> WorkflowState:
    state.set_node_status("review", NodeStatus.RUNNING)
    analysis = state.data.get("analysis") or {}
    findings = analysis.get("findings") or []
    review_result = {
        "action": "review",
        "finding_count": len(findings),
        "details": analysis.get("summary") or "Code review completed.",
    }
    state.data["review"] = review_result
    state.set_node_status("review", NodeStatus.SUCCESS)
    return state
