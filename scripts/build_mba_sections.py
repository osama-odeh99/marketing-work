import os
import re
import shutil
import json
from pathlib import Path

# Paths
BASE_DIR = Path(__file__).resolve().parent.parent
MBA_DIR = BASE_DIR / "sections" / "دبلومة التسويق 3في1، أهم ما في ماجستير إدارة الأعمال MBA"
RAW_BACKUP_DIR = MBA_DIR / "raw_lectures"
METADATA_FILE = BASE_DIR / "data" / "sections_metadata.json"

COURSE_TITLE = "دبلومة التسويق 3في1 - ماجستير إدارة الأعمال MBA"

SECTIONS_DEF = [
    (1, "مقدمة", "مقدمة وإدارة أعمال", 3),
    (2, "الادارة المالية", "الإدارة المالية والمحاسبة", 14),
    (3, "الموارد البشرية", "إدارة الموارد البشرية (HR)", 11),
    (4, "ادارة التشغيل", "إدارة العمليات والتشغيل", 6),
    (5, "البيئة الاقتصادية", "الاقتصاد الكلي وبيئة الأعمال", 15),
    (6, "المكونات الأخرى للبيئة الخارجية الكلية", "بيئة الأعمال والتحليل البيئي", 10),
    (7, "تاريخ التسويق", "أصول ونظريات التسويق", 3),
    (8, "البيئة المباشرة", "بيئة السوق المباشرة", 8),
    (9, "احتياجات العملاء وسلوك المستهلك", "سلوك المستهلك و CRM", 9),
    (10, "تحليل المنافسين", "تحليل المنافسين والسوق", 9),
    (11, "الموردون وإدارة المخزون", "سلاسل الإمداد والمخزون", 4),
    (12, "تحليل سوات - القوة والضعف والفرص والتهديدات", "تحليل سوات والاستراتيجية", 4),
    (13, "كيف تدرس قبل بدأ مشروعك.. حساب المخاطرة والعائد", "دراسة الجدوى والمخاطر", 2),
    (14, "تقسيم السوق", "تقسيم السوق (Segmentation)", 9),
    (15, "الاستهداف", "استهداف السوق (Targeting)", 7),
    (16, "الصورة الذهنية", "التموضع والصورة الذهنية (Positioning)", 12),
    (17, "البراندنج", "بناء العلامة التجارية (Branding)", 15),
    (18, "المزيج التسويقي: المنتج", "المزيج التسويقي: المنتج", 36),
    (19, "المزيج التسويقي: التسعير", "المزيج التسويقي: التسعير", 21),
    (20, "المزيج التسويقي: المكان", "المزيج التسويقي: قنوات التوزيع", 4),
    (21, "المزيج التسويقي: الترويج والاتصالات التسويقية والمزيج الترويجي", "المزيج الترويجي والاتصالات", 23),
    (22, "مهارات البيع الفعال", "مهارات وفنون البيع", 24),
    (23, "ادارة البيع", "إدارة وتوجيه فريق المبيعات", 22),
    (24, "التسويق المباشر", "التسويق المباشر (Direct Marketing)", 5),
    (25, "رضا العملاء", "رضا وولاء العملاء", 24),
    (26, "توجهات حديثة في خدمة العملاء", "خدمة وتجربة العملاء", 7),
    (27, "التسويق الاستراتيجي", "التسويق الاستراتيجي المتقدم", 17),
    (28, "الخطة التسويقية", "بناء وتنفيذ الخطة التسويقية", 13),
    (29, "التسويق الالكتروني", "التسويق الرقمي والأونلاين", 16),
    (30, "اخلاقيات التسويق", "أخلاقيات وقيم التسويق", 1),
]

def clean_lecture_title(raw_name: str) -> str:
    cleaned = re.sub(r'^\d+[_ -]*', '', raw_name).strip()
    cleaned = re.sub(r'\.txt$', '', cleaned, flags=re.IGNORECASE).strip()
    return cleaned if cleaned else raw_name

def read_text(file_path: Path) -> str:
    for enc in ("utf-8-sig", "utf-8", "cp1256", "cp1252", "latin-1"):
        try:
            return file_path.read_text(encoding=enc).strip()
        except UnicodeDecodeError:
            continue
    return file_path.read_text(encoding="utf-8", errors="ignore").strip()

