"""Generate tests for changed source files in the workflow."""

from pathlib import Path

from app.core.workflow import WorkflowState, NodeStatus
from app.services.git_service import fetch_github_file_content
from app.services.test_generation_service import TestGenerationService
from app.schemas.test_generation import (
    GenerateTestsRequest,
    TestFramework,
    TestLanguage,
)

async def test(state: WorkflowState) -> WorkflowState:
    state.set_node_status("test", NodeStatus.RUNNING)
    diff = state.data.get("diff") or {}
    owner = state.data.get("owner")
    repo = state.data.get("repo")
    ref = diff.get("head_sha") or diff.get("identifier")
    for file_data in diff.get("files", []):
        if not isinstance(file_data, dict):
            continue
        filename = file_data.get("filename", "")
        if filename.endswith(".py"):
            language = TestLanguage.PYTHON
            framework = TestFramework.PYTEST
        elif filename.endswith(".java"):
            language = TestLanguage.JAVA
            framework = TestFramework.JUNIT
        else:
            continue
        try:
            source = await fetch_github_file_content(
                owner=owner,
                repo=repo,
                file_path=filename,
                ref=ref,
            )
        except Exception:
            continue
        if not isinstance(source, str) or not source.strip():
            continue
        generated = await TestGenerationService().generate_tests(
            GenerateTestsRequest(
                source_code=source,
                language=language,
                framework=framework,
                filename=Path(filename).name,
            )
        )
        test_result = {
            "passed": generated.validation_passed,
            "details": generated.validation_message,
            "generated_code": generated.generated_code,
            "file_path": filename,
        }
        state.data["test"] = test_result
        state.set_node_status("test", NodeStatus.SUCCESS)
        return state

    test_result = {
        "passed": True,
        "details": "No supported Python or Java source file changed.",
    }
    state.data["test"] = test_result
    state.set_node_status("test", NodeStatus.SUCCESS)
    return state
