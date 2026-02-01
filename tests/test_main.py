"""
Unit tests for PAPERCRAFT - Research Paper to Production Code.
"""
import asyncio
import io
from datetime import datetime
from unittest.mock import patch, MagicMock

import pytest
from httpx import AsyncClient

# Import from main module
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))

from main import (
    app, papers, PaperResult, AgentStatus, Algorithm, GeneratedCode,
    GeneratedTest, create_agent_status
)


class TestRootEndpoint:
    """Tests for GET / endpoint."""

    @pytest.mark.anyio
    async def test_root_returns_correct_info(self, client: AsyncClient):
        """Test GET / returns correct application info."""
        response = await client.get("/")

        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "PAPERCRAFT"
        assert data["description"] == "Research Paper to Production Code"
        assert data["version"] == "1.0.0"

    @pytest.mark.anyio
    async def test_root_contains_pipeline(self, client: AsyncClient):
        """Test GET / returns pipeline documentation."""
        response = await client.get("/")

        data = response.json()
        assert "pipeline" in data
        pipeline = data["pipeline"]
        assert len(pipeline) == 4
        assert "Gemini" in pipeline[0]  # Paper analyzer
        assert "Codex" in pipeline[1]   # Code generator
        assert "Claude" in pipeline[2]  # Test generator
        assert "Claude" in pipeline[3]  # Doc writer

    @pytest.mark.anyio
    async def test_root_contains_output(self, client: AsyncClient):
        """Test GET / returns expected output structure."""
        response = await client.get("/")

        data = response.json()
        assert "output" in data
        output = data["output"]
        assert "implementation/" in output
        assert "tests/" in output
        assert "README.md" in output


class TestDemoEndpoint:
    """Tests for POST /api/demo endpoint."""

    @pytest.mark.anyio
    async def test_demo_creates_paper_result(self, client: AsyncClient):
        """Test POST /api/demo creates a new paper result."""
        response = await client.post("/api/demo")

        assert response.status_code == 200
        data = response.json()
        assert "paper_id" in data
        assert data["filename"] == "attention_is_all_you_need.pdf"
        assert data["status"] == "pending"

    @pytest.mark.anyio
    async def test_demo_stores_in_memory(self, client: AsyncClient):
        """Test POST /api/demo stores paper in memory."""
        response = await client.post("/api/demo")
        paper_id = response.json()["paper_id"]

        assert paper_id in papers

    @pytest.mark.anyio
    async def test_demo_initializes_agents(self, client: AsyncClient):
        """Test POST /api/demo initializes all agents."""
        response = await client.post("/api/demo")

        data = response.json()
        assert data["paper_analyzer"]["status"] == "pending"
        assert data["code_generator"]["status"] == "pending"
        assert data["test_generator"]["status"] == "pending"
        assert data["doc_writer"]["status"] == "pending"

    @pytest.mark.anyio
    async def test_demo_agent_names(self, client: AsyncClient):
        """Test agents have correct names."""
        response = await client.post("/api/demo")

        data = response.json()
        assert "Gemini" in data["paper_analyzer"]["agent_name"]
        assert "Codex" in data["code_generator"]["agent_name"]
        assert "Claude" in data["test_generator"]["agent_name"]
        assert "Claude" in data["doc_writer"]["agent_name"]


class TestGetPaperEndpoint:
    """Tests for GET /api/papers/{paper_id} endpoint."""

    @pytest.mark.anyio
    async def test_get_paper_returns_status(self, client: AsyncClient):
        """Test GET /api/papers/{id} returns paper status."""
        # Create a paper first via demo
        create_response = await client.post("/api/demo")
        paper_id = create_response.json()["paper_id"]

        # Get the paper
        response = await client.get(f"/api/papers/{paper_id}")

        assert response.status_code == 200
        data = response.json()
        assert data["paper_id"] == paper_id

    @pytest.mark.anyio
    async def test_get_paper_not_found(self, client: AsyncClient):
        """Test GET /api/papers/{id} returns 404 for non-existent paper."""
        response = await client.get("/api/papers/non-existent-id")

        assert response.status_code == 404
        assert "Paper not found" in response.json()["detail"]

    @pytest.mark.anyio
    async def test_get_paper_after_processing(self, client: AsyncClient):
        """Test GET /api/papers/{id} returns processed paper."""
        create_response = await client.post("/api/demo")
        paper_id = create_response.json()["paper_id"]

        # Wait for processing to complete
        await asyncio.sleep(5)

        response = await client.get(f"/api/papers/{paper_id}")

        data = response.json()
        assert data["status"] in ["analyzing", "generating", "testing", "completed"]

    @pytest.mark.anyio
    async def test_get_paper_completed_has_results(self, client: AsyncClient):
        """Test completed paper has all expected results."""
        create_response = await client.post("/api/demo")
        paper_id = create_response.json()["paper_id"]

        # Wait for full processing
        await asyncio.sleep(5)

        response = await client.get(f"/api/papers/{paper_id}")

        data = response.json()
        if data["status"] == "completed":
            assert data["title"] is not None
            assert len(data["algorithms"]) > 0
            assert len(data["generated_code"]) > 0
            assert len(data["generated_tests"]) > 0
            assert data["readme"] is not None


