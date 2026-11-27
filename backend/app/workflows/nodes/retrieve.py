"""LangGraph node for retrieving repository data.

The node fetches changed files, diffs, and any metadata required for downstream
steps.  It updates the shared ``WorkflowState`` under the ``retrieval`` key.
"""

from typing import Any, Dict

from app.core.workflow import WorkflowState, NodeStatus


async def retrieve(state: WorkflowState) -> WorkflowState:
    """Perform repository retrieval.

    In a real implementation this would call the GitHub service layer.  For the
    purpose of this skeleton we simulate a successful fetch.
    """
    state.set_node_status("retrieve", NodeStatus.RUNNING)
    # Simulated payload – replace with ``git_service`` calls later.
    fake_payload: Dict[str, Any] = {
        "files": [],
        "diff_summary": {},
    }
    state.data["retrieval"] = fake_payload
    state.set_node_status("retrieve", NodeStatus.SUCCESS)
    return state
