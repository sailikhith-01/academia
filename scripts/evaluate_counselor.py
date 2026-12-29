import json
import re
from datetime import datetime
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
EVAL_PATH = PROJECT_ROOT / "data" / "llm_dataset" / "eval_test.jsonl"
SYLLABUS_PATH = PROJECT_ROOT / "data" / "processed_courses" / "courses_syllabus.json"

TIME_RANGE_RE = re.compile(
    r"(\d{1,2}:\d{2}\s*(?:AM|PM))\s*(?:-|–|to)\s*(\d{1,2}:\d{2}\s*(?:AM|PM))",
    re.IGNORECASE,
)


def parse_clock(label: str) -> int:
    dt = datetime.strptime(re.sub(r"\s+", " ", label.strip().upper()), "%I:%M %p")
    minutes = dt.hour * 60 + dt.minute
    # Treat 12:00 AM as end-of-evening (24:00 = 1440) when used as a closing bound
    return 1440 if minutes == 0 else minutes


def load_syllabus_keywords() -> set[str]:
    if not SYLLABUS_PATH.exists():
        return set()
    courses = json.loads(SYLLABUS_PATH.read_text(encoding="utf-8"))
    words = set()
    for c in courses:
        for m in c.get("modules") or []:
            for t in m.get("topics") or []:
                for tok in re.findall(r"[a-z]{4,}", t.lower()):
                    words.add(tok)
    return words


def score_response(user_payload: dict, response_text: str, syllabus_words: set[str]) -> dict:
    cgpa = float(user_payload.get("cgpa", -1))
    lower = response_text.lower()
    checks = {}

    if cgpa == 10.0:
        has_schedule_table = bool(
            re.search(r"\|.*(?:time|slot|7:00|12:00|dinner).*", lower)
        )
        checks["no_timetable_for_10"] = not has_schedule_table
        checks["mentions_career_pillars"] = all(
            k in lower for k in ("project", "hackathon", "internship")
        )
    else:
        ranges = []
        dinner_ok = False
        for start_s, end_s in TIME_RANGE_RE.findall(response_text):
            start_m, end_m = parse_clock(start_s), parse_clock(end_s)
            if end_m <= start_m:
                end_m += 1440
            ranges.append((start_m, end_m))

        window_start = parse_clock("7:00 PM")
        window_end = parse_clock("12:00 AM")
        checks["within_evening_window"] = bool(ranges) and all(
            s >= window_start and e <= window_end for s, e in ranges
        )

        # Check for a 30-min break line containing dinner/relaxation between 7:00 PM and 8:30 PM
        break_start_max = parse_clock("8:30 PM")
        for line in response_text.splitlines():
            ll = line.lower()
            if "dinner" in ll and "relaxation" in ll:
                m = TIME_RANGE_RE.search(line)
                if m:
                    s, e = parse_clock(m.group(1)), parse_clock(m.group(2))
                    if (e - s) == 30 and s >= window_start and e <= break_start_max:
                        dinner_ok = True
        checks["valid_30m_dinner_break"] = dinner_ok
        checks["has_markdown_table"] = "|" in response_text and "---" in response_text

    resp_words = set(re.findall(r"[a-z]{4,}", lower))
    overlap = len(resp_words & syllabus_words)
    checks["syllabus_grounded"] = overlap >= 3
    checks["syllabus_token_overlap"] = overlap
    checks["passed_all"] = all(v for k, v in checks.items() if k != "syllabus_token_overlap")
    return checks


def evaluate_predictions(pred_path: Path) -> None:
    syllabus_words = load_syllabus_keywords()
    gold_rows = [
        json.loads(line)
        for line in EVAL_PATH.read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]
    pred_rows = [
        json.loads(line)
        for line in pred_path.read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]

    total = min(len(gold_rows), len(pred_rows))
    passed = 0
    for i in range(total):
        user_payload = json.loads(gold_rows[i]["messages"][1]["content"])
        pred_text = pred_rows[i]["response"]
        res = score_response(user_payload, pred_text, syllabus_words)
        passed += int(res["passed_all"])
        print(f"Row {i + 1} (CGPA {user_payload.get('cgpa')}): {res}")

    print(f"\nPass rate: {passed}/{total}")


if __name__ == "__main__":
    preds = PROJECT_ROOT / "data" / "llm_dataset" / "eval_preds_finetuned.jsonl"
    if not preds.exists():
        print(f"Create {preds} with lines like {{\"response\": \"...\"}} to score.")
    else:
        evaluate_predictions(preds)