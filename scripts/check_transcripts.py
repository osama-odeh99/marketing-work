import json
from youtube_transcript_api import YouTubeTranscriptApi

with open('scripts/playlist_videos.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

videos = data['videos']

for v in videos:
    vid_id = v['id']
    title = v['title']
    print(f"\n--- Checking: {title} ({vid_id}) ---")
    try:
        transcript_list = YouTubeTranscriptApi.list_transcripts(vid_id)
        available = []
        for t in transcript_list:
            available.append(f"{t.language_code} ({'generated' if t.is_generated else 'manual'})")
        print("Available transcripts:", ", ".join(available))
    except Exception as e:
        print("Error listing transcripts:", e)
