"""LangGraph node for retrieving repository changes."""

from app.core.workflow import WorkflowState, NodeStatus
from app.services.git_service import (
    fetch_github_pull_request_diff,
    fetch_github_commit_diff,
)


async def retrieve(state: WorkflowState) -> WorkflowState:
    state.set_node_status("retrieve", NodeStatus.RUNNING)
    payload = state.data
    owner = payload.get("owner")
    repo = payload.get("repo")
    diff_type = payload.get("diff_type")
    identifier = payload.get("identifier")

    if not all([owner, repo, diff_type, identifier]):
        state.record_error("Workflow retrieval requires repository, diff type, and identifier.")
        state.set_node_status("retrieve", NodeStatus.FAILURE)
        return state

    if diff_type == "pull_request":
        diff = await fetch_github_pull_request_diff(
            owner=owner,
            repo=repo,
            pull_number=int(identifier),
        )
    elif diff_type == "commit":
        diff = await fetch_github_commit_diff(
            owner=owner,
            repo=repo,
            commit_sha=identifier,
        )
    else:
        state.record_error("Unsupported workflow diff type.")
        state.set_node_status("retrieve", NodeStatus.FAILURE)
        return state

    state.data["diff"] = diff
    state.data["retrieval"] = {
        "file_count": len(diff.get("files", [])),
        "repository": diff.get("repository"),
        "identifier": diff.get("identifier"),
    }
    state.set_node_status("retrieve", NodeStatus.SUCCESS)
    return state
