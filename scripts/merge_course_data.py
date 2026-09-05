import os
import re

def clean_lecture_text(body_lines):
    # Filter out empty or whitespace-only lines
    valid_lines = [line.strip() for line in body_lines if line.strip()]
    if not valid_lines:
        return "No Transcript Available"
    
    # If it's a single line like "No Transcript Available"
    if len(valid_lines) == 1 and valid_lines[0].lower().startswith("no transcript"):
        return "No Transcript Available"
    
    # Join the subtitle lines into a continuous text flow
    raw_text = " ".join(valid_lines)
    # Normalize spaces
    raw_text = re.sub(r'\s+', ' ', raw_text).strip()
    
    # Break into natural paragraphs based on sentence boundaries
    sentences = re.split(r'(?<=[.!?])\s+(?=[A-Z0-9"\'])', raw_text)
    
    paragraphs = []
    current_sentences = []
    current_length = 0
    
    for s in sentences:
        s = s.strip()
        if not s:
            continue
        current_sentences.append(s)
        current_length += len(s)
        # Create a new paragraph after ~4 sentences or 300+ characters
        if len(current_sentences) >= 4 and current_length >= 300:
            paragraphs.append(" ".join(current_sentences))
            current_sentences = []
            current_length = 0
            
    if current_sentences:
        paragraphs.append(" ".join(current_sentences))
        
    return "\n\n".join(paragraphs)

def main():
    course_dir = 'course data'
    output_file = 'all_course_data.txt'
    
    timestamp_pattern = re.compile(r'^\d{1,2}:\d{2}(?::\d{2})?(?:\.\d+)?\s*-->\s*\d{1,2}:\d{2}(?::\d{2})?(?:\.\d+)?$')
    
    files = [f for f in os.listdir(course_dir) if f.endswith('.txt')]
    
    def sort_key(f):
        m = re.match(r'S(\d+)_L(\d+)', f)
        if m:
            return (int(m.group(1)), int(m.group(2)))
        return (9999, 9999)
        
    sorted_files = sorted(files, key=sort_key)
    
    print(f"Processing {len(sorted_files)} files...")
    
    with open(output_file, 'w', encoding='utf-8') as out_f:
        out_f.write("#" * 80 + "\n")
        out_f.write("# COMPLETE DIGITAL MARKETING STRATEGY COURSE DATA (ALL 626 LECTURES)\n")
        out_f.write("# CLEAN TEXT VERSION (NO TIMESTAMPS)\n")
        out_f.write("#" * 80 + "\n\n")
        
        for idx, fname in enumerate(sorted_files, 1):
            fpath = os.path.join(course_dir, fname)
            with open(fpath, 'r', encoding='utf-8') as in_f:
                lines = in_f.readlines()
                
            header_lines = []
            body_lines = []
            is_body = False
            
            for line in lines:
                stripped = line.strip()
                if not is_body:
                    if stripped.startswith('====='):
                        is_body = True
                        header_lines.append(stripped)
                    else:
                        header_lines.append(stripped)
                else:
                    if not timestamp_pattern.match(stripped) and stripped:
                        body_lines.append(stripped)
                        
            cleaned_body = clean_lecture_text(body_lines)
            
            out_f.write("=" * 80 + "\n")
            out_f.write(f"FILE: {fname}\n")
            out_f.write("=" * 80 + "\n\n")
            out_f.write("\n".join(header_lines) + "\n\n")
            out_f.write(cleaned_body + "\n\n\n")
            
    size_mb = os.path.getsize(output_file) / (1024 * 1024)
    print(f"Successfully generated {output_file} ({size_mb:.2f} MB)")

if __name__ == '__main__':
    main()
