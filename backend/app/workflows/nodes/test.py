"""LangGraph node for testing the changes.

In a real system this would invoke the project's test suite (e.g. ``pytest``)
and record the results.  Here we simulate a successful run; an optional env
variable ``FAKE_TEST_FAILURE`` can be set to ``1`` to raise an exception and
exercise the retry logic.
"""

import os
from typing import Any, Dict

from app.core.workflow import WorkflowState, NodeStatus


async def test(state: WorkflowState) -> WorkflowState:
    state.set_node_status("test", NodeStatus.RUNNING)
    # Simulated test execution
    if os.getenv("FAKE_TEST_FAILURE") == "1":
        # Simulate a failure that should trigger a retry
        raise RuntimeError("Simulated test failure")
    test_result: Dict[str, Any] = {
        "passed": True,
        "details": "All tests passed (placeholder).",
    }
    state.data["test"] = test_result
    state.set_node_status("test", NodeStatus.SUCCESS)
    return state
