"""FastAPI router for workflow management.

Provides:
* ``POST /workflows`` – start a new LangGraph workflow and return its ID.
* ``GET /workflows/{workflow_id}`` – fetch the current ``WorkflowState`` for a
  given workflow.

The actual orchestration runs in the background via ``asyncio.create_task`` so
the endpoint returns immediately.
"""

import asyncio

from fastapi import APIRouter, Depends, HTTPException
from uuid import UUID
from pydantic import BaseModel, Field, StrictBool
from sqlalchemy.orm import Session

from app.core.workflow import WorkflowState
from app.core.workflow_store import save_state, get_state
from app.workflows.graph import run_workflow
from app.core.dependencies import get_db, get_current_user_id, resolve_user_id
from app.models.repository import Repository
from app.services.git_service import extract_github_repository

router = APIRouter(prefix="/workflows", tags=["workflows"])


class WorkflowCreateRequest(BaseModel):
    repository_id: int = Field(gt=0)
    diff_type: str = Field(pattern=r"^(pull_request|commit)$")
    identifier: str = Field(min_length=1, max_length=255)


class WorkflowApprovalRequest(BaseModel):
    approved: StrictBool


@router.post("", response_model=dict)
async def create_workflow(
    request: WorkflowCreateRequest,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
) -> dict:
    """Kick‑off a new workflow.

    A fresh ``WorkflowState`` is created, persisted, and the orchestration is
    started in the background.  The caller receives the workflow UUID.
    """
    user_id = resolve_user_id(current_user_id)
    repository = db.get(Repository, request.repository_id)
    if repository is None or repository.owner_id != user_id:
        raise HTTPException(status_code=404, detail="Repository not found")

    try:
        owner, repo = extract_github_repository(repository.github_url)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    state = WorkflowState(
        data={
            "repository_id": repository.id,
            "owner": owner,
            "repo": repo,
            "diff_type": request.diff_type,
            "identifier": request.identifier,
            "user_id": user_id,
        }
    )
    save_state(state)
    # Fire‑and‑forget the orchestration; errors are captured in the state.
    import asyncio

    asyncio.create_task(run_workflow(state))
    return {"workflow_id": str(state.workflow_id)}


@router.get("/{workflow_id}", response_model=WorkflowState)
async def get_workflow(
    workflow_id: UUID,
    current_user_id: int = Depends(get_current_user_id),
) -> WorkflowState:
    state = get_state(workflow_id)
    if not state:
        raise HTTPException(status_code=404, detail="Workflow not found")
    if state.data.get("user_id") != resolve_user_id(current_user_id):
        raise HTTPException(status_code=404, detail="Workflow not found")
    return state


@router.patch("/{workflow_id}/approval", response_model=dict)
async def set_approval(
    workflow_id: UUID,
    decision: WorkflowApprovalRequest,
    current_user_id: int = Depends(get_current_user_id),
) -> dict:
    """Set human approval for a workflow.

    ``decision`` must be a JSON body with a boolean field ``approved``.
    """
    state = get_state(workflow_id)
    if not state:
        raise HTTPException(status_code=404, detail="Workflow not found")
    if state.data.get("user_id") != resolve_user_id(current_user_id):
        raise HTTPException(status_code=404, detail="Workflow not found")
    state.approved = decision.approved
    save_state(state)
    asyncio.create_task(run_workflow(state))
    return {"workflow_id": str(workflow_id), "approved": decision.approved}


