"""LangGraph node for generating a report after successful tests.

The node consumes the payload from the ``test`` node and produces a short
summary that can be returned to the caller or persisted.  In a full system this
would format a markdown/HTML report, but here we keep it simple.
"""

from typing import Any, Dict

from app.core.workflow import WorkflowState, NodeStatus


async def report(state: WorkflowState) -> WorkflowState:
    state.set_node_status("report", NodeStatus.RUNNING)
    test_result = state.data.get("test", {})
    report_body: Dict[str, Any] = {
        "summary": (
            "All checks passed. Ready to create a PR." if test_result.get("passed")
            else "Tests failed – manual review required."
        ),
        "details": test_result.get("details", ""),
    }
    state.data["report"] = report_body
    state.set_node_status("report", NodeStatus.SUCCESS)
    return state