class TestGetCodeEndpoint:
    """Tests for GET /api/papers/{paper_id}/code endpoint."""

    @pytest.mark.anyio
    async def test_get_code_not_found(self, client: AsyncClient):
        """Test GET /api/papers/{id}/code returns 404 for non-existent paper."""
        response = await client.get("/api/papers/non-existent-id/code")

        assert response.status_code == 404
        assert "Paper not found" in response.json()["detail"]

    @pytest.mark.anyio
    async def test_get_code_returns_generated_code(self, client: AsyncClient):
        """Test GET /api/papers/{id}/code returns generated code."""
        create_response = await client.post("/api/demo")
        paper_id = create_response.json()["paper_id"]

        # Wait for processing
        await asyncio.sleep(5)

        response = await client.get(f"/api/papers/{paper_id}/code")

        assert response.status_code == 200
        data = response.json()
        assert "paper_id" in data
        assert "title" in data
        assert "algorithms" in data
        assert "code_files" in data
        assert "test_files" in data
        assert "readme" in data

    @pytest.mark.anyio
    async def test_get_code_structure(self, client: AsyncClient):
        """Test code response has correct structure."""
        create_response = await client.post("/api/demo")
        paper_id = create_response.json()["paper_id"]

        await asyncio.sleep(5)

        response = await client.get(f"/api/papers/{paper_id}/code")

        data = response.json()
        if data["code_files"]:
            code_file = data["code_files"][0]
            assert "language" in code_file
            assert "filename" in code_file
            assert "code" in code_file
            assert "explanation" in code_file

    @pytest.mark.anyio
    async def test_get_code_test_structure(self, client: AsyncClient):
        """Test test files in code response have correct structure."""
        create_response = await client.post("/api/demo")
        paper_id = create_response.json()["paper_id"]

        await asyncio.sleep(5)

        response = await client.get(f"/api/papers/{paper_id}/code")

        data = response.json()
        if data["test_files"]:
            test_file = data["test_files"][0]
            assert "filename" in test_file
            assert "code" in test_file
            assert "test_count" in test_file

    @pytest.mark.anyio
    async def test_get_code_algorithm_structure(self, client: AsyncClient):
        """Test algorithms in code response have correct structure."""
        create_response = await client.post("/api/demo")
        paper_id = create_response.json()["paper_id"]

        await asyncio.sleep(5)

        response = await client.get(f"/api/papers/{paper_id}/code")

        data = response.json()
        if data["algorithms"]:
            algorithm = data["algorithms"][0]
            assert "name" in algorithm
            assert "description" in algorithm
            assert "inputs" in algorithm
            assert "outputs" in algorithm
            assert "steps" in algorithm
            assert "complexity" in algorithm


class TestUploadPaperEndpoint:
    """Tests for POST /api/papers endpoint (file upload)."""

    @pytest.mark.anyio
    async def test_upload_paper_creates_result(self, client: AsyncClient):
        """Test POST /api/papers with file upload creates paper result."""
        # Create a mock PDF file
        file_content = b"%PDF-1.4 test content"
        files = {"file": ("test_paper.pdf", io.BytesIO(file_content), "application/pdf")}

        response = await client.post("/api/papers", files=files)

        assert response.status_code == 200
        data = response.json()
        assert "paper_id" in data
        assert data["filename"] == "test_paper.pdf"
        assert data["status"] == "pending"

    @pytest.mark.anyio
    async def test_upload_paper_stores_in_memory(self, client: AsyncClient):
        """Test uploaded paper is stored in memory."""
        file_content = b"%PDF-1.4 test content"
        files = {"file": ("test_paper.pdf", io.BytesIO(file_content), "application/pdf")}

        response = await client.post("/api/papers", files=files)
        paper_id = response.json()["paper_id"]

        assert paper_id in papers


