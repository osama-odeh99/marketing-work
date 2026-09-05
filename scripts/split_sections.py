import os
import re

def split_course_data():
    input_file = "all_course_data.txt"
    output_dir = "sections"
    
    if not os.path.exists(input_file):
        print(f"Error: {input_file} not found!")
        return

    os.makedirs(output_dir, exist_ok=True)

    with open(input_file, "r", encoding="utf-8") as f:
        full_text = f.read()

    # Split by lecture file headers
    pattern = r"(?=(?:^|\n)={20,}\r?\nFILE:\s*S\d+_)"
    parts = re.split(pattern, full_text)

    sections = {}
    for part in parts[1:]:
        m = re.search(
            r"FILE:\s*(S\d+)[^\r\n]*\r?\n={20,}\r?\n\s*Course:\s*([^\r\n]+)\r?\nSection:\s*([^\r\n]+)",
            part,
        )
        if not m:
            print("Warning: Could not match header on part:")
            print(part[:150])
            continue
        
        s_id = m.group(1)
        course_name = m.group(2).strip()
        s_name = m.group(3).strip()

        if s_id not in sections:
            sections[s_id] = {
                "course": course_name,
                "name": s_name,
                "lectures": [],
            }
        sections[s_id]["lectures"].append(part.strip())

    created_files = []
    for s_id, data in sorted(sections.items(), key=lambda x: int(x[0][1:])):
        safe_name = re.sub(r'[\\/*?:"<>|]', '_', data["name"]).strip()
        filename = f"{s_id}_{safe_name}.txt"
        filepath = os.path.join(output_dir, filename)

        header = (
            "#" * 80 + "\n"
            f"# {s_id}: {data['name']}\n"
            f"# Course: {data['course']}\n"
            f"# Total Lectures: {len(data['lectures'])}\n"
            + "#" * 80 + "\n\n"
        )

        content = header + "\n\n".join(data["lectures"]) + "\n"

        with open(filepath, "w", encoding="utf-8") as out_f:
            out_f.write(content)

        created_files.append((filename, len(data["lectures"]), len(content)))

    print(f"Successfully created {len(created_files)} section files in ./{output_dir}/")
    print(f"Total lectures processed: {sum(c[1] for c in created_files)}")
    print("\n--- Summary of Created Section Files ---")
    for f, count, sz in created_files:
        print(f"  - {f:<55} | {count:>2} lectures | {sz:>10,} bytes")

if __name__ == "__main__":
    split_course_data()
