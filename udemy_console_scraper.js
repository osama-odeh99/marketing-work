/**
 * ============================================================================
 * UDEMY FULL COURSE TRANSCRIPT & SUBTITLE EXTRACTOR (Browser Console Script)
 * ============================================================================
 * 
 * INSTRUCTIONS:
 * 1. Open the Udemy course page in Google Chrome or Microsoft Edge:
 *    https://www.udemy.com/course/digital-marketing-strategy-course-wordpress-seo-instagram-facebook/learn/lecture/...
 * 2. Press F12 (or Right Click -> Inspect) and click on the "Console" tab.
 * 3. Copy and paste this entire script into the console, then press Enter.
 * 4. Watch the progress overlay. When finished, it will automatically download
 *    "udemy_course_transcripts.zip" with all subtitle files organized by section!
 * 5. Extract the ZIP into your project folder: "data/raw_subtitles/"
 * ============================================================================
 */

(async function () {
    console.log("%c[Udemy Transcript Extractor]%c Initializing...", "color: #00ff88; font-weight: bold;", "color: white;");

    // 1. Inject JSZip Library dynamically
    async function loadJSZip() {
        if (window.JSZip) return window.JSZip;
        return new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";
            script.onload = () => {
                console.log("[Udemy Extractor] JSZip loaded successfully.");
                resolve(window.JSZip);
            };
            script.onerror = () => reject(new Error("Failed to load JSZip from CDN."));
            document.head.appendChild(script);
        });
    }

    // 2. Create Floating UI Progress Box
    function createUI() {
        const existing = document.getElementById("udemy-transcript-ui");
        if (existing) existing.remove();

        const container = document.createElement("div");
        container.id = "udemy-transcript-ui";
        container.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999999;
            width: 380px;
            background: #1c1d1f;
            color: #ffffff;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.5);
            padding: 20px;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            font-size: 13px;
            border: 1px solid #3e4143;
        `;

        container.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                <span style="font-weight: 700; font-size: 14px; color: #a435f0;">🎓 Udemy Transcript Extractor</span>
                <span id="ud-status-badge" style="background: #2d2f31; padding: 3px 8px; border-radius: 10px; font-size: 11px;">Starting...</span>
            </div>
            <div style="margin-bottom: 10px; color: #ced0d4;" id="ud-course-title">Detecting course...</div>
            <div style="background: #2d2f31; height: 8px; border-radius: 4px; overflow: hidden; margin-bottom: 12px;">
                <div id="ud-progress-bar" style="background: #a435f0; width: 0%; height: 100%; transition: width 0.2s;"></div>
            </div>
            <div id="ud-log" style="font-size: 11px; color: #9da3a6; max-height: 120px; overflow-y: auto; line-height: 1.4; background: #131415; padding: 8px; border-radius: 6px;"></div>
        `;

        document.body.appendChild(container);

        return {
            updateTitle: (title) => {
                document.getElementById("ud-course-title").textContent = title;
            },
            updateProgress: (current, total, msg) => {
                const percent = Math.round((current / total) * 100);
                document.getElementById("ud-progress-bar").style.width = percent + "%";
                document.getElementById("ud-status-badge").textContent = `${current}/${total} (${percent}%)`;
                const log = document.getElementById("ud-log");
                const line = document.createElement("div");
                line.textContent = msg;
                log.appendChild(line);
                log.scrollTop = log.scrollHeight;
            },
            setComplete: (totalFiles) => {
                document.getElementById("ud-status-badge").textContent = "Completed!";
                document.getElementById("ud-status-badge").style.background = "#198754";
                document.getElementById("ud-progress-bar").style.background = "#198754";
                document.getElementById("ud-progress-bar").style.width = "100%";
                const log = document.getElementById("ud-log");
                const line = document.createElement("div");
                line.style.color = "#00ff88";
                line.style.fontWeight = "bold";
                line.textContent = `✓ Successfully extracted ${totalFiles} transcripts! ZIP downloaded.`;
                log.appendChild(line);
            }
        };
    }

    const ui = createUI();

    try {
        // 3. Resolve Course Slug & Course ID
        const pathParts = window.location.pathname.split("/");
        const courseIndex = pathParts.indexOf("course");
        if (courseIndex === -1 || !pathParts[courseIndex + 1]) {
            throw new Error("Please navigate to a Udemy course learning page first.");
        }
        const courseSlug = pathParts[courseIndex + 1];
        ui.updateProgress(0, 100, `Resolving course: ${courseSlug}...`);

        const courseInfoResp = await fetch(`/api-2.0/courses/${courseSlug}/?fields[course]=id,title`);
        if (!courseInfoResp.ok) {
            throw new Error(`Failed to get course ID. Status: ${courseInfoResp.status}`);
        }
        const courseInfo = await courseInfoResp.json();
        const courseId = courseInfo.id;
        const courseTitle = courseInfo.title || courseSlug;

        ui.updateTitle(courseTitle);
        ui.updateProgress(5, 100, `Found Course ID: ${courseId}. Fetching full curriculum...`);

        // 4. Fetch All Curriculum Items (Chapters & Lectures)
        let curriculumItems = [];
        let pageUrl = `/api-2.0/courses/${courseId}/subscriber-curriculum-items/?page_size=1000&fields[lecture]=title,object_index,asset,supplementary_assets&fields[chapter]=title,object_index&fields[asset]=title,asset_type,caption_locales,captions,body`;

        while (pageUrl) {
            const resp = await fetch(pageUrl);
            if (!resp.ok) throw new Error(`Curriculum API error: ${resp.status}`);
            const data = await resp.json();
            curriculumItems = curriculumItems.concat(data.results || []);
            pageUrl = data.next;
        }

        ui.updateProgress(15, 100, `Curriculum loaded: ${curriculumItems.length} total items.`);

        // 5. Initialize JSZip
        let jszip;
        try {
            jszip = await loadJSZip();
        } catch (e) {
            console.warn("JSZip CDN blocked, will download as JSON instead.");
        }
        const zip = jszip ? new jszip() : null;

        // 6. Process Chapters and Lectures
        let currentChapter = "Section 01 - General";
        let chapterIndex = 1;
        const lecturesToDownload = [];
        const fullJsonDump = {
            course_id: courseId,
            course_title: courseTitle,
            extracted_at: new Date().toISOString(),
            sections: []
        };
        let currentSectionObj = { section_name: currentChapter, lectures: [] };

        for (const item of curriculumItems) {
            if (item._class === "chapter") {
                chapterIndex = item.object_index || chapterIndex;
                const safeTitle = (item.title || `Section ${chapterIndex}`).replace(/[\\/*?:"<>|]/g, "").trim();
                currentChapter = `Section ${String(chapterIndex).padStart(2, "0")} - ${safeTitle}`;
                currentSectionObj = { section_name: currentChapter, lectures: [] };
                fullJsonDump.sections.push(currentSectionObj);
            } else if (item._class === "lecture") {
                const lecIndex = item.object_index || 1;
                const safeLecTitle = (item.title || `Lecture ${lecIndex}`).replace(/[\\/*?:"<>|]/g, "").trim();
                const asset = item.asset || {};

                lecturesToDownload.push({
                    section: currentChapter,
                    lectureIndex: lecIndex,
                    lectureTitle: safeLecTitle,
                    asset: asset,
                    sectionObj: currentSectionObj
                });
            }
        }

        ui.updateProgress(20, 100, `Found ${lecturesToDownload.length} lectures. Downloading captions...`);

        // 7. Download Captions (.vtt) or Article Text for each lecture
        let processedCount = 0;
        let successfulTranscripts = 0;

        for (let i = 0; i < lecturesToDownload.length; i++) {
            const item = lecturesToDownload[i];
            const safeFileName = `${String(item.lectureIndex).padStart(2, "0")} - ${item.lectureTitle}.vtt`;
            let transcriptText = "";

            if (item.asset.asset_type === "Video") {
                const captions = item.asset.captions || [];
                // Prefer English, then Arabic, or first available caption
                let targetCap = captions.find(c => c.locale_id && (c.locale_id.startsWith("en") || c.locale_id === "en_US"));
                if (!targetCap) targetCap = captions.find(c => c.locale_id && c.locale_id.startsWith("ar"));
                if (!targetCap && captions.length > 0) targetCap = captions[0];

                if (targetCap && targetCap.url) {
                    try {
                        const capResp = await fetch(targetCap.url);
                        if (capResp.ok) {
                            transcriptText = await capResp.text();
                        }
                    } catch (err) {
                        console.warn(`Failed fetching caption for ${item.lectureTitle}:`, err);
                    }
                }
            } else if (item.asset.asset_type === "Article" && item.asset.body) {
                transcriptText = item.asset.body;
            }

            if (transcriptText) {
                successfulTranscripts++;
                if (zip) {
                    zip.folder(item.section).file(safeFileName, transcriptText);
                }
                item.sectionObj.lectures.push({
                    lecture_number: item.lectureIndex,
                    lecture_title: item.lectureTitle,
                    has_transcript: true,
                    raw_content: transcriptText
                });
            } else {
                item.sectionObj.lectures.push({
                    lecture_number: item.lectureIndex,
                    lecture_title: item.lectureTitle,
                    has_transcript: false,
                    raw_content: ""
                });
            }

            processedCount++;
            ui.updateProgress(
                processedCount,
                lecturesToDownload.length,
                `[${processedCount}/${lecturesToDownload.length}] ${transcriptText ? "✓" : "⚠ (No caption)"} ${item.lectureTitle}`
            );

            // Small delay to prevent network flood
            if (i % 5 === 0) await new Promise(r => setTimeout(r, 100));
        }

        // 8. Trigger Automatic File Download
        ui.updateProgress(lecturesToDownload.length, lecturesToDownload.length, "Packaging files...");

        if (zip && successfulTranscripts > 0) {
            // Also include all_transcripts.json inside the zip for convenience
            zip.file("udemy_all_transcripts.json", JSON.stringify(fullJsonDump, null, 2));

            const blob = await zip.generateAsync({ type: "blob" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = "udemy_course_transcripts.zip";
            document.body.appendChild(a);
            a.click();
            a.remove();
        } else {
            // Fallback: Download unified JSON file
            const blob = new Blob([JSON.stringify(fullJsonDump, null, 2)], { type: "application/json" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = "udemy_all_transcripts.json";
            document.body.appendChild(a);
            a.click();
            a.remove();
        }

        ui.setComplete(successfulTranscripts);
        console.log("%c[Udemy Transcript Extractor]%c Completed! Total Transcripts Downloaded: " + successfulTranscripts, "color: #00ff88; font-weight: bold;", "color: white;");

    } catch (err) {
        console.error("[Udemy Transcript Extractor Error]:", err);
        const log = document.getElementById("ud-log");
        if (log) {
            log.innerHTML += `<div style="color: #ff4d4d; font-weight: bold; margin-top: 5px;">❌ Error: ${err.message}</div>`;
        }
    }
})();
