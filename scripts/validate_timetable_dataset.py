import json
import re
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATASET_DIR = PROJECT_ROOT / "data" / "llm_dataset"
FILES = ["train.jsonl", "val.jsonl", "eval_test.jsonl"]

TIMETABLE_CUES = (
    "time",
    "slot",
    "schedule",
    "timetable",
    "pm",
    "am",
    "dinner",
    "7:00",
    "12:00",
)


def extract_markdown_tables(text: str) -> list[str]:
    pattern = re.compile(
        r"(?:^\|.*\|\s*$\n?)+",
        flags=re.MULTILINE,
    )
    return [match.group(0) for match in pattern.finditer(text)]


def validate_file(path: Path) -> list[str]:
    errors = []
    if not path.exists():
        return [f"Missing file: {path}"]

    with open(path, "r", encoding="utf-8") as f:
        for line_no, raw_line in enumerate(f, start=1):
            line = raw_line.strip()
            if not line:
                continue
            try:
                obj = json.loads(line)
            except json.JSONDecodeError as exc:
                errors.append(f"{path.name}:{line_no} -> Invalid JSON: {exc}")
                continue

            messages = obj.get("messages")
            if not isinstance(messages, list) or len(messages) != 3:
                errors.append(
                    f"{path.name}:{line_no} -> Expected 3 messages (system/user/assistant)."
                )
                continue

            try:
                user_payload = json.loads(messages[1]["content"])
            except Exception:
                errors.append(f"{path.name}:{line_no} -> User message is not valid JSON.")
                continue

            cgpa = float(user_payload.get("cgpa", -1))
            assistant_text = messages[2]["content"]
            lower_text = assistant_text.lower()
            tables = extract_markdown_tables(assistant_text)

            if cgpa == 10.0:
                for table in tables:
                    table_lower = table.lower()
                    if any(cue in table_lower for cue in TIMETABLE_CUES):
                        errors.append(
                            f"{path.name}:{line_no} -> CGPA 10.0 should NOT contain a timetable."
                        )
                        break

                for kw in ("project", "hackathon", "internship"):
                    if kw not in lower_text:
                        errors.append(
                            f"{path.name}:{line_no} -> CGPA 10.0 missing '{kw}' guidance."
                        )
            else:
                if "7:00 pm" not in lower_text or (
                    "12:00 am" not in lower_text and "12:00am" not in lower_text
                ):
                    errors.append(
                        f"{path.name}:{line_no} -> Missing 7:00 PM to 12:00 AM window."
                    )
                if "dinner" not in lower_text or "relaxation" not in lower_text:
                    errors.append(
                        f"{path.name}:{line_no} -> Missing 'Dinner & Relaxation' break."
                    )
                if not tables:
                    errors.append(
                        f"{path.name}:{line_no} -> Missing Markdown timetable table."
                    )

    return errors


def main():
    all_errors = []
    for name in FILES:
        path = DATASET_DIR / name
        errs = validate_file(path)
        print(f"{name}: {len(errs)} issue(s)")
        all_errors.extend(errs)

    if all_errors:
        print("\n--- Validation Issues ---")
        for err in all_errors:
            print(f"! {err}")
    else:
        print("\nAll JSONL splits passed validation.")


if __name__ == "__main__":
    main()