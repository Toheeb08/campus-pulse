
import os
import re
import time
import psycopg2
from psycopg2.extras import RealDictCursor
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
from datetime import datetime

# Database Connection (Uses same credentials as Prisma/App)
DATABASE_URL = os.environ.get("DATABASE_URL", "postgresql://user:password@localhost:5432/campuspulse")

# Nigerian Education Keywords for Categorization
CATEGORIES = {
    "JAMB & Admissions": ["jamb", "admission", "utme", "screening", "merit list", "supplementary", "direct entry"],
    "ASUU & Academic Staff": ["asuu", "nasu", "ssanu", "strike", "industrial action", "negotiation", "union"],
    "School Calendars": ["resumption", "semester", "calendar", "exam", "timetable", "matriculation", "convocation"],
    "Fees": ["tuition", "fees", "payment", "remita", "charges", "acceptance fee"],
    "Scholarships": ["scholarship", "bursary", "grant", "financial aid"]
}

def connect_db():
    return psycopg2.connect(DATABASE_URL, cursor_factory=RealDictCursor)

def get_category(text):
    text = text.lower()
    for cat, keywords in CATEGORIES.items():
        if any(kw in text for kw in keywords):
            return cat
    return "General News"

def extract_article_content(html):
    soup = BeautifulSoup(html, 'html.parser')
    # Remove noise
    for tag in soup(['nav', 'footer', 'header', 'aside', 'script', 'style']):
        tag.decompose()
    
    # Heuristic: Find the largest block of text
    paragraphs = soup.find_all('p')
    content = " ".join([p.get_text().strip() for p in paragraphs if len(p.get_text()) > 20])
    return content[:2000] # Cap for raw storage

def crawl_sources():
    print(f"[{datetime.now()}] Starting Ingestion Loop...")
    conn = connect_db()
    cur = conn.cursor()

    # 1. Fetch active sources
    cur.execute("SELECT s.id, s.url, i.short_name FROM sources s JOIN institutions i ON s.institution_id = i.id")
    sources = cur.fetchall()

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        for source in sources:
            print(f"Scraping {source['short_name']} via {source['url']}...")
            try:
                page.goto(source['url'], wait_until="networkidle", timeout=30000)
                
                # Extract all links that look like news articles
                links = page.eval_on_selector_all("a", "elements => elements.map(e => ({href: e.href, title: e.innerText}))")
                
                for link in links:
                    href = link['href']
                    title = link['title'].strip()

                    if not href or len(title) < 10 or source['short_name'].lower() not in href.lower():
                        continue

                    # 2. Deduplication check
                    cur.execute("SELECT id FROM raw_items WHERE url = %s", (href,))
                    if cur.fetchone():
                        continue

                    # 3. Visit individual article for content extraction
                    print(f"Found new item: {title}")
                    sub_page = browser.new_page()
                    sub_page.goto(href, wait_until="domcontentloaded")
                    html = sub_page.content()
                    content = extract_article_content(html)
                    category = get_category(f"{title} {content}")
                    sub_page.close()

                    # 4. Save to raw_items
                    cur.execute(
                        "INSERT INTO raw_items (source_id, title, raw_html, url, status) VALUES (%s, %s, %s, %s, 'PENDING')",
                        (source['id'], title, content, href)
                    )
                    conn.commit()
            
            except Exception as e:
                print(f"Error crawling {source['url']}: {e}")
                conn.rollback()

        browser.close()
    cur.close()
    conn.close()

if __name__ == "__main__":
    while True:
        crawl_sources()
        print("Cooling down for 10 minutes...")
        time.sleep(600) # Poll every 10 minutes
