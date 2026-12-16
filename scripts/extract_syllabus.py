import json
import os
from pathlib import Path
import pymupdf as fitz  # PyMuPDF
import requests
from dotenv import load_dotenv

PROJECT_ROOT = Path(__file__).resolve().parent.parent
RAW_PDF_DIR = PROJECT_ROOT/"data"/"raw_pdfs"
OUTPUT_JSON_PATH = PROJECT_ROOT/"data"/"processed_courses"/"courses_syllabus.json"
load_dotenv(PROJECT_ROOT/".env")
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")


def extract_pdf_text(pdf_path: Path) -> str:
    doc = fitz.open(pdf_path)
    pages = []
    for i, page in enumerate(doc, start=1):
        text = page.get_text("text").strip()
        pages.append(f"--- PAGE {i} ---\n{text}")
    doc.close()
    return "\n\n".join(pages)


def structure_syllabus_with_llm(raw_text: str, filename: str) -> dict:
    if not OPENROUTER_API_KEY:
        raise ValueError("Set OPENROUTER_API_KEY in your environment before running.")

    prompt = f"""
You are a syllabus parser. Extract structured course data from the syllabus text below.
Return ONLY valid JSON (no markdown fences, no extra commentary) with this exact structure:
{{
  "source_file": "{filename}",
  "course_code": "string",
  "course_title": "string",
  "syllabus_version": "string or null",
  "prerequisites": "string or null",
  "ltpc": {{
    "L": "number or null",
    "T": "number or null",
    "P": "number or null",
    "C": "number or null"
  }},
  "total_lecture_hours": "number or null",
  "total_lab_hours": "number or null",
  "modules": [
    {{
      "module_number": 1,
      "title": "string",
      "hours": "number or null",
      "topics": ["string"],
      "keywords": ["string"]
    }}
  ],
  "experiments": [
    {{
      "exp_number": 1,
      "title": "string",
      "topics": ["string"]
    }}
  ],
  "checklist_items": [
    {{
      "source_type": "module or experiment",
      "label": "short actionable study/practice topic"
    }}
  ]
}}

Syllabus text:
{raw_text}
"""

    response = requests.post(
        url="https://openrouter.ai/api/v1/chat/completions",
        headers={
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "Content-Type": "application/json",
        },
        json={
            "model": "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
            "messages": [{"role": "user", "content": prompt}],
            "temperature": 0.1,
        },
        timeout=60,
    )
    response.raise_for_status()
    content = response.json()["choices"][0]["message"]["content"].strip()

    # Strip accidental ```json fences if the model includes them
    if content.startswith("```"):
        content = content.split("\n", 1)[1]
        if content.endswith("```"):
            content = content.rsplit("```", 1)[0]

    return json.loads(content.strip())


def main():
    RAW_PDF_DIR.mkdir(parents=True, exist_ok=True)
    OUTPUT_JSON_PATH.parent.mkdir(parents=True, exist_ok=True)

    pdf_files = sorted(RAW_PDF_DIR.glob("*.pdf"))
    if not pdf_files:
        print(f"No PDFs found in {RAW_PDF_DIR}. Add your syllabus PDFs and re-run.")
        return

    all_courses = []
    for pdf_path in pdf_files:
        print(f"Processing {pdf_path.name}...")
        raw_text = extract_pdf_text(pdf_path)
        structured = structure_syllabus_with_llm(raw_text, pdf_path.name)
        all_courses.append(structured)

    with open(OUTPUT_JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(all_courses, f, indent=2, ensure_ascii=False)

    print(f"Saved {len(all_courses)} course(s) to {OUTPUT_JSON_PATH}")


if __name__ == "__main__":
    main()