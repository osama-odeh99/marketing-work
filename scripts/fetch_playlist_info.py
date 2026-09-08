import yt_dlp
import json

ydl_opts = {
    'extract_flat': True,
    'quiet': True,
    'skip_download': True
}

playlist_url = 'https://www.youtube.com/playlist?list=PL04pSKi4_Q4uOqmv29PnzlMhCdO0JW1A3'
with yt_dlp.YoutubeDL(ydl_opts) as ydl:
    info = ydl.extract_info(playlist_url, download=False)
    title = info.get('title')
    entries = info.get('entries', [])
    print(f"Playlist Title: {title}")
    print(f"Total videos: {len(entries)}")
    videos = []
    for i, e in enumerate(entries):
        vid_id = e.get('id')
        vid_title = e.get('title')
        print(f"{i+1}. [{vid_id}] {vid_title}")
        videos.append({
            'index': i + 1,
            'id': vid_id,
            'title': vid_title,
            'url': f"https://www.youtube.com/watch?v={vid_id}"
        })

    with open('scripts/playlist_videos.json', 'w', encoding='utf-8') as f:
        json.dump({'playlist_title': title, 'videos': videos}, f, ensure_ascii=False, indent=2)
