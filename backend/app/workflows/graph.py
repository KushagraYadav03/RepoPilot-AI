"""LangGraph workflow orchestration.

The ``run_workflow`` coroutine walks through the predefined node functions in
order, applying a simple retry policy (max 2 attempts) for nodes that raise
exceptions.  After each node execution the shared ``WorkflowState`` is saved to
the in‑memory store so that the API can fetch intermediate results.
"""

import asyncio
from typing import Callable, List

from app.core.workflow import WorkflowState, NodeStatus
from app.core.workflow_store import save_state, get_state

# Import node callables
from app.workflows.nodes.retrieve import retrieve
from app.workflows.nodes.analyze import analyze
from app.workflows.nodes.review import review
from app.workflows.nodes.test import test
from app.workflows.nodes.approval import approval
from app.workflows.nodes.report import report

# Ordered execution list – each entry is a callable that accepts and returns a
# ``WorkflowState``.  Nodes that may need retries (e.g., ``test``) are wrapped in
# ``_with_retries``.

async def _with_retries(node: Callable[[WorkflowState], asyncio.Future],
                        state: WorkflowState,
                        max_retries: int = 2) -> WorkflowState:
    attempts = 0
    while attempts <= max_retries:
        try:
            result = await node(state)
            if state.error and state.error.startswith(f"{node.__name__} failed"):
                state.error = None
            return result
        except Exception as exc:  # noqa: BLE001 – generic for demo
            attempts += 1
            state.record_error(f"{node.__name__} failed (attempt {attempts}): {exc}")
            if attempts > max_retries:
                state.set_node_status(node.__name__, NodeStatus.FAILURE)
                raise
            await asyncio.sleep(0)  # yield to event loop before retry
    return state


async def run_workflow(state: WorkflowState) -> WorkflowState:
    """Execute the full LangGraph workflow.

    The function updates the global ``workflow_store`` after each step so that the
    API can poll the current state.
    """
    async def test_with_retries(workflow_state: WorkflowState) -> WorkflowState:
        return await _with_retries(test, workflow_state)

    test_with_retries.__name__ = "test"

    # Define the execution pipeline.  Nodes that are safe to retry are wrapped.
    pipeline: List[Callable[[WorkflowState], asyncio.Future]] = [
        retrieve,
        analyze,
        review,
        test_with_retries,
        approval,
        report,
    ]

    for node in pipeline:
        # Preserve the node name for status tracking.
        node_name = getattr(node, "__name__", "lambda")
        # If the node is a wrapper (lambda) we still want the underlying name.
        if node_name == "<lambda>":
            # Extract the original function name from the wrapper closure.
            original = getattr(node, "__closure__", [None])[0]
            if original:
                node_name = original.cell_contents.__name__
        if state.node_statuses.get(node_name) == NodeStatus.SUCCESS:
            continue
        # Set status to queued before execution.
        state.set_node_status(node_name, NodeStatus.QUEUED)
        save_state(state)
        # Execute the node (await if coroutine).
        try:
            state = await node(state)
        except Exception as exc:
            state.record_error(f"{node_name} failed: {exc}")
            state.set_node_status(node_name, NodeStatus.FAILURE)
            save_state(state)
            break
        save_state(state)
        if state.node_statuses.get(node_name) == NodeStatus.AWAITING_APPROVAL:
            break
        # If a node marked failure, abort the workflow.
        if state.error:
            break
    return state
