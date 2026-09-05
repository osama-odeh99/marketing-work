import os
import re
import shutil
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
MBA_DIR = BASE_DIR / "sections" / "دبلومة التسويق 3في1، أهم ما في ماجستير إدارة الأعمال MBA"
RAW_DIR = MBA_DIR / "raw_lectures"

SECTIONS_DEF = [
    (1, "مقدمة", 3),
    (2, "الادارة المالية", 14),
    (3, "الموارد البشرية", 11),
    (4, "ادارة التشغيل", 6),
    (5, "البيئة الاقتصادية", 15),
    (6, "المكونات الأخرى للبيئة الخارجية الكلية", 10),
    (7, "تاريخ التسويق", 3),
    (8, "البيئة المباشرة", 8),
    (9, "احتياجات العملاء وسلوك المستهلك", 9),
    (10, "تحليل المنافسين", 9),
    (11, "الموردون وإدارة المخزون", 4),
    (12, "تحليل سوات - القوة والضعف والفرص والتهديدات", 4),
    (13, "كيف تدرس قبل بدأ مشروعك.. حساب المخاطرة والعائد", 2),
    (14, "تقسيم السوق", 9),
    (15, "الاستهداف", 7),
    (16, "الصورة الذهنية", 12),
    (17, "البراندنج", 15),
    (18, "المزيج التسويقي - المنتج", 36),
    (19, "المزيج التسويقي - التسعير", 21),
    (20, "المزيج التسويقي - المكان", 4),
    (21, "المزيج التسويقي - الترويج والاتصالات التسويقية والمزيج الترويجي", 23),
    (22, "مهارات البيع الفعال", 24),
    (23, "ادارة البيع", 22),
    (24, "التسويق المباشر", 5),
    (25, "رضا العملاء", 24),
    (26, "توجهات حديثة في خدمة العملاء", 7),
    (27, "التسويق الاستراتيجي", 17),
    (28, "الخطة التسويقية", 13),
    (29, "التسويق الالكتروني", 16),
    (30, "اخلاقيات التسويق", 1),
]

def format_readable_text(raw_text: str) -> str:
    """Formats a single wall of text into clean, readable paragraphs."""
    # Split on sentence endings followed by space
    sentences = re.split(r"(?<=[.!?؟])\s+", raw_text.strip())
    paragraphs = []
    current_para = []
    
    for s in sentences:
        s = s.strip()
        if not s:
            continue
        current_para.append(s)
        # Every 3-5 sentences or ~400 characters, form a paragraph
        para_len = sum(len(x) for x in current_para)
        if len(current_para) >= 4 or para_len >= 450:
            paragraphs.append(" ".join(current_para))
            current_para = []
            
    if current_para:
        paragraphs.append(" ".join(current_para))
        
    return "\n\n".join(paragraphs) if paragraphs else raw_text

def run():
    print(f"Reading raw files from: {RAW_DIR}")
    if not RAW_DIR.exists():
        print("RAW_DIR does not exist!")
        return

    raw_files = list(RAW_DIR.glob("*.txt"))
    file_map = {}
    for f in raw_files:
        m = re.match(r"^(\d+)[_ -]", f.name)
        if m:
            file_map[int(m.group(1))] = f

    print(f"Found {len(file_map)} raw lecture files.")

    # 1. Remove the merged MBA_S*.txt files in root of MBA_DIR
    for f in MBA_DIR.glob("MBA_S*.txt"):
        try:
            f.unlink()
        except Exception:
            pass

    # 2. Create 30 Section Folders and populate with formatted lectures
    current_file_idx = 1
    total_organized = 0

    for sec_num, sec_title, expected_count in SECTIONS_DEF:
        safe_title = re.sub(r'[\\/*?:"<>|]', '_', sec_title).strip()
        folder_name = f"Section {sec_num:02d} - {safe_title}"
        sec_folder = MBA_DIR / folder_name
        sec_folder.mkdir(parents=True, exist_ok=True)

        end_idx = current_file_idx + expected_count - 1
        sec_count = 0

        for num in range(current_file_idx, end_idx + 1):
            if num in file_map:
                src_file = file_map[num]
                dest_file = sec_folder / src_file.name

                raw_content = ""
                for enc in ("utf-8-sig", "utf-8", "cp1256", "cp1252", "latin-1"):
                    try:
                        raw_content = src_file.read_text(encoding=enc).strip()
                        break
                    except UnicodeDecodeError:
                        continue

                # Write formatted, readable text
                readable_content = format_readable_text(raw_content)
                dest_file.write_text(readable_content, encoding="utf-8")
                sec_count += 1
                total_organized += 1

        print(f"  ✓ {folder_name}: {sec_count} lectures")
        current_file_idx = end_idx + 1

    print(f"\nSuccessfully organized all {total_organized} lectures into 30 Section Folders!")

if __name__ == "__main__":
    run()
