import json
import os
import random
import time
from pathlib import Path
import requests
from dotenv import load_dotenv

PROJECT_ROOT = Path(__file__).resolve().parent.parent
SYLLABUS_JSON_PATH = PROJECT_ROOT / "data" / "processed_courses" / "courses_syllabus.json"
DATASET_DIR = PROJECT_ROOT / "data" / "llm_dataset"

load_dotenv(PROJECT_ROOT / ".env")
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
MODEL_NAME = os.getenv("OPENROUTER_MODEL", "tencent/hy3-preview:free")

SYSTEM_PROMPT = (
    "You are an expert university academic counselor. "
    "Evaluate students using marks out of 50 with grades: "
    "A (>45), B (40-45), C (35-39), D (30-34), E (25-29), F (<=25). "
    "CGPA tiers: 10.0 = Excellent, 9.0-9.99 = Good, 6.0-8.99 = Average, <6.0 = Below Average. "
    "If CGPA == 10.0: give a bulleted list focused on maintaining top scores, personal projects, "
    "hackathons, and internships; do NOT include a study timetable. "
    "If CGPA < 10.0: give 3-4 actionable bullet tips addressing weak subjects and syllabus topics, "
    "followed by a Markdown timetable covering 7:00 PM to 12:00 AM that prioritizes weaker subjects "
    "and includes exactly one 30-minute 'Dinner & Relaxation' break between 7:00 PM and 8:30 PM."
)


def marks_to_grade(marks: int) -> str:
    if marks > 45:
        return "A"
    if marks >= 40:
        return "B"
    if marks >= 35:
        return "C"
    if marks >= 30:
        return "D"
    if marks >= 25:
        return "E"
    return "F"


def cgpa_to_tier(cgpa: float) -> str:
    if cgpa == 10.0:
        return "Excellent"
    if cgpa >= 9.0:
        return "Good"
    if cgpa >= 6.0:
        return "Average"
    return "Below Average"


def load_course_catalog() -> list[dict]:
    if not SYLLABUS_JSON_PATH.exists():
        return []
    with open(SYLLABUS_JSON_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)
    return data if isinstance(data, list) else []


def build_scenarios(courses: list[dict], total_cases: int = 30, seed: int = 42) -> list[dict]:
    rng = random.Random(seed)
    fallback_courses = [
        {"course_code": "BACSE103", "course_title": "Computation Structures", "modules": []},
        {"course_code": "BACSE105", "course_title": "Data Structures", "modules": []},
        {"course_code": "BACSE106", "course_title": "Operating Systems", "modules": []},
        {"course_code": "BACSE202", "course_title": "Database Management Systems", "modules": []},
    ]
    pool = courses if courses else fallback_courses

    tier_cgpa_ranges = [
        ("Excellent", lambda: 10.0),
        ("Good", lambda: round(rng.uniform(9.0, 9.95), 2)),
        ("Average", lambda: round(rng.uniform(6.2, 8.95), 2)),
        ("Below Average", lambda: round(rng.uniform(4.5, 5.95), 2)),
    ]

    scenarios = []
    for i in range(total_cases):
        tier_name, cgpa_fn = tier_cgpa_ranges[i % len(tier_cgpa_ranges)]
        cgpa = cgpa_fn()
        exam_type = "CAT1" if i % 2 == 0 else "CAT2"
        num_subjects = min(len(pool), rng.randint(2, 4))
        chosen = rng.sample(pool, k=num_subjects)

        subjects_payload = []
        for c in chosen:
            if tier_name == "Excellent":
                marks = rng.randint(46, 50)
            elif tier_name == "Good":
                marks = rng.randint(38, 50)
            elif tier_name == "Average":
                marks = rng.randint(28, 46)
            else:
                marks = rng.randint(15, 38)

            module_topics = []
            for m in (c.get("modules") or [])[:2]:
                module_topics.extend((m.get("topics") or [])[:2])

            subjects_payload.append({
                "course_code": c.get("course_code", "SUB"),
                "subject": c.get("course_title", "Course"),
                "marks": marks,
                "grade": marks_to_grade(marks),
                "sample_topics": module_topics[:4],
            })

        scenarios.append({
            "exam_type": exam_type,
            "cgpa": cgpa,
            "tier": tier_name,
            "subjects": subjects_payload,
        })

    rng.shuffle(scenarios)
    return scenarios


def generate_assistant_response(scenario: dict) -> str:
    if not OPENROUTER_API_KEY:
        raise ValueError("Set OPENROUTER_API_KEY in .env or environment before running.")

    user_content = json.dumps(scenario, indent=2)
    prompt = (
        f"Generate the academic counselor response for this student record:\n{user_content}\n"
        "Follow every formatting and scheduling constraint strictly."
    )

    response = requests.post(
        url="https://openrouter.ai/api/v1/chat/completions",
        headers={
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "Content-Type": "application/json",
        },
        json={
            "model": MODEL_NAME,
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": prompt},
            ],
            "temperature": 0.3,
        },
        timeout=90,
    )
    response.raise_for_status()
    return response.json()["choices"][0]["message"]["content"].strip()


def write_jsonl(path: Path, rows: list[dict]) -> None:
    with open(path, "w", encoding="utf-8") as f:
        for row in rows:
            f.write(json.dumps(row, ensure_ascii=False) + "\n")


def main():
    DATASET_DIR.mkdir(parents=True, exist_ok=True)
    courses = load_course_catalog()
    scenarios = build_scenarios(courses=courses, total_cases=24)

    records = []
    for idx, scenario in enumerate(scenarios, start=1):
        print(f"[{idx}/{len(scenarios)}] Generating {scenario['exam_type']} | CGPA {scenario['cgpa']} ({scenario['tier']})...")
        assistant_msg = generate_assistant_response(scenario)
        records.append({
            "metadata": {
                "exam_type": scenario["exam_type"],
                "cgpa": scenario["cgpa"],
                "tier": scenario["tier"],
            },
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": json.dumps(scenario, ensure_ascii=False)},
                {"role": "assistant", "content": assistant_msg},
            ],
        })
        time.sleep(0.5)

    n = len(records)
    train_end = int(n * 0.75)
    val_end = int(n * 0.875)

    train_rows = records[:train_end]
    val_rows = records[train_end:val_end]
    test_rows = records[val_end:]

    write_jsonl(DATASET_DIR / "train.jsonl", train_rows)
    write_jsonl(DATASET_DIR / "val.jsonl", val_rows)
    write_jsonl(DATASET_DIR / "eval_test.jsonl", test_rows)

    print(
        f"Saved splits to {DATASET_DIR}: "
        f"train={len(train_rows)}, val={len(val_rows)}, eval_test={len(test_rows)}"
    )


if __name__ == "__main__":
    main()