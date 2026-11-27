"""FastAPI router for workflow management.

Provides:
* ``POST /workflows`` – start a new LangGraph workflow and return its ID.
* ``GET /workflows/{workflow_id}`` – fetch the current ``WorkflowState`` for a
  given workflow.

The actual orchestration runs in the background via ``asyncio.create_task`` so
the endpoint returns immediately.
"""

from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse
from uuid import UUID

from app.core.workflow import WorkflowState
from app.core.workflow_store import save_state, get_state
from app.workflows.graph import run_workflow

router = APIRouter(prefix="/workflows", tags=["workflows"])


@router.post("", response_model=dict)
async def create_workflow() -> dict:
    """Kick‑off a new workflow.

    A fresh ``WorkflowState`` is created, persisted, and the orchestration is
    started in the background.  The caller receives the workflow UUID.
    """
    state = WorkflowState()
    save_state(state)
    # Fire‑and‑forget the orchestration; errors are captured in the state.
    import asyncio

    asyncio.create_task(run_workflow(state))
    return {"workflow_id": str(state.workflow_id)}


@router.patch("/{workflow_id}/approval", response_model=dict)
async def set_approval(workflow_id: UUID, decision: dict) -> dict:
    """Set human approval for a workflow.

    ``decision`` must be a JSON body with a boolean field ``approved``.
    """
    state = get_state(workflow_id)
    if not state:
        raise HTTPException(status_code=404, detail="Workflow not found")
    approved = decision.get("approved")
    if approved is None:
        raise HTTPException(status_code=400, detail="'approved' field required")
    state.approved = bool(approved)
    save_state(state)
    return {"workflow_id": str(workflow_id), "approved": state.approved}


