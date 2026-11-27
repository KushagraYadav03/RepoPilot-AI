"""LangGraph node for human approval.

The node checks the ``approved`` flag in the shared ``WorkflowState``.  If the
flag is ``None`` the node sets its status to ``awaiting_approval`` and returns
the state unchanged – the graph will pause here.  An external API endpoint can
update ``state.approved`` to ``True`` or ``False``.  When the flag is set the
node either proceeds (approval) or records an error (rejection).
"""

from app.core.workflow import WorkflowState, NodeStatus


async def approval(state: WorkflowState) -> WorkflowState:
    # Mark that we are waiting for a human decision if not already decided.
    if state.approved is None:
        state.set_node_status("approval", NodeStatus.AWAITING_APPROVAL)
        # Returning the state will cause the graph to halt at this point.
        return state

    # Decision has been made.
    if state.approved:
        state.set_node_status("approval", NodeStatus.SUCCESS)
    else:
        state.set_node_status("approval", NodeStatus.FAILURE)
        state.record_error("Workflow rejected by human approval.")
    return state