def run():
    print(f"Checking raw files in: {RAW_BACKUP_DIR}")
    
    # Read from RAW_BACKUP_DIR if available, else MBA_DIR
    source_dir = RAW_BACKUP_DIR if RAW_BACKUP_DIR.exists() and any(RAW_BACKUP_DIR.iterdir()) else MBA_DIR
    all_files = [f for f in source_dir.iterdir() if f.is_file() and f.suffix.lower() == ".txt"]
    file_map = {}
    for f in all_files:
        m = re.match(r"^(\d+)[_ -]", f.name)
        if m:
            file_map[int(m.group(1))] = f

    print(f"Indexed {len(file_map)} raw lecture files.")

    # Ensure raw backup directory exists and has all files
    RAW_BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    for f in all_files:
        dest = RAW_BACKUP_DIR / f.name
        if not dest.exists():
            shutil.copy2(f, dest)

    sep80 = "=" * 80
    hash80 = "#" * 80
    sep54 = "=" * 54

    # Generate the 30 Section files
    created_sections = []
    new_metadata_entries = []

    current_file_idx = 1
    for sec_num, sec_title, category, expected_count in SECTIONS_DEF:
        sec_id = f"MBA_S{sec_num:02d}"
        end_idx = current_file_idx + expected_count - 1
        
        lectures_in_sec = []
        lecture_meta_list = []
        
        lec_counter = 1
        for num in range(current_file_idx, end_idx + 1):
            if num in file_map:
                fpath = file_map[num]
                title = clean_lecture_title(fpath.stem)
                content = read_text(fpath)
                
                lecture_block = (
                    f"{sep80}\n"
                    f"FILE: {sec_id}_L{lec_counter:02d}_{title}.txt\n"
                    f"{sep80}\n\n"
                    f"Course: {COURSE_TITLE}\n"
                    f"Section: {sec_title}\n"
                    f"Lecture {lec_counter}: {title}\n"
                    f"{sep54}\n\n"
                    f"{content}\n"
                )
                lectures_in_sec.append(lecture_block)
                lecture_meta_list.append({
                    "number": num,
                    "title": title
                })
                lec_counter += 1

        # Build Section File Content
        safe_title = re.sub(r'[\\/*?:"<>|]', '_', sec_title).strip()
        safe_file_name = f"{sec_id}_{safe_title}.txt"
        section_file_path = MBA_DIR / safe_file_name
        
        file_header = (
            f"{hash80}\n"
            f"# {sec_id}: {sec_title}\n"
            f"# Course: {COURSE_TITLE}\n"
            f"# Total Lectures: {len(lectures_in_sec)}\n"
            f"{hash80}\n\n"
        )
        
        full_content = file_header + "\n\n".join(lectures_in_sec) + "\n"
        section_file_path.write_text(full_content, encoding="utf-8")
        
        summary_preview = f"Course: {COURSE_TITLE} | القسم {sec_num}: {sec_title}"

        new_metadata_entries.append({
            "id": sec_id,
            "title": sec_title,
            "course": COURSE_TITLE,
            "total_lectures": len(lectures_in_sec),
            "category": category,
            "lectures": lecture_meta_list,
            "summary_preview": summary_preview,
            "file_name": safe_file_name,
            "relative_path": f"دبلومة التسويق 3في1، أهم ما في ماجستير إدارة الأعمال MBA/{safe_file_name}"
        })

        created_sections.append((safe_file_name, len(lectures_in_sec), len(full_content)))
        current_file_idx = end_idx + 1

    print(f"\nSuccessfully generated {len(created_sections)} Section files in: {MBA_DIR}")
    print(f"Total lectures aggregated: {sum(c[1] for c in created_sections)}")

    # Update data/sections_metadata.json
    existing_meta = []
    if METADATA_FILE.exists():
        existing_meta = json.loads(METADATA_FILE.read_text(encoding="utf-8"))
    
    # Filter out any prior MBA entries if re-run
    filtered_existing = [e for e in existing_meta if not str(e.get("id", "")).startswith("MBA_")]
    combined_meta = filtered_existing + new_metadata_entries
    
    METADATA_FILE.write_text(json.dumps(combined_meta, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Updated {METADATA_FILE}: Total sections now = {len(combined_meta)} (51 Course 1 + 30 MBA)")

if __name__ == "__main__":
    run()
