"""
Automated Udemy Subtitle & Transcript Downloader.
Fetches official WebVTT subtitles directly via Udemy Curriculum API using user Bearer Token or Session Cookie.
"""
import json
import re
from pathlib import Path
from typing import Any, Dict, List, Optional
import requests
from rich.console import Console

console = Console()


class UdemyDownloader:
    """Downloads subtitle files (.vtt) from enrolled Udemy courses using session credentials."""

    BASE_URL = "https://www.udemy.com/api-2.0"

    def __init__(self, bearer_token: Optional[str] = None, cookie: Optional[str] = None, output_dir: Path = Path("data/raw_subtitles")):
        self.bearer_token = bearer_token
        self.cookie = cookie
        self.output_dir = output_dir
        self.session = requests.Session()
        self._setup_headers()

    def _setup_headers(self):
        """Prepares headers mimicking an authenticated browser session."""
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
            "Accept": "application/json, text/plain, */*",
            "Accept-Language": "en-US,en;q=0.9",
            "Origin": "https://www.udemy.com",
            "Referer": "https://www.udemy.com/",
        }
        if self.bearer_token:
            headers["Authorization"] = f"Bearer {self.bearer_token}"
        if self.cookie:
            headers["Cookie"] = self.cookie

        self.session.headers.update(headers)

    def extract_course_id_or_slug(self, course_url: str) -> str:
        """Extracts course slug or numeric ID from course URL."""
        # e.g., https://www.udemy.com/course/digital-marketing-strategy-course-wordpress-seo-instagram-facebook/learn/...
        match = re.search(r"udemy\.com/course/([^/?#]+)", course_url)
        if match:
            return match.group(1)
        # Check if pure ID
        if course_url.isdigit():
            return course_url
        return course_url.strip("/")

    def get_course_id(self, slug_or_id: str) -> Optional[int]:
        """Resolves course slug to numeric course ID if necessary."""
        if slug_or_id.isdigit():
            return int(slug_or_id)

        url = f"{self.BASE_URL}/courses/{slug_or_id}/?fields[course]=id,title"
        try:
            resp = self.session.get(url, timeout=15)
            if resp.status_code == 200:
                data = resp.json()
                return data.get("id")
            elif resp.status_code == 403:
                console.print("[red]Access Forbidden (403): Please ensure your Bearer Token or Cookie is valid and current.[/red]")
            else:
                console.print(f"[yellow]Could not resolve course slug automatically (HTTP {resp.status_code}).[/yellow]")
        except Exception as e:
            console.print(f"[red]Error contacting Udemy API: {e}[/red]")
        return None

    def fetch_curriculum(self, course_id: int) -> List[Dict[str, Any]]:
        """Retrieves complete curriculum including chapters, lectures, and caption assets."""
        url = (
            f"{self.BASE_URL}/courses/{course_id}/subscriber-curriculum-items/"
            f"?page_size=1000"
            f"&fields[lecture]=title,object_index,asset,supplementary_assets"
            f"&fields[chapter]=title,object_index"
            f"&fields[asset]=title,asset_type,caption_locales,captions"
        )
        try:
            resp = self.session.get(url, timeout=20)
            if resp.status_code == 200:
                data = resp.json()
                return data.get("results", [])
            else:
                console.print(f"[red]Failed to fetch curriculum: HTTP {resp.status_code} - {resp.text[:200]}[/red]")
        except Exception as e:
            console.print(f"[red]Network error while fetching curriculum: {e}[/red]")
        return []

    def download_course_subtitles(self, course_url_or_id: str, lang_code: str = "en") -> int:
        """
        Downloads all available subtitle tracks (.vtt) for the course into structured folders:
        data/raw_subtitles/Section XX - Title/YY - Lecture.vtt
        """
        slug = self.extract_course_id_or_slug(course_url_or_id)
        console.print(f"[cyan]Resolving course:[/cyan] [bold]{slug}[/bold]...")

        course_id = self.get_course_id(slug)
        if not course_id:
            console.print("[red]Could not obtain course ID. Please provide your Bearer Token via `--token` or `--cookie`.[/red]")
            self.print_token_instructions()
            return 0

        console.print(f"[green]Found Course ID:[/green] {course_id}. Fetching curriculum...")
        items = self.fetch_curriculum(course_id)
        if not items:
            console.print("[yellow]No curriculum items returned. Ensure you are enrolled in the course.[/yellow]")
            return 0

        current_chapter_title = "Section 01 - Introduction"
        current_chapter_index = 1
        downloaded_count = 0

        for item in items:
            item_class = item.get("_class")

            if item_class == "chapter":
                current_chapter_index = item.get("object_index", current_chapter_index)
                raw_title = item.get("title", f"Section {current_chapter_index}")
                safe_title = self._sanitize_filename(raw_title)
                current_chapter_title = f"Section {current_chapter_index:02d} - {safe_title}"

            elif item_class == "lecture":
                lecture_index = item.get("object_index", 1)
                lecture_title = self._sanitize_filename(item.get("title", f"Lecture {lecture_index}"))
                asset = item.get("asset") or {}
                captions = asset.get("captions", [])

                # Find matching language caption
                target_caption = None
                for cap in captions:
                    if cap.get("locale_id", "").startswith(lang_code) or cap.get("locale_id") == "en_US":
                        target_caption = cap
                        break

                if not target_caption and captions:
                    target_caption = captions[0]  # Fallback to first caption

                if target_caption and target_caption.get("url"):
                    caption_url = target_caption["url"]
                    section_dir = self.output_dir / current_chapter_title
                    section_dir.mkdir(parents=True, exist_ok=True)

                    file_name = f"{lecture_index:02d} - {lecture_title}.vtt"
                    dest_file = section_dir / file_name

                    if not dest_file.exists():
                        try:
                            cap_resp = self.session.get(caption_url, timeout=15)
                            if cap_resp.status_code == 200:
                                dest_file.write_text(cap_resp.text, encoding="utf-8")
                                downloaded_count += 1
                                console.print(f" [green]✓[/green] Downloaded: {current_chapter_title} / {file_name}")
                        except Exception as e:
                            console.print(f" [red]✗[/red] Failed downloading {file_name}: {e}")
                    else:
                        downloaded_count += 1

        console.print(f"\n[bold green]Download complete![/bold green] Total subtitle files ready: {downloaded_count}")
        return downloaded_count

    def _sanitize_filename(self, name: str) -> str:
        """Sanitizes strings for safe cross-platform folder/file names."""
        clean = re.sub(r'[\\/*?:"<>|]', "", name)
        return clean.strip(" .")

    @staticmethod
    def print_token_instructions():
        """Displays clear instructions for user to retrieve their Udemy access token."""
        console.print("""
[bold yellow]=== How to get your Udemy Access Token / Cookie ===[/bold yellow]
1. Open Google Chrome or Edge and go to [link=https://www.udemy.com]udemy.com[/link] (make sure you are logged in).
2. Press [bold]F12[/bold] (or Right Click -> [bold]Inspect[/bold]) to open Developer Tools.
3. Go to the [bold]Application[/bold] tab -> [bold]Cookies[/bold] -> [bold]https://www.udemy.com[/bold].
4. Look for the cookie named [bold cyan]access_token[/bold cyan] or [bold cyan]client_id[/bold cyan].
5. Copy its value and run:
   [bold green]python main.py --download "https://www.udemy.com/course/..." --token "YOUR_ACCESS_TOKEN"[/bold green]
   
Alternatively, you can place your downloaded `.vtt` or `.srt` files directly inside:
   [bold]data/raw_subtitles/[/bold]
""")
