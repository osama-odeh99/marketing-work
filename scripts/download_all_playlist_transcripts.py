import os
import json
from youtube_transcript_api import YouTubeTranscriptApi

with open('scripts/playlist_videos.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

videos = data['videos']
api = YouTubeTranscriptApi()

out_dir = os.path.join('sections', 'السلسلة المتكاملة للتجارة الالكترونية والدفع عند الاستلام')
os.makedirs(out_dir, exist_ok=True)

results = []

for v in videos:
    vid_id = v['id']
    idx = v['index']
    title = v['title']
    print(f"\n[{idx}/7] Fetching transcript for: {title} ({vid_id})...")
    
    clean_title = "".join([c if c.isalnum() or c in ' -_()' else '_' for c in title]).strip()
    filename = f"S03_L{idx:02d}_{clean_title}.txt"
    filepath = os.path.join(out_dir, filename)

    try:
        transcript = api.fetch(vid_id, languages=['ar', 'ar-EG', 'en'])
        
        # Combine snippets with timestamps or readable paragraphs
        paragraphs = []
        current_para = []
        last_time = 0

        for s in transcript:
            text = s.text.strip()
            if not text:
                continue
            current_para.append(text)
            if s.start - last_time > 45 or len(' '.join(current_para)) > 400:
                mins = int(s.start // 60)
                secs = int(s.start % 60)
                paragraphs.append(f"[{mins:02d}:{secs:02d}] " + " ".join(current_para))
                current_para = []
                last_time = s.start

        if current_para:
            paragraphs.append(" ".join(current_para))

        full_content = f"""# {title}
رابط المحاضرة / الفيديو: https://www.youtube.com/watch?v={vid_id}
الكورس: السلسلة المتكاملة للتجارة الالكترونية بنظام الدفع عند الاستلام (COD)
المحاضرة رقم: {idx}

---
## تفريغ نصوص المحاضرة والشرح الكامل:

""" + "\n\n".join(paragraphs)

        with open(filepath, 'w', encoding='utf-8') as out_f:
            out_f.write(full_content)

        print(f" Saved {len(full_content)} chars -> {filepath}")
        results.append({
            'index': idx,
            'id': vid_id,
            'title': title,
            'char_count': len(full_content),
            'filepath': filepath,
            'status': 'success'
        })
    except Exception as e:
        print(f"❌ Failed to fetch transcript for {vid_id}: {e}")
        # Try yt-dlp auto subtitles fallback
        results.append({
            'index': idx,
            'id': vid_id,
            'title': title,
            'status': 'error',
            'error': str(e)
        })

with open('scripts/transcripts_summary.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)

print("\nDone processing all 7 videos!")
