import json
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
SYLLABUS_JSON_PATH = PROJECT_ROOT / "data" / "processed_courses" / "courses_syllabus.json"


def audit_courses(courses: list[dict]) -> list[str]:
    issues = []

    if not courses:
        return ["No courses found in courses_syllabus.json."]

    for idx, course in enumerate(courses):
        code = course.get("course_code") or f"<missing_code_{idx}>"
        title = course.get("course_title") or "<missing_title>"
        label = f"[{code}] {title}"

        modules = course.get("modules") or []
        checklist = course.get("checklist_items") or []

        if not course.get("course_code"):
            issues.append(f"{label}: Missing course_code.")
        if not course.get("course_title"):
            issues.append(f"{label}: Missing course_title.")
        if not modules:
            issues.append(f"{label}: No modules extracted.")

        for m in modules:
            m_num = m.get("module_number", "?")
            topics = m.get("topics") or []
            if not m.get("title"):
                issues.append(f"{label} -> Module {m_num}: Missing module title.")
            if not topics:
                issues.append(f"{label} -> Module {m_num}: No topics extracted.")

        if not checklist:
            issues.append(f"{label}: checklist_items is empty.")

        ltpc = course.get("ltpc") or {}
        l_val = ltpc.get("L")
        t_val = ltpc.get("T")
        p_val = ltpc.get("P")
        c_val = ltpc.get("C")

        if all(isinstance(x, (int, float)) for x in (l_val, t_val, p_val, c_val)):
            expected_c = l_val + t_val + (p_val / 2.0)
            if abs(expected_c - c_val) > 1e-6:
                issues.append(
                    f"{label}: LTPC check -> L={l_val}, T={t_val}, P={p_val}, C={c_val} "
                    f"(L + T + P/2 = {expected_c}). Verify against PDF."
                )

    return issues


def main():
    if not SYLLABUS_JSON_PATH.exists():
        print(f"File not found: {SYLLABUS_JSON_PATH}")
        print("Run scripts/extract_syllabus.py first.")
        return

    with open(SYLLABUS_JSON_PATH, "r", encoding="utf-8") as f:
        courses = json.load(f)

    print(f"Loaded {len(courses)} course(s) from {SYLLABUS_JSON_PATH}\n")
    for c in courses:
        mod_count = len(c.get("modules") or [])
        exp_count = len(c.get("experiments") or [])
        chk_count = len(c.get("checklist_items") or [])
        print(
            f"- {c.get('course_code', 'N/A')} | {c.get('course_title', 'N/A')} | "
            f"Modules: {mod_count}, Experiments: {exp_count}, Checklist items: {chk_count}"
        )

    issues = audit_courses(courses)
    print("\n--- Audit Summary ---")
    if not issues:
        print("All checks passed cleanly!")
    else:
        for item in issues:
            print(f"! {item}")


if __name__ == "__main__":
    main()