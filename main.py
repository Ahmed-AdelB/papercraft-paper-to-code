"""
PAPERCRAFT - Research Paper to Production Code
Turn "Attention Is All You Need" into working code in 2 minutes.
"""
from fastapi import FastAPI, HTTPException, BackgroundTasks, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
import uuid
import asyncio

app = FastAPI(
    title="PAPERCRAFT - Paper to Production Code",
    description="Upload a research paper. Get working code, tests, and documentation.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Storage
papers = {}

class AgentStatus(BaseModel):
    agent_name: str
    status: str
    output: Optional[str] = None

class Algorithm(BaseModel):
    name: str
    description: str
    inputs: List[dict]
    outputs: List[dict]
    steps: List[str]
    complexity: str

class GeneratedCode(BaseModel):
    language: str
    filename: str
    code: str
    explanation: str

class GeneratedTest(BaseModel):
    filename: str
    code: str
    test_count: int

class PaperResult(BaseModel):
    paper_id: str
    filename: str
    status: str  # pending, analyzing, generating, testing, completed
    created_at: datetime
    completed_at: Optional[datetime] = None

    # Pipeline status
    paper_analyzer: AgentStatus
    code_generator: AgentStatus
    test_generator: AgentStatus
    doc_writer: AgentStatus

    # Results
    title: Optional[str] = None
    abstract: Optional[str] = None
    algorithms: List[Algorithm] = []
    generated_code: List[GeneratedCode] = []
    generated_tests: List[GeneratedTest] = []
    readme: Optional[str] = None

def create_agent_status(name: str) -> AgentStatus:
    return AgentStatus(agent_name=name, status="pending")

@app.get("/")
async def root():
    return {
        "name": "PAPERCRAFT",
        "description": "Research Paper to Production Code",
        "version": "1.0.0",
        "pipeline": [
            "1. Gemini (1M context) - Analyze entire paper, extract algorithms",
            "2. Codex - Generate production code from algorithm specs",
            "3. Claude - Generate comprehensive tests",
            "4. Claude - Write documentation and README"
        ],
        "output": {
            "implementation/": "Generated source code",
            "tests/": "Unit tests",
            "README.md": "Documentation",
            "requirements.txt": "Dependencies"
        }
    }

@app.post("/api/papers", response_model=PaperResult)
async def upload_paper(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    """Upload a research paper for code generation."""
    paper_id = str(uuid.uuid4())

    result = PaperResult(
        paper_id=paper_id,
        filename=file.filename,
        status="pending",
        created_at=datetime.utcnow(),
        paper_analyzer=create_agent_status("Paper Analyzer (Gemini)"),
        code_generator=create_agent_status("Code Generator (Codex)"),
        test_generator=create_agent_status("Test Generator (Claude)"),
        doc_writer=create_agent_status("Doc Writer (Claude)")
    )

    papers[paper_id] = result

    # In real implementation, save and process the file
    background_tasks.add_task(process_paper, paper_id, file.filename)

    return result

async def process_paper(paper_id: str, filename: str):
    """Process the paper through the AI pipeline."""
    result = papers[paper_id]
    result.status = "analyzing"

    # Stage 1: Paper Analyzer (Gemini - 1M context)
    result.paper_analyzer.status = "running"
    await asyncio.sleep(1)

    # Demo: Simulating "Attention Is All You Need" analysis
    result.title = "Attention Is All You Need"
    result.abstract = "The dominant sequence transduction models are based on complex recurrent or convolutional neural networks..."

    algorithm = Algorithm(
        name="Multi-Head Attention",
        description="Allows the model to jointly attend to information from different representation subspaces",
        inputs=[
            {"name": "Q", "type": "Tensor", "shape": "(batch, seq_len, d_model)"},
            {"name": "K", "type": "Tensor", "shape": "(batch, seq_len, d_model)"},
            {"name": "V", "type": "Tensor", "shape": "(batch, seq_len, d_model)"}
        ],
        outputs=[
            {"name": "attention_output", "type": "Tensor", "shape": "(batch, seq_len, d_model)"}
        ],
        steps=[
            "1. Linear projection of Q, K, V for each head",
            "2. Compute scaled dot-product attention: softmax(QK^T / sqrt(d_k)) * V",
            "3. Concatenate heads",
            "4. Final linear projection"
        ],
        complexity="O(n^2 * d) where n is sequence length and d is dimension"
    )
    result.algorithms.append(algorithm)

    result.paper_analyzer.status = "completed"
    result.paper_analyzer.output = f"Extracted {len(result.algorithms)} algorithm(s)"

    # Stage 2: Code Generator (Codex)
    result.status = "generating"
    result.code_generator.status = "running"
    await asyncio.sleep(1)

    code = GeneratedCode(
        language="python",
        filename="attention.py",
        code='''"""
Multi-Head Attention Implementation
Based on "Attention Is All You Need" (Vaswani et al., 2017)
"""
import torch
import torch.nn as nn
import torch.nn.functional as F
import math

class MultiHeadAttention(nn.Module):
    """Multi-Head Attention mechanism."""

    def __init__(self, d_model: int, num_heads: int, dropout: float = 0.1):
        super().__init__()
        assert d_model % num_heads == 0, "d_model must be divisible by num_heads"

        self.d_model = d_model
        self.num_heads = num_heads
        self.d_k = d_model // num_heads

        self.W_q = nn.Linear(d_model, d_model)
        self.W_k = nn.Linear(d_model, d_model)
        self.W_v = nn.Linear(d_model, d_model)
        self.W_o = nn.Linear(d_model, d_model)

        self.dropout = nn.Dropout(dropout)

    def scaled_dot_product_attention(self, Q, K, V, mask=None):
        """Compute scaled dot-product attention."""
        scores = torch.matmul(Q, K.transpose(-2, -1)) / math.sqrt(self.d_k)

        if mask is not None:
            scores = scores.masked_fill(mask == 0, float('-inf'))

        attention_weights = F.softmax(scores, dim=-1)
        attention_weights = self.dropout(attention_weights)

        return torch.matmul(attention_weights, V), attention_weights

    def forward(self, query, key, value, mask=None):
        """Forward pass of multi-head attention."""
        batch_size = query.size(0)

        # Linear projections
        Q = self.W_q(query).view(batch_size, -1, self.num_heads, self.d_k).transpose(1, 2)
        K = self.W_k(key).view(batch_size, -1, self.num_heads, self.d_k).transpose(1, 2)
        V = self.W_v(value).view(batch_size, -1, self.num_heads, self.d_k).transpose(1, 2)

        # Attention
        attention_output, attention_weights = self.scaled_dot_product_attention(Q, K, V, mask)

        # Concatenate heads
        attention_output = attention_output.transpose(1, 2).contiguous().view(batch_size, -1, self.d_model)

        # Final projection
        return self.W_o(attention_output)
''',
        explanation="PyTorch implementation of Multi-Head Attention from the Transformer paper"
    )
    result.generated_code.append(code)

    result.code_generator.status = "completed"
    result.code_generator.output = f"Generated {len(result.generated_code)} code file(s)"

    # Stage 3: Test Generator (Claude)
    result.status = "testing"
    result.test_generator.status = "running"
    await asyncio.sleep(0.5)

    test = GeneratedTest(
        filename="test_attention.py",
        code='''"""Tests for Multi-Head Attention."""
import torch
import pytest
from attention import MultiHeadAttention

class TestMultiHeadAttention:
    def setup_method(self):
        self.d_model = 512
        self.num_heads = 8
        self.batch_size = 2
        self.seq_len = 10
        self.mha = MultiHeadAttention(self.d_model, self.num_heads)

    def test_output_shape(self):
        """Test that output shape matches input shape."""
        x = torch.randn(self.batch_size, self.seq_len, self.d_model)
        output = self.mha(x, x, x)
        assert output.shape == x.shape

    def test_self_attention(self):
        """Test self-attention (Q=K=V)."""
        x = torch.randn(self.batch_size, self.seq_len, self.d_model)
        output = self.mha(x, x, x)
        assert not torch.isnan(output).any()

    def test_with_mask(self):
        """Test attention with mask."""
        x = torch.randn(self.batch_size, self.seq_len, self.d_model)
        mask = torch.ones(self.batch_size, 1, 1, self.seq_len)
        output = self.mha(x, x, x, mask)
        assert output.shape == x.shape

    def test_different_qkv(self):
        """Test with different Q, K, V."""
        q = torch.randn(self.batch_size, self.seq_len, self.d_model)
        k = torch.randn(self.batch_size, self.seq_len, self.d_model)
        v = torch.randn(self.batch_size, self.seq_len, self.d_model)
        output = self.mha(q, k, v)
        assert output.shape == q.shape
''',
        test_count=4
    )
    result.generated_tests.append(test)

    result.test_generator.status = "completed"
    result.test_generator.output = f"Generated {test.test_count} tests"

    # Stage 4: Doc Writer (Claude)
    result.doc_writer.status = "running"
    await asyncio.sleep(0.5)

    result.readme = '''# Multi-Head Attention Implementation

Implementation of the Multi-Head Attention mechanism from "Attention Is All You Need" (Vaswani et al., 2017).

## Installation

```bash
pip install -r requirements.txt
```

## Usage

```python
from attention import MultiHeadAttention

# Create attention layer
mha = MultiHeadAttention(d_model=512, num_heads=8)

# Self-attention
output = mha(x, x, x)
```

## Architecture

The implementation follows the paper exactly:
1. Linear projections for Q, K, V
2. Scaled dot-product attention
3. Multi-head concatenation
4. Final linear projection

## Tests

```bash
pytest test_attention.py -v
```

## Generated by PAPERCRAFT
'''

    result.doc_writer.status = "completed"
    result.doc_writer.output = "README generated"

    result.status = "completed"
    result.completed_at = datetime.utcnow()

@app.get("/api/papers/{paper_id}", response_model=PaperResult)
async def get_paper(paper_id: str):
    """Get paper processing status and results."""
    if paper_id not in papers:
        raise HTTPException(status_code=404, detail="Paper not found")
    return papers[paper_id]

@app.get("/api/papers/{paper_id}/code")
async def get_code(paper_id: str):
    """Get the generated code."""
    if paper_id not in papers:
        raise HTTPException(status_code=404, detail="Paper not found")

    result = papers[paper_id]
    return {
        "paper_id": paper_id,
        "title": result.title,
        "algorithms": [a.dict() for a in result.algorithms],
        "code_files": [c.dict() for c in result.generated_code],
        "test_files": [t.dict() for t in result.generated_tests],
        "readme": result.readme
    }

# Demo endpoint for quick test
@app.post("/api/demo")
async def run_demo(background_tasks: BackgroundTasks):
    """Run demo with 'Attention Is All You Need' paper."""
    paper_id = str(uuid.uuid4())

    result = PaperResult(
        paper_id=paper_id,
        filename="attention_is_all_you_need.pdf",
        status="pending",
        created_at=datetime.utcnow(),
        paper_analyzer=create_agent_status("Paper Analyzer (Gemini)"),
        code_generator=create_agent_status("Code Generator (Codex)"),
        test_generator=create_agent_status("Test Generator (Claude)"),
        doc_writer=create_agent_status("Doc Writer (Claude)")
    )

    papers[paper_id] = result
    background_tasks.add_task(process_paper, paper_id, "attention_is_all_you_need.pdf")

    return result

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8004)
