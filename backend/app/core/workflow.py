"""Workflow state definitions for LangGraph orchestration.

This module defines the shared state object that flows through the directed graph
nodes.  Each node receives an instance, mutates it, and returns it.  The state is
persisted in the database via the existing repository models when a workflow is
started.
"""

from __future__ import annotations

import uuid
from datetime import datetime
from enum import Enum
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


class NodeStatus(str, Enum):
    """Possible execution status for a graph node."""

    QUEUED = "queued"
    RUNNING = "running"
    SUCCESS = "success"
    FAILURE = "failure"
    AWAITING_APPROVAL = "awaiting_approval"
    SKIPPED = "skipped"


class WorkflowState(BaseModel):
    """Shared mutable state passed between LangGraph nodes.

    The model is deliberately lightweight – heavy data (e.g., raw diffs) should be
    stored in external storage and referenced via IDs.
    """

    workflow_id: uuid.UUID = Field(default_factory=uuid.uuid4)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    # Generic bag for node‑specific payloads
    data: Dict[str, Any] = Field(default_factory=dict)
    # Per‑node status tracking
    node_statuses: Dict[str, NodeStatus] = Field(default_factory=dict)
    # Human approval flag (None = not required, True/False = decision)
    approved: Optional[bool] = None
    # Optional error message from a failing node
    error: Optional[str] = None

    def set_node_status(self, node_name: str, status: NodeStatus) -> None:
        self.node_statuses[node_name] = status
        self.updated_at = datetime.utcnow()

    def mark_approved(self, decision: bool) -> None:
        self.approved = decision
        self.updated_at = datetime.utcnow()

    def record_error(self, message: str) -> None:
        self.error = message
        self.updated_at = datetime.utcnow()

    class Config:
        json_encoders = {datetime: lambda v: v.isoformat(), uuid.UUID: str}
