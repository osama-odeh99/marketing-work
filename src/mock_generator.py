"""
Mock Subtitle Generator for Digital Marketing Strategy Course.
Creates realistic WebVTT (.vtt) and SubRip (.srt) files for testing the full ETL pipeline.
"""
from pathlib import Path
from typing import Dict, List


class MockDataGenerator:
    """Generates realistic sample subtitle files covering all required domain areas and filter edge cases."""

    def __init__(self, base_dir: Path = Path("data/raw_subtitles")):
        self.base_dir = base_dir

    def generate_all(self) -> List[Path]:
        """Creates sample files across marketing frameworks and technical exclusion cases."""
        self.base_dir.mkdir(parents=True, exist_ok=True)
        created_files = []

        samples = self._get_sample_data()
        for folder_name, files in samples.items():
            folder_path = self.base_dir / folder_name
            folder_path.mkdir(parents=True, exist_ok=True)

            for file_name, content in files.items():
                file_path = folder_path / file_name
                file_path.write_text(content, encoding="utf-8")
                created_files.append(file_path)

        return created_files

    def _get_sample_data(self) -> Dict[str, Dict[str, str]]:
        return {
            "Section 01 - Core Strategy & Foundations": {
                "01 - Digital Marketing Strategy Framework.vtt": """WEBVTT
Kind: captions
Language: en

00:00:01.200 --> 00:00:04.500
<v Instructor>Welcome back to this lecture!</v> In this video, we are going to talk about

00:00:04.510 --> 00:00:08.200
the fundamental 3-pillar digital marketing strategy framework that drives sustainable revenue.

00:00:08.210 --> 00:00:12.800
Um, you know, most businesses fail because they treat marketing as isolated tactics

00:00:12.810 --> 00:00:16.900
rather than an integrated conversion ecosystem. So basically, here is our core blueprint:

00:00:16.910 --> 00:00:21.400
Pillar 1 is Targeted Traffic Acquisition through high-intent paid channels and SEO.

00:00:21.410 --> 00:00:26.100
Pillar 2 is High-Converting Funnel Architecture that captures leads and overcomes objections.

00:00:26.110 --> 00:00:30.900
Pillar 3 is Lifetime Value Maximization through automated email sequences and upsells.

00:00:30.910 --> 00:00:35.000
When these three components align, your Customer Acquisition Cost drops significantly.

00:00:35.010 --> 00:00:39.000
See you in the next video! Thanks for watching.
"""
            },
            "Section 02 - WordPress Technical Setup": {
                "02 - Installing WordPress and Database on cPanel.srt": """1
00:00:01,000 --> 00:00:03,500
In this tutorial, we will look at how to install WordPress.

2
00:00:03,510 --> 00:00:07,000
First, log in to your cPanel hosting dashboard using your username and password.

3
00:00:07,010 --> 00:00:11,500
Scroll down to the MySQL Database Wizard and create a new database called wp_database.

4
00:00:11,510 --> 00:00:15,800
Next, create a database user and assign full privileges. Now open phpMyAdmin.

5
00:00:15,810 --> 00:00:20,000
Download the latest WordPress zip file from wordpress.org and upload it via FileZilla FTP.

6
00:00:20,010 --> 00:00:24,000
Edit the wp-config.php file with your database name, user, and password settings.
""",
                "03 - Configuring PHP Settings and Nameservers.vtt": """WEBVTT

00:00:01.000 --> 00:00:04.000
Hello and welcome. In this video, we'll configure PHP settings and domain DNS.

00:00:04.010 --> 00:00:08.500
To point your GoDaddy domain to your web host, update the nameservers to ns1.hostgator.com.

00:00:08.510 --> 00:00:13.000
Wait 24 hours for DNS propagation to complete. Then open php.ini to increase memory limit.
"""
            },
            "Section 03 - Conversion Funnels & Landing Pages": {
                "04 - The High-Converting Landing Page Blueprint.vtt": """WEBVTT

00:00:01.000 --> 00:00:05.000
Let's break down the High-Converting Landing Page Blueprint used by 7-figure brands.

00:00:05.010 --> 00:00:09.500
A high-converting landing page is built on five strict psychological tiers:

00:00:09.510 --> 00:00:14.200
Step 1: The Above-the-Fold Hero Section containing a magnetic transformation headline,

00:00:14.210 --> 00:00:18.900
a crystal-clear subheadline, social proof trust badges, and a high-contrast primary CTA button.

00:00:18.910 --> 00:00:23.600
Step 2: The Problem-Agitation Block illustrating the cost of inaction and core user pain points.

00:00:23.610 --> 00:00:28.400
Step 3: The Offer Stack and Mechanism detailing the exact deliverables and unique value proposition.

00:00:28.410 --> 00:00:33.200
Step 4: Social Proof Proof-Stacking including video testimonials, case studies, and quantifiable data.

00:00:33.210 --> 00:00:38.000
Step 5: Risk Reversal Guarantee and FAQ section addressing all primary objections before checkout.

00:00:38.010 --> 00:00:43.000
By maintaining visual hierarchy and eliminating menu navigation leaks, conversion rate jumps by 40%.
"""
            },
            "Section 04 - Direct Response Copywriting": {
                "05 - The AIDA and PAS Copywriting Formulas.vtt": """WEBVTT

00:00:01.000 --> 00:00:05.000
Mastering direct response copywriting requires mastering two timeless frameworks: AIDA and PAS.

00:00:05.010 --> 00:00:10.000
The PAS Framework (Problem, Agitate, Solution) is the most reliable formula for cold traffic ads:

00:00:10.010 --> 00:00:14.800
- Problem: Call out the specific, burning frustration your ideal customer experiences today.
- Agitate: Intensify the emotional stakes and long-term consequences of leaving the problem unsolved.
- Solution: Present your product as the only logical, frictionless bridge to their desired outcome.

00:00:14.810 --> 00:00:19.500
The AIDA Model (Attention, Interest, Desire, Action) governs long-form sales pages and emails:
- Attention: Stop the scroll with a curiosity-driven or contrarian headline.
- Interest: Hook them with an engaging story or shocking industry insight.
- Desire: Paint a vivid picture of the after-state using sensory bullet points.
- Action: Direct the reader to take a single, urgent action with zero ambiguity.
"""
            },
            "Section 05 - Meta & Facebook Ads Mastery": {
                "06 - Meta Ads Campaign Architecture and ROAS.vtt": """WEBVTT

00:00:01.000 --> 00:00:05.000
In this lecture, we build a scalable Meta Ads campaign structure designed to achieve 4x+ ROAS.

00:00:05.010 --> 00:00:09.500
We deploy the 3-Tier Campaign Hierarchy:
Tier 1 is Top of Funnel (TOF) Prospecting using Advantage+ Shopping Campaigns (ASC) and Broad Targeting.

00:00:09.510 --> 00:00:14.500
Let Meta's machine learning algorithm find buyers based purely on creative differentiation.
Test 3-5 distinct creative angles per ad set: User Generated Content (UGC), Founder Story, and Problem/Solution.

00:00:14.510 --> 00:00:19.500
Tier 2 is Middle of Funnel (MOF) Engagement targeting 30-day video viewers and Instagram profile engagers.
Tier 3 is Bottom of Funnel (BOF) Dynamic Product Retargeting for 7-day abandoned carts.

00:00:19.510 --> 00:00:24.000
Monitor Cost Per Acquisition (CPA), Outbound Click-Through Rate (CTR), and Thumb-Stop Ratio (3-sec views / Impressions).
"""
            },
            "Section 06 - Google Ads & Search Intent": {
                "07 - High-Intent Search Ads and Bidding Strategies.srt": """1
00:00:01,000 --> 00:00:05,000
Google Search Ads succeed or fail on understanding commercial search intent and keyword match mechanics.

2
00:00:05,010 --> 00:00:10,000
Here is the Golden Rule of Keyword Intent: Separate Informational queries from Transactional queries.

3
00:00:10,010 --> 00:00:15,000
Only bid on high-intent transactional modifiers like 'hire', 'buy', 'pricing', 'best platform for', or 'service near me'.

4
00:00:15,010 --> 00:00:20,000
Use Phrase Match and Exact Match clusters to prevent budget bleed, and continuously populate your Negative Keyword list.

5
00:00:20,010 --> 00:00:25,000
For bidding, begin with Maximize Clicks to gather conversion volume, then transition to Target CPA (tCPA) or Target ROAS (tROAS).
"""
            },
            "Section 07 - SEO & Algorithm Optimization": {
                "08 - Technical SEO and Search Console Indexing.vtt": """WEBVTT

00:00:01.000 --> 00:00:05.000
Search Engine Optimization is dominated by three algorithm pillars: Technical Crawlability, On-Page Relevance, and Authority.

00:00:05.010 --> 00:00:10.000
The Technical SEO Checklist:
1. Ensure XML sitemaps are submitted directly in Google Search Console and returning 200 HTTP status.
2. Optimize Core Web Vitals: Largest Contentful Paint (LCP) under 2.5s and Interaction to Next Paint (INP) under 200ms.
3. Establish a semantic heading structure: Exactly one H1 tag per page, followed by H2 and H3 keyword clusters.

00:00:10.010 --> 00:00:15.000
For On-Page SEO, match search intent by answering user queries within the first 100 words and optimizing title tags with high-CTR power words.
"""
            },
            "Section 08 - GA4 Analytics & Attribution": {
                "09 - GA4 Conversion Tracking and Funnel Drop-off.vtt": """WEBVTT

00:00:01.000 --> 00:00:05.000
Google Analytics 4 (GA4) utilizes an event-based data model rather than the legacy session model.

00:00:05.010 --> 00:00:10.000
To establish accurate conversion attribution:
First, implement standard UTM parameter taxonomy: utm_source, utm_medium, utm_campaign, utm_content, and utm_term.
Second, configure custom key conversion events: 'generate_lead', 'begin_checkout', and 'purchase'.
Third, build Funnel Exploration reports to pinpoint exact step-by-step drop-off percentages between landing page view and final checkout.
"""
            },
            "Section 09 - AI Marketing & Midjourney": {
                "10 - Midjourney Commercial Ad Creative Prompt Framework.vtt": """WEBVTT

00:00:01.000 --> 00:00:05.000
Creating photorealistic commercial ad creatives in Midjourney requires a structured 5-part prompt formula:

00:00:05.010 --> 00:00:10.000
The Midjourney Marketing Prompt Formula:
[Subject & Core Product] + [Action & Environment Context] + [Lighting & Color Palette] + [Camera Gear & Shot Angle] + [Midjourney Parameters]

00:00:10.010 --> 00:00:15.000
Example High-Converting Creative Prompt:
'A sleek matte black energy drink bottle sitting on an icy wet stone surface in an urban gym, dramatic neon rim lighting, splash of water droplets, shot on Hasselblad H6D-100c, 85mm lens, f/2.8, hyper-realistic, commercial advertising photography --ar 16:9 --v 6.0 --style raw'

00:00:15.010 --> 00:00:20.000
Use parameter '--ar 9:16' for Instagram Stories and Reels ads, and '--ar 1:1' for Facebook feed carousels.
"""
            }
        }