class TestAgentStatusModel:
    """Tests for AgentStatus model."""

    def test_create_agent_status(self):
        """Test create_agent_status helper function."""
        status = create_agent_status("Test Agent")

        assert status.agent_name == "Test Agent"
        assert status.status == "pending"
        assert status.output is None

    def test_agent_status_with_output(self):
        """Test AgentStatus with output."""
        status = AgentStatus(
            agent_name="Test Agent",
            status="completed",
            output="Extracted 3 algorithms"
        )

        assert status.status == "completed"
        assert status.output == "Extracted 3 algorithms"


class TestAlgorithmModel:
    """Tests for Algorithm model."""

    def test_algorithm_creation(self):
        """Test Algorithm model can be created."""
        algorithm = Algorithm(
            name="Multi-Head Attention",
            description="Attention mechanism from Transformers",
            inputs=[
                {"name": "Q", "type": "Tensor", "shape": "(batch, seq, dim)"}
            ],
            outputs=[
                {"name": "output", "type": "Tensor", "shape": "(batch, seq, dim)"}
            ],
            steps=[
                "1. Linear projection",
                "2. Scaled dot-product attention",
                "3. Concatenate heads"
            ],
            complexity="O(n^2 * d)"
        )

        assert algorithm.name == "Multi-Head Attention"
        assert len(algorithm.inputs) == 1
        assert len(algorithm.outputs) == 1
        assert len(algorithm.steps) == 3


class TestGeneratedCodeModel:
    """Tests for GeneratedCode model."""

    def test_generated_code_creation(self):
        """Test GeneratedCode model can be created."""
        code = GeneratedCode(
            language="python",
            filename="attention.py",
            code="class Attention:\n    pass",
            explanation="PyTorch implementation of attention"
        )

        assert code.language == "python"
        assert code.filename == "attention.py"
        assert "class Attention" in code.code


class TestGeneratedTestModel:
    """Tests for GeneratedTest model."""

    def test_generated_test_creation(self):
        """Test GeneratedTest model can be created."""
        test = GeneratedTest(
            filename="test_attention.py",
            code="def test_output_shape():\n    pass",
            test_count=5
        )

        assert test.filename == "test_attention.py"
        assert test.test_count == 5


class TestPaperResultModel:
    """Tests for PaperResult model."""

    def test_paper_result_creation(self):
        """Test PaperResult model can be created."""
        result = PaperResult(
            paper_id="test-123",
            filename="paper.pdf",
            status="pending",
            created_at=datetime.utcnow(),
            paper_analyzer=create_agent_status("Paper Analyzer"),
            code_generator=create_agent_status("Code Generator"),
            test_generator=create_agent_status("Test Generator"),
            doc_writer=create_agent_status("Doc Writer")
        )

        assert result.paper_id == "test-123"
        assert result.status == "pending"
        assert result.algorithms == []
        assert result.generated_code == []
        assert result.generated_tests == []
        assert result.readme is None

    def test_paper_result_with_results(self):
        """Test PaperResult with completed results."""
        algorithm = Algorithm(
            name="Test",
            description="Test algo",
            inputs=[],
            outputs=[],
            steps=["Step 1"],
            complexity="O(n)"
        )

        result = PaperResult(
            paper_id="test-123",
            filename="paper.pdf",
            status="completed",
            created_at=datetime.utcnow(),
            completed_at=datetime.utcnow(),
            paper_analyzer=AgentStatus(agent_name="PA", status="completed"),
            code_generator=AgentStatus(agent_name="CG", status="completed"),
            test_generator=AgentStatus(agent_name="TG", status="completed"),
            doc_writer=AgentStatus(agent_name="DW", status="completed"),
            title="Test Paper",
            abstract="Abstract here",
            algorithms=[algorithm],
            readme="# README"
        )

        assert result.status == "completed"
        assert result.title == "Test Paper"
        assert len(result.algorithms) == 1
        assert result.readme == "# README"
