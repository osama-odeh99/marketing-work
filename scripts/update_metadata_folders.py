import json
import re
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
METADATA_FILE = BASE_DIR / "data" / "sections_metadata.json"
MBA_DIR = BASE_DIR / "sections" / "دبلومة التسويق 3في1، أهم ما في ماجستير إدارة الأعمال MBA"

def update_metadata():
    if not METADATA_FILE.exists():
        print("Metadata file not found!")
        return

    data = json.loads(METADATA_FILE.read_text(encoding="utf-8"))
    
    # Map MBA sections to folder names
    section_folders = {
        int(re.search(r"Section (\d+)", d.name).group(1)): d.name
        for d in MBA_DIR.iterdir()
        if d.is_dir() and d.name.startswith("Section")
    }

    for item in data:
        s_id = str(item.get("id", ""))
        if s_id.startswith("MBA_S"):
            sec_num = int(s_id.replace("MBA_S", ""))
            if sec_num in section_folders:
                folder_name = section_folders[sec_num]
                item["file_name"] = folder_name
                item["relative_path"] = f"دبلومة التسويق 3في1، أهم ما في ماجستير إدارة الأعمال MBA/{folder_name}"
                
                # Update lectures list from actual files in folder
                folder_path = MBA_DIR / folder_name
                lecture_files = sorted(
                    list(folder_path.glob("*.txt")),
                    key=lambda f: int(re.match(r"^(\d+)", f.name).group(1)) if re.match(r"^(\d+)", f.name) else 999
                )
                item["total_lectures"] = len(lecture_files)
                item["lectures"] = [
                    {
                        "number": int(re.match(r"^(\d+)", f.name).group(1)) if re.match(r"^(\d+)", f.name) else idx + 1,
                        "title": re.sub(r"^\d+[_ -]*", "", f.stem).strip()
                    }
                    for idx, f in enumerate(lecture_files)
                ]

    METADATA_FILE.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Updated {METADATA_FILE} successfully!")

if __name__ == "__main__":
    update_metadata()
