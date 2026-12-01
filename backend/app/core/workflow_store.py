

import uuid
from typing import Dict, Optional

from .workflow import WorkflowState


_state_registry: Dict[uuid.UUID, WorkflowState] = {}


def save_state(state: WorkflowState) -> None:
    _state_registry[state.workflow_id] = state


def get_state(workflow_id: uuid.UUID) -> Optional[WorkflowState]:
    return _state_registry.get(workflow_id)


def list_states() -> Dict[uuid.UUID, WorkflowState]:
    return dict(_state_registry)
