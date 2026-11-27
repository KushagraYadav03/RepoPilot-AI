"""In‑memory store for active workflow states.

In a production system this would be persisted to a database, but for the
purpose of the week‑7 prototype we keep a simple module‑level dictionary.
"""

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
