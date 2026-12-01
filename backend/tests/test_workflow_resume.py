import asyncio

from app.core.workflow import NodeStatus, WorkflowState
from app.workflows import graph


def test_approval_resume_skips_completed_nodes(monkeypatch):
    called = []

    def completed_node(name):
        async def run(state):
            raise AssertionError(f"completed {name} node was run again")

        run.__name__ = name
        return run

    async def report(state):
        called.append("report")
        state.set_node_status("report", NodeStatus.SUCCESS)
        return state

    monkeypatch.setattr(graph, "retrieve", completed_node("retrieve"))
    monkeypatch.setattr(graph, "analyze", completed_node("analyze"))
    monkeypatch.setattr(graph, "review", completed_node("review"))
    monkeypatch.setattr(graph, "test", completed_node("test"))
    monkeypatch.setattr(graph, "report", report)

    state = WorkflowState(
        approved=True,
        node_statuses={
            "retrieve": NodeStatus.SUCCESS,
            "analyze": NodeStatus.SUCCESS,
            "review": NodeStatus.SUCCESS,
            "test": NodeStatus.SUCCESS,
            "approval": NodeStatus.AWAITING_APPROVAL,
        },
    )

    result = asyncio.run(graph.run_workflow(state))

    assert called == ["report"]
    assert result.node_statuses["approval"] == NodeStatus.SUCCESS
    assert result.node_statuses["report"] == NodeStatus.SUCCESS
