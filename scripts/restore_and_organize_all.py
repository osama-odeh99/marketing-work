import os
import re
import shutil
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
MBA_DIR = BASE_DIR / "sections" / "دبلومة التسويق 3في1، أهم ما في ماجستير إدارة الأعمال MBA"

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

def format_readable_paragraphs(raw_text: str) -> str:
    """Break long running lines into readable paragraphs."""
    if "\n\n" in raw_text and len(raw_text.splitlines()) > 10:
        return raw_text
    
    sentences = re.split(r"(?<=[.!?؟])\s+", raw_text.strip())
    paragraphs = []
    current_para = []
    
    for s in sentences:
        s = s.strip()
        if not s:
            continue
        current_para.append(s)
        para_len = sum(len(x) for x in current_para)
        if len(current_para) >= 4 or para_len >= 450:
            paragraphs.append(" ".join(current_para))
            current_para = []
            
    if current_para:
        paragraphs.append(" ".join(current_para))
        
    return "\n\n".join(paragraphs) if paragraphs else raw_text

def run():
    print("Gathering all lecture files from section folders...")
    section_folders = [d for d in MBA_DIR.iterdir() if d.is_dir() and d.name.startswith("Section ")]
    
    lecture_files = []
    for sdir in section_folders:
        for f in sdir.glob("*.txt"):
            lecture_files.append(f)
            
    print(f"Total lecture files found in section folders: {len(lecture_files)}")
    
    # 1. Ensure all 353 lecture files exist directly in the MBA_DIR root
    copied_to_root = 0
    for lf in lecture_files:
        dest = MBA_DIR / lf.name
        content = format_readable_paragraphs(lf.read_text(encoding="utf-8", errors="ignore"))
        dest.write_text(content, encoding="utf-8")
        copied_to_root += 1
        
    print(f"Copied {copied_to_root} formatted lecture files directly to MBA_DIR root.")
    
    # 2. Also recreate MBA_S24_التسويق المباشر.txt and all MBA_S*.txt section files with rich content
    # so if the user clicks any MBA_S*.txt file, it has full, readable content!
    current_file_idx = 1
    file_map = {}
    for lf in lecture_files:
        m = re.match(r"^(\d+)[_ -]", lf.name)
        if m:
            file_map[int(m.group(1))] = lf

    for sec_num, sec_title, expected_count in SECTIONS_DEF:
        sec_id = f"MBA_S{sec_num:02d}"
        end_idx = current_file_idx + expected_count - 1
        
        merged_lines = [
            f"{'='*70}",
            f"القسم {sec_num}: {sec_title}",
            f"دبلومة التسويق 3في1 - ماجستير إدارة الأعمال MBA",
            f"عدد المحاضرات: {expected_count}",
            f"{'='*70}\n"
        ]
        
        lec_counter = 1
        for num in range(current_file_idx, end_idx + 1):
            if num in file_map:
                fpath = file_map[num]
                title = re.sub(r'^\d+[_ -]*', '', fpath.stem).strip()
                content = format_readable_paragraphs(fpath.read_text(encoding="utf-8", errors="ignore"))
                
                merged_lines.append(f"\n{'#'*50}")
                merged_lines.append(f"المحاضرة {num} ({lec_counter} في القسم): {title}")
                merged_lines.append(f"{'#'*50}\n")
                merged_lines.append(content)
                merged_lines.append("\n")
                lec_counter += 1
                
        safe_title = re.sub(r'[\\/*?:"<>|]', '_', sec_title).strip()
        merged_file_name = f"{sec_id}_{safe_title}.txt"
        merged_file_path = MBA_DIR / merged_file_name
        merged_file_path.write_text("\n".join(merged_lines), encoding="utf-8")
        
        current_file_idx = end_idx + 1
        
    print("Created all MBA_S*.txt merged files with clean paragraph formatting.")

if __name__ == "__main__":
    run()
