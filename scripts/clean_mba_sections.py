import os
import shutil
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
MBA_DIR = BASE_DIR / "sections" / "دبلومة التسويق 3في1، أهم ما في ماجستير إدارة الأعمال MBA"
BACKUP_DIR = BASE_DIR / "backup_mba_raw_lectures"

def clean():
    print(f"Cleaning {MBA_DIR}...")
    BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    
    # 1. Backup all raw lecture files (files starting with digits) to BACKUP_DIR
    raw_files = [f for f in MBA_DIR.iterdir() if f.is_file() and not f.name.startswith("MBA_S")]
    print(f"Backing up {len(raw_files)} raw lecture files to {BACKUP_DIR}...")
    for f in raw_files:
        dest = BACKUP_DIR / f.name
        if not dest.exists():
            shutil.copy2(f, dest)
            
    # 2. Backup lectures from Section folders if any
    section_dirs = [d for d in MBA_DIR.iterdir() if d.is_dir() and d.name.startswith("Section ")]
    for sdir in section_dirs:
        for f in sdir.glob("*.txt"):
            dest = BACKUP_DIR / f.name
            if not dest.exists():
                shutil.copy2(f, dest)

    print(f"Total raw lectures safely backed up in {BACKUP_DIR}: {len(list(BACKUP_DIR.glob('*.txt')))}")

    # 3. Remove raw files from MBA_DIR
    deleted_files = 0
    for f in raw_files:
        try:
            f.unlink()
            deleted_files += 1
        except Exception as e:
            print(f"Error removing {f.name}: {e}")
            
    # 4. Remove section subdirectories
    deleted_dirs = 0
    for sdir in section_dirs:
        try:
            shutil.rmtree(sdir)
            deleted_dirs += 1
        except Exception as e:
            print(f"Error removing {sdir.name}: {e}")

    remaining_files = sorted(list(MBA_DIR.glob("*.txt")))
    print(f"\nDone! Deleted {deleted_files} loose files and {deleted_dirs} subdirectories.")
    print(f"Remaining in MBA directory: {len(remaining_files)} clean Section files:")
    for f in remaining_files:
        print(f"  ✓ {f.name} ({f.stat().st_size:,} bytes)")

if __name__ == "__main__":
    clean()
