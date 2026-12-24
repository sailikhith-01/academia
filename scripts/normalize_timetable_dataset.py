import argparse
import json
import re
import shutil
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATASET_DIR = PROJECT_ROOT / "data" / "llm_dataset"
FILES = ["train.jsonl", "val.jsonl", "eval_test.jsonl"]

TABLE_BLOCK_RE = re.compile(
    r"(?:^\|.*\|\s*$\n?)+",
    flags=re.MULTILINE,
)


def normalize_cgpa_10_response(text: str) -> str:
    # Remove Markdown tables (such as grades/evaluation tables) for format uniformity
    cleaned = TABLE_BLOCK_RE.sub("", text)
    # Remove standalone "CGPA: 10.0 | Tier: Excellent" header lines if duplicated
    cleaned = re.sub(
        r"^\*{0,2}CGPA\*{0,2}:\s*10\.0\s*\|\s*\*{0,2}Tier\*{0,2}:\s*Excellent\s*$",
        "",
        cleaned,
        flags=re.MULTILINE | re.IGNORECASE,
    )
    cleaned = cleaned.replace("\r\n", "\n")
    cleaned = re.sub(r"\n{3,}", "\n\n", cleaned)
    return cleaned.strip()


def normalize_file(path: Path, dry_run: bool = False) -> tuple[int, int]:
    if not path.exists():
        return 0, 0

    raw_lines = path.read_text(encoding="utf-8").splitlines()
    updated_lines = []
    total_rows = 0
    changed_rows = 0

    for raw_line in raw_lines:
        line = raw_line.strip()
        if not line:
            continue
        total_rows += 1
        obj = json.loads(line)

        messages = obj.get("messages", [])
        if len(messages) == 3:
            try:
                user_payload = json.loads(messages[1]["content"])
                cgpa = float(user_payload.get("cgpa", -1))
            except Exception:
                cgpa = -1.0

            original_assistant = messages[2]["content"]
            normalized_assistant = original_assistant.replace("\r\n", "\n").strip()

            if cgpa == 10.0:
                normalized_assistant = normalize_cgpa_10_response(normalized_assistant)
            else:
                normalized_assistant = re.sub(r"\n{3,}", "\n\n", normalized_assistant)

            if normalized_assistant != original_assistant:
                messages[2]["content"] = normalized_assistant
                changed_rows += 1

        updated_lines.append(json.dumps(obj, ensure_ascii=False))

    if not dry_run and changed_rows > 0:
        backup_path = path.with_suffix(path.suffix + ".bak")
        shutil.copy2(path, backup_path)
        path.write_text("\n".join(updated_lines) + "\n", encoding="utf-8")

    return total_rows, changed_rows


def main():
    parser = argparse.ArgumentParser(description="Normalize JSONL fine-tuning splits.")
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Preview how many rows would change without modifying files.",
    )
    args = parser.parse_args()

    for name in FILES:
        path = DATASET_DIR / name
        total, changed = normalize_file(path, dry_run=args.dry_run)
        mode = "would update" if args.dry_run else "updated"
        print(f"{name}: {changed}/{total} row(s) {mode}")


if __name__ == "__main__":
    main()