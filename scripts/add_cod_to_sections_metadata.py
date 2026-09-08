import json
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
META_PATH = BASE_DIR / "data" / "sections_metadata.json"
SECTIONS_DIR = BASE_DIR / "sections" / "السلسلة المتكاملة للتجارة الالكترونية والدفع عند الاستلام"

COD_ITEMS = [
    {
        "id": "COD_01",
        "title": "كورس الكوبي رايتنج للتجارة الالكترونية والدروبشيبنج",
        "course": "السلسلة المتكاملة للتجارة الالكترونية (COD)",
        "total_lectures": 1,
        "category": "Copywriting",
        "lectures": [{"number": 1, "title": "مبادئ الكوبي رايتنج وسيكولوجية الشراء ونموذج موزع الهواء ومسند الظهر"}],
        "summary_preview": "كورس الكوبي رايتنج العملي للتجارة الالكترونية والدروبشيبنج ونظام الدفع عند الاستلام.",
        "file_name": "S03_L01_كورس الكوبي رايتنج - copywriting للتجارة الالكترونية والدروبشيبنج (2024).txt",
        "relative_path": "السلسلة المتكاملة للتجارة الالكترونية والدفع عند الاستلام/S03_L01_كورس الكوبي رايتنج - copywriting للتجارة الالكترونية والدروبشيبنج (2024).txt"
    },
    {
        "id": "COD_02",
        "title": "كورس معايير واختيار المنتج الرابح (Winning Product)",
        "course": "السلسلة المتكاملة للتجارة الالكترونية (COD)",
        "total_lectures": 1,
        "category": "Product & Pricing",
        "lectures": [{"number": 2, "title": "معايير المنتج الرابح وكيفية التحقق من حجم الطلب والمنافسة"}],
        "summary_preview": "كيفية اختيار المنتج الرابح في التجارة الالكترونية والدروبشيبنج.",
        "file_name": "S03_L02_كورس المنتج الرابح في التجارة الالكترونية والدروبشيبنج كامل (2024).txt",
        "relative_path": "السلسلة المتكاملة للتجارة الالكترونية والدفع عند الاستلام/S03_L02_كورس المنتج الرابح في التجارة الالكترونية والدروبشيبنج كامل (2024).txt"
    },
    {
        "id": "COD_03",
        "title": "كورس صناعة الفيديو البيعي والاسكربتات الإعلانية (VSL)",
        "course": "السلسلة المتكاملة للتجارة الالكترونية (COD)",
        "total_lectures": 1,
        "category": "Copywriting",
        "lectures": [{"number": 3, "title": "صناعة الفيديو الإعلاني البيعي، الخطاف البصري، وهندسة الاسكربت"}],
        "summary_preview": "صناعة الفيديوهات الإعلانية البيعية للتجارة الإلكترونية والدروبشيبنج.",
        "file_name": "S03_L03_كورس صناعة الفيديو البيعي للتجارة الالكترونية والدروبشيبنج كامل (2024).txt",
        "relative_path": "السلسلة المتكاملة للتجارة الالكترونية والدفع عند الاستلام/S03_L03_كورس صناعة الفيديو البيعي للتجارة الالكترونية والدروبشيبنج كامل (2024).txt"
    },
    {
        "id": "COD_04",
        "title": "كورس تصميم المتجر وصفحات الهبوط عالية التحويل (Easy Orders)",
        "course": "السلسلة المتكاملة للتجارة الالكترونية (COD)",
        "total_lectures": 1,
        "category": "Conversion & Funnels",
        "lectures": [{"number": 4, "title": "بناء متجر إلكتروني وصفحات هبوط بنظام الدفع عند الاستلام على منصة ايزي اوردرز"}],
        "summary_preview": "تصميم المتجر وصفحات الهبوط البيعية ومسارات الطلب السريع.",
        "file_name": "S03_L04_كورس انشاء متجر الكتروني مجاني 2024 - تصميم متجر علي منصة ايزي اوردرز.txt",
        "relative_path": "السلسلة المتكاملة للتجارة الالكترونية والدفع عند الاستلام/S03_L04_كورس انشاء متجر الكتروني مجاني 2024 - تصميم متجر علي منصة ايزي اوردرز.txt"
    },
    {
        "id": "COD_05",
        "title": "كورس إعلانات فيسبوك وإنستجرام (المستوى المبتدئ)",
        "course": "السلسلة المتكاملة للتجارة الالكترونية (COD)",
        "total_lectures": 1,
        "category": "Meta Ads",
        "lectures": [{"number": 5, "title": "أساسيات إطلاق الحملات الإعلانية الممولة على ميتا واستهداف الجماهير"}],
        "summary_preview": "كورس إعلانات فيسبوك وإنستجرام المستوى المبتدئ.",
        "file_name": "S03_L05_كورس اعلانات فيس بوك وانستجرام المستوي المبتدئ مجانا (2024).txt",
        "relative_path": "السلسلة المتكاملة للتجارة الالكترونية والدفع عند الاستلام/S03_L05_كورس اعلانات فيس بوك وانستجرام المستوي المبتدئ مجانا (2024).txt"
    },
    {
        "id": "COD_06",
        "title": "كورس إعلانات فيسبوك المتقدم وتكبير الحملات (Scaling)",
        "course": "السلسلة المتكاملة للتجارة الالكترونية (COD)",
        "total_lectures": 1,
        "category": "Meta Ads",
        "lectures": [{"number": 6, "title": "استراتيجيات التوسع وتكبير الميزانيات Scaling وتحسين CPA و ROAS"}],
        "summary_preview": "إعلانات فيسبوك المتقدمة، CBO، الزوايا الإعلانية ومضاعفة المبيعات.",
        "file_name": "S03_L06_كورس اعلانات فيسبوك وانستجرام المستوي المتقدم مجانا (2024).txt",
        "relative_path": "السلسلة المتكاملة للتجارة الالكترونية والدفع عند الاستلام/S03_L06_كورس اعلانات فيسبوك وانستجرام المستوي المتقدم مجانا (2024).txt"
    },
    {
        "id": "COD_07",
        "title": "كورس إدارة عمليات التجارة والتأكيد والشحن (Ecommerce Operations)",
        "course": "السلسلة المتكاملة للتجارة الالكترونية (COD)",
        "total_lectures": 1,
        "category": "Financial & Operations",
        "lectures": [{"number": 7, "title": "إدارة العمليات، تأكيد الطلبات هاتفياً، شركات الشحن، ورفع نسبة التوصيل"}],
        "summary_preview": "إدارة عمليات التجارة الالكترونية، الكول سنتر، شركات الشحن، والكاش فلو.",
        "file_name": "S03_L07_كورس ادارة عمليات التجارة الالكترونية - ecommerce operation كامل (2024).txt",
        "relative_path": "السلسلة المتكاملة للتجارة الالكترونية والدفع عند الاستلام/S03_L07_كورس ادارة عمليات التجارة الالكترونية - ecommerce operation كامل (2024).txt"
    }
]

def main():
    if not META_PATH.exists():
        data = []
    else:
        data = json.loads(META_PATH.read_text(encoding="utf-8"))
        
    existing_ids = {item["id"] for item in data}
    added = 0
    for item in COD_ITEMS:
        if item["id"] not in existing_ids:
            data.append(item)
            added += 1
            
    META_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Successfully added {added} COD course sections to {META_PATH} (Total sections now: {len(data)})")

if __name__ == "__main__":
    main()
