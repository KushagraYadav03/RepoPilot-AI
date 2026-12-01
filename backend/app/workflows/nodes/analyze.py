"""LangGraph node for analyzing code changes.

The node receives the payload created by the ``retrieve`` node and runs static
analysis / LLM‑driven reasoning.  The result is stored under the ``analysis``
key in the shared ``WorkflowState``.
"""

from app.core.workflow import WorkflowState, NodeStatus
from app.services.code_review_service import CodeReviewService


async def analyze(state: WorkflowState) -> WorkflowState:
    state.set_node_status("analyze", NodeStatus.RUNNING)
    repository_id = state.data.get("repository_id")
    diff = state.data.get("diff")
    if not isinstance(repository_id, int) or not isinstance(diff, dict):
        state.record_error("Workflow analysis requires a repository and GitHub diff.")
        state.set_node_status("analyze", NodeStatus.FAILURE)
        return state

    review = await CodeReviewService().review_code_changes(
        repository_id=repository_id,
        diff=diff,
    )
    state.data["analysis"] = review.model_dump(mode="json")
    state.set_node_status("analyze", NodeStatus.SUCCESS)
    return state
