# PAPERCRAFT

[![Python 3.11+](https://img.shields.io/badge/python-3.11+-blue.svg)](https://www.python.org/downloads/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109+-green.svg)](https://fastapi.tiangolo.com/)
[![PyTorch](https://img.shields.io/badge/PyTorch-2.2+-red.svg)](https://pytorch.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> **Research Paper to Production Code** - Turn "Attention Is All You Need" into working code in 2 minutes.

Upload a research paper. Get working code, tests, and documentation.

## Architecture

```
+------------------+
|                  |
|   Research       |
|   Paper (PDF)    |
|                  |
+--------+---------+
         |
         v
+--------+---------+
|                  |
|  PAPERCRAFT API  |
|  (Orchestrator)  |
|                  |
+--------+---------+
         |
         +--------------------+--------------------+--------------------+
         |                    |                    |                    |
         v                    v                    v                    v
+--------+--------+  +--------+--------+  +--------+--------+  +--------+--------+
|                 |  |                 |  |                 |  |                 |
| Paper Analyzer  |  | Code Generator  |  | Test Generator  |  | Doc Writer      |
| (Gemini 1M)     |  | (Codex)         |  | (Claude)        |  | (Claude)        |
|                 |  |                 |  |                 |  |                 |
+-----------------+  +-----------------+  +-----------------+  +-----------------+
         |                    |                    |                    |
         v                    v                    v                    v
+--------+--------+  +--------+--------+  +--------+--------+  +--------+--------+
| Algorithm       |  | implementation/ |  | tests/          |  | README.md       |
| Extraction      |  | *.py            |  | test_*.py       |  | requirements.txt|
+-----------------+  +-----------------+  +-----------------+  +-----------------+
```

## Quick Start

### Installation

```bash
# Clone and navigate to project
cd papercraft

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### Run the Server

```bash
uvicorn main:app --host 0.0.0.0 --port 8004 --reload
```

Server will be available at `http://localhost:8004`

### Using Docker

```bash
docker build -t papercraft .
docker run -p 8004:8004 papercraft
```

## API Endpoints

### Root

```
GET /
```

Returns API information and pipeline description.

### Upload Paper

```
POST /api/papers
Content-Type: multipart/form-data

file: <PDF file>
```

**Response:**

```json
{
    "paper_id": "uuid",
    "filename": "attention_is_all_you_need.pdf",
    "status": "pending",
    "paper_analyzer": {"agent_name": "Paper Analyzer (Gemini)", "status": "pending"},
    "code_generator": {"agent_name": "Code Generator (Codex)", "status": "pending"},
    "test_generator": {"agent_name": "Test Generator (Claude)", "status": "pending"},
    "doc_writer": {"agent_name": "Doc Writer (Claude)", "status": "pending"}
}
```

### Get Paper Status

```
GET /api/papers/{paper_id}
```

Returns processing status and results.

### Get Generated Code

```
GET /api/papers/{paper_id}/code
```

Returns all generated code, tests, and documentation.

**Response:**

```json
{
    "paper_id": "uuid",
    "title": "Attention Is All You Need",
    "algorithms": [...],
    "code_files": [
        {
            "language": "python",
            "filename": "attention.py",
            "code": "...",
            "explanation": "..."
        }
    ],
    "test_files": [...],
    "readme": "..."
}
```

### Run Demo

```
POST /api/demo
```

Quick demo using "Attention Is All You Need" paper.

## Processing Pipeline

| Stage | Agent | Model | Output |
|-------|-------|-------|--------|
| 1 | Paper Analyzer | Gemini (1M context) | Algorithm specifications |
| 2 | Code Generator | Codex | Production code |
| 3 | Test Generator | Claude | Unit tests |
| 4 | Doc Writer | Claude | README + docs |

## Output Structure

```
output/
  implementation/
    attention.py          # Generated code
  tests/
    test_attention.py     # Unit tests
  README.md               # Documentation
  requirements.txt        # Dependencies
```

## Supported Papers

PAPERCRAFT works best with papers that contain:

- Clear algorithm descriptions
- Pseudocode or mathematical formulations
- Input/output specifications
- Complexity analysis

**Tested examples:**
- Transformer architecture papers
- CNN architectures (ResNet, VGG)
- Optimization algorithms (Adam, RMSprop)
- Attention mechanisms

## Screenshots

<!-- TODO: Add screenshots -->
```
[Screenshot: Paper Upload]
[Screenshot: Algorithm Extraction]
[Screenshot: Generated Code]
[Screenshot: Test Results]
```

## Tech Stack

- **Framework:** FastAPI
- **Runtime:** Python 3.11+
- **Async:** Built on ASGI/Uvicorn
- **Validation:** Pydantic v2
- **PDF Processing:** pdfplumber
- **ML Framework:** PyTorch
- **AI SDKs:** anthropic, openai, google-generativeai

## Environment Variables

```bash
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_API_KEY=...
```

## License

MIT License

---

**Author:** Ahmed Adel Bakr Alderai

---

*Generated by PAPERCRAFT*
