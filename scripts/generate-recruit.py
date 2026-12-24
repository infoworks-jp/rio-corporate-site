"""Generate static, crawlable recruitment pages from reviewed employer copy.

Keep datePosted as the ORIGINAL source date, never the regeneration date.
Retain ended jobs with status="closed" so every public surface can show the same state.
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://rio-works.com'
REVIEWED = '2026-11-09'
JOBS = json.loads((ROOT / 'recruit/jobs.json').read_text())
OPEN_JOBS = [job for job in JOBS if job.get('status') != 'closed']
NO_OPEN_JOBS = '現在、吏央サイトで募集中の求人はありません。'
esc = html.escape

def js_string(value):
    return json.dumps(value, ensure_ascii=False).replace('</', '<\\/')

def head(title, description, path, schema=None):
    hero_assets = '<link rel="stylesheet" href="/recruit/sakura.css?v=20261029-1"><script defer src="/recruit/sakura.js?v=20261029-1"></script>' if path == '/recruit/' else ''
    structured = '' if schema is None else '<script type="application/ld+json">' + json.dumps(schema, ensure_ascii=False).replace('<', '\\u003c') + '</script>'
    return f'''<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{esc(title)}</title><meta name="description" content="{esc(description, quote=True)}">
<meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="{BASE}{path}">
<link rel="icon" href="/favicon.ico?v=20260915-brush"><link rel="stylesheet" href="/recruit/jobs.css?v=20260920-jobs1"><link rel="stylesheet" href="/work-guide/work-guide.css?v=20261028-1"><meta name="theme-color" content="#eee8dc">
<meta property="og:type" content="website"><meta property="og:locale" content="ja_JP"><meta property="og:site_name" content="株式会社吏央"><meta property="og:title" content="{esc(title, quote=True)}"><meta property="og:description" content="{esc(description, quote=True)}"><meta property="og:url" content="{BASE}{path}">
{hero_assets}{structured}<script defer src="/site-analytics.js?v=20261207-clicks" data-ga-id="G-M9QWNNZ4NS" data-ga-hosts="rio-works.com,www.rio-works.com"></script></head><body><a class="skip-link" href="#main">本文へ進む</a>
<header class="masthead"><a class="brand" href="/"><b>株式会社 吏央<span class="seal-dot" aria-hidden="true">●</span></b><span>RIO CO., LTD.</span></a><nav aria-label="サイト案内"><a href="/recruit/">採用情報</a><a href="/sapporo/">札幌本社</a><a href="/yokohama/">横浜支店</a></nav></header>'''

FOOT = '<footer class="wrap"><div><b>株式会社 吏央</b><span>RIO CO., LTD.</span></div><nav aria-label="フッター"><a href="/">公式ホームページ</a><a href="/recruit/">募集一覧</a><a href="/#contact">お問い合わせ</a></nav></footer><script src="/portfolio-return.js?v=1" defer></script></body></html>\n'

def wage(job):
    label = '月給' if job.get('salaryUnit') == 'MONTH' else '日給'
    maximum = f'{job["salaryMax"]:,}円' if job.get('salaryMax') is not None else ''
    return f'{label}{job["salaryMin"]:,}円～{maximum}'

def publication_status(job):
    if job.get('status') == 'closed':
        return '募集終了（当サイト）｜Airワーク有料広告の配信終了' if job.get('airworkAdId') else '募集終了（当サイト）'
    if job.get('airworkAdId'):
        if job.get('airworkAdStartsOn') and job.get('validThrough'):
            start = job['airworkAdStartsOn'].replace('-', '/')
            end = job['validThrough'][:10].replace('-', '/')
            return f'募集中｜Airワーク有料広告 {job["airworkAdId"]}｜配信期間 {start}〜{end}'
        label = f'Airワーク有料掲載中｜広告番号 {job["airworkAdId"]}'
        if job.get('validThrough'):
            label += '｜' + job['validThrough'][:10].replace('-', '/') + 'まで'
        return label
    return '募集中'

def actions(job):
    if job.get('status') == 'closed':
        return f'<div class="actions"><span class="button" aria-disabled="true">募集終了（当サイト）</span><a class="text-link" href="tel:{job["phone"].replace("-", "")}">今後の募集を電話で確認 {job["phone"]}</a></div>'
    return f'<div class="actions"><a class="button" href="{esc(job["applyUrl"], quote=True)}" target="_blank" rel="noopener noreferrer">{esc(job.get("applyLabel", "Indeedで募集要項・応募先を確認 ↗"))}</a><a class="text-link" href="tel:{job["phone"].replace("-", "")}">電話で応募・相談 {job["phone"]}</a></div>'

for job in JOBS:
    path = '/recruit/' + job['slug'] + '/'
    title = f'{job["title"]}の求人｜{job["office"]}｜株式会社吏央'
    closed = job.get('status') == 'closed'
    intro = '当サイトでの募集は終了しました。以下は掲載時の条件です。' if closed else job['intro']
    description = f'株式会社吏央 {job["office"]}の{job["title"]}。当サイトでの募集は終了しました。' if closed else f'株式会社吏央 {job["office"]}の正社員募集。{wage(job)}。{intro}'
    guide_anchor = 'dismantle' if 'sapporo' in job['slug'] else 'earthworks'
    guide_label = '解体' if guide_anchor == 'dismantle' else '土工・とび・仮設'
    sections = ''
    for section in job['sections']:
        if closed and section['title'] == '応募・選考':
            continue
        sections += '<section class="job-section"><h2>' + esc(section['title']) + '</h2>' + ''.join('<p>' + esc(p) + '</p>' for p in section['paragraphs'])
        if section['title'] == '仕事内容' and job.get('category') != 'office':
            sections += f'<aside class="work-guide-note" aria-label="イラストで仕事を知る"><p>仕事のイメージを、イラストで。</p><a class="text-link" href="/work-guide/#{guide_anchor}">{guide_label}の仕事を見る →</a><a class="text-link" href="/work-guide/#first-steps">入社して最初にすることを見る →</a></aside>'
        sections += '</section>'
    # Same employer text is visible on the page and in JobPosting.description.
    schema_description = '<p>雇用主：株式会社吏央。雇用形態：正社員。</p>' + ''.join('<p>' + esc(s['title']) + '</p>' + ''.join('<p>' + esc(p) + '</p>' for p in s['paragraphs']) for s in job['sections'])
    schema = {
        '@context': 'https://schema.org', '@type': 'JobPosting',
        '@id': BASE + path + '#job', 'url': BASE + path,
        'title': job['title'], 'description': schema_description,
        'datePosted': job['datePosted'], 'employmentType': 'FULL_TIME',
        'identifier': {'@type': 'PropertyValue', 'name': '株式会社吏央', 'value': job['identifier']},
        'hiringOrganization': {'@type': 'Organization', 'name': '株式会社吏央', 'sameAs': BASE + '/', 'logo': BASE + '/assets/site/rio-hero-logo.png'},
        'jobLocation': {'@type': 'Place', 'name': '株式会社吏央 ' + job['office'], 'address': {'@type': 'PostalAddress', 'addressCountry': 'JP', 'addressRegion': job['region'], 'addressLocality': job['locality'], 'streetAddress': job['street'], 'postalCode': job['postalCode']}},
        'baseSalary': {'@type': 'MonetaryAmount', 'currency': 'JPY', 'value': {'@type': 'QuantitativeValue', 'minValue': job['salaryMin'], **({'maxValue': job['salaryMax']} if job.get('salaryMax') is not None else {}), 'unitText': job.get('salaryUnit', 'DAY')}},
        'educationRequirements': 'no requirements',
    }
    if closed:
        schema = None
    expiry = ''
    if job.get('validThrough') and schema is not None:
        schema['validThrough'] = job['validThrough']
        expiry = '｜紹介期限：' + job['validThrough'][:10].replace('-', '/')
    elif closed and job.get('closedAt'):
        expiry = '｜掲載終了：' + job['closedAt'][:10].replace('-', '/')
    reviewed = job.get('reviewed', REVIEWED)
    dates = f'{job.get("dateLabel", "元求人の掲載開始")}：{job["datePosted"].replace("-", "/")} {expiry}｜内容確認：{reviewed.replace("-", "/")}'
    page = head(title, description, path, schema) + f'''<main class="wrap job-main" id="main">
<nav class="breadcrumbs" aria-label="パンくずリスト"><a href="/">ホーム</a><span>/</span><a href="/recruit/">採用情報</a><span>/</span><span aria-current="page">{esc(job['office'])}・{esc(job['title'])}</span></nav>
<div class="job-hero"><div><p class="eyebrow">{esc(job['office'])} ／ 正社員</p><h1>{esc(job['title'])}</h1><p class="job-status">{esc(publication_status(job))}</p><p class="job-salary">{wage(job)}</p><p class="job-intro">{esc(intro)}</p><p class="job-dates">{dates}</p>{actions(job)}</div><img src="/assets/site/{job['photo']}" alt="株式会社吏央 {job['office']}" width="449" height="323"></div>
<div class="job-sections">{sections}</div><section class="apply-box" id="apply"><h2>{'募集終了' if closed else '応募・お問い合わせ'}</h2><p>株式会社吏央 {esc(job['office'])} 採用窓口</p>{actions(job)}<p>{'今後の募集は採用窓口へご確認ください。' if closed else esc(job.get('contactNote', '勤務開始日や寮についてもご相談ください。'))}</p></section>
{'' if closed else f'<p class="job-note"><a class="source-link" href="{esc(job["source"], quote=True)}" target="_blank" rel="noopener noreferrer">掲載中の元の募集要項を確認する ↗</a>。募集状況や個別の条件は、応募時に採用窓口へご確認ください。</p>'}</main>''' + FOOT
    output = ROOT / path.strip('/') / 'index.html'
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(page)

cards = ''
for job in JOBS:
    closed = job.get('status') == 'closed'
    card_label = '終了した募集の詳細を見る →' if closed else '募集要項・応募方法を見る →'
    intro = '掲載時の仕事内容や条件をご確認いただけます。' if closed else job['intro']
    cards += f'''<article class="job-card"><p class="eyebrow">{job['office']} ／ 正社員</p><a href="/recruit/{job['slug']}/"><h2>{esc(job['title'])}</h2></a><p class="job-status">{esc(publication_status(job))}</p><p class="job-salary">{wage(job)}</p><p>{esc(intro)}</p><div class="actions"><a class="button" href="/recruit/{job['slug']}/">{card_label}</a></div></article>'''
has_open_office_job = any(job.get('category') == 'office' for job in OPEN_JOBS)
listing_lead = ('現場の仕事と、横浜支店の事務を募集しています。'
                if has_open_office_job else '札幌・横浜の採用情報をご案内します。')
listing_description = '株式会社吏央の札幌・横浜の求人一覧。各職種の募集状況、給与、仕事内容、勤務地をご確認いただけます。'
listing_button = '募集を見る' if OPEN_JOBS else '求人情報を見る'
listing_intro = ('仕事内容や給与は、下の募集から確認できます。寮や勤務開始時期については、各拠点へお電話ください。'
                 if OPEN_JOBS else NO_OPEN_JOBS + ' 以下は過去の求人情報です。今後の募集は各拠点へご確認ください。')
listing = head('採用情報・求人一覧｜札幌・横浜｜株式会社吏央', listing_description, '/recruit/')
listing += f'''<main id="main">
<section class="sakura-hero" aria-labelledby="recruit-title">
<div class="sakura-scenery" aria-hidden="true"><img class="sakura-poster" src="/assets/recruit/glass-hand-hd-poster.jpg" alt="" width="1920" height="1120" fetchpriority="high"><video class="sakura-video" data-src="/assets/recruit/glass-hand-hd.mp4" poster="/assets/recruit/glass-hand-hd-poster.jpg" width="1920" height="1120" muted loop playsinline preload="none" tabindex="-1" disablepictureinpicture></video></div>
<div class="sakura-copy"><p class="sakura-kicker">株式会社 吏央 <span>RECRUIT</span></p><h1 id="recruit-title">未経験の方には、<br>作業を<span class="sakura-highlight">一つずつ</span>教えます。</h1><p class="sakura-lead">{listing_lead}</p><a class="sakura-cta" href="#open-positions">{listing_button} <span aria-hidden="true">↓</span></a></div>
<button class="sakura-motion" type="button" aria-pressed="false" hidden>動きを止める</button><span class="sakura-caption" aria-hidden="true">札幌・横浜の採用情報</span>
</section>
<div class="wrap job-main" id="open-positions"><nav class="breadcrumbs" aria-label="パンくずリスト"><a href="/">ホーム</a><span>/</span><span aria-current="page">採用情報</span></nav><p class="eyebrow">株式会社吏央 ／ 札幌・横浜</p><h2 class="recruit-list-title">採用情報</h2><p class="job-intro">{listing_intro}</p><aside class="work-guide-note work-guide-intro"><p class="eyebrow">はじめての方へ</p><h2>どんな仕事か、まずは見てみよう。</h2><p>解体・土工・とびの仕事と、入社して最初にすることをイラストで紹介します。</p><a class="text-link" href="/work-guide/">イラストでわかる 吏央の仕事 →</a></aside><div class="job-list">{cards}</div><p class="job-note">募集状況は各求人カードと詳細ページに表示しています。詳しい条件は各ページからご確認ください。</p></div></main>''' + FOOT
(ROOT / 'recruit/index.html').write_text(listing)

# Keep the homepage recruitment links in sync with the same job source.
homepage_path = ROOT / 'index.html'
homepage = homepage_path.read_text()
homepage_links = ''.join(
    f'<a href="recruit/{job["slug"]}/"><span class="arm-job-name">{esc(job["office"])}｜{esc(job["title"])}</span><strong class="arm-job-pay">{wage(job)}</strong> <span aria-hidden="true">→</span></a>'
    for job in OPEN_JOBS
) + '<a href="recruit/">求人一覧 <span>→</span></a>'
homepage, replacements = re.subn(
    r'<!-- RECRUIT_LINKS_START -->.*?<!-- RECRUIT_LINKS_END -->',
    '<!-- RECRUIT_LINKS_START -->' + homepage_links + '<!-- RECRUIT_LINKS_END -->',
    homepage,
    count=1,
    flags=re.DOTALL,
)
if replacements != 1:
    raise RuntimeError('Homepage recruitment link markers are missing or duplicated.')
homepage_status = '現在の募集状況は求人一覧をご確認ください。' if OPEN_JOBS else NO_OPEN_JOBS
homepage, replacements = re.subn(
    r'<!-- RECRUIT_STATUS_START -->.*?<!-- RECRUIT_STATUS_END -->',
    '<!-- RECRUIT_STATUS_START -->' + homepage_status + '<!-- RECRUIT_STATUS_END -->',
    homepage,
    flags=re.DOTALL,
)
if replacements != 2:
    raise RuntimeError('Expected homepage recruitment status markers for desktop and mobile.')
homepage_path.write_text(homepage)

# The site chat consumes the same reviewed job source as the public pages.
# This prevents manually maintained chat answers from drifting out of date.
chat_jobs = []
for job in JOBS:
    chat_jobs.append({
        'slug': job['slug'],
        'title': job['title'],
        'airworkTitle': job.get('airworkTitle', job['title']),
        'office': job['office'],
        'salary': wage(job),
        'trialConditions': next((section['paragraphs'] for section in job['sections'] if section['title'].startswith('試用')), []),
        'intro': job['intro'],
        'validThrough': job.get('validThrough'),
        'airworkAdId': job.get('airworkAdId'),
        **({'airworkAdStartsOn': job['airworkAdStartsOn']} if job.get('airworkAdStartsOn') else {}),
        'airworkJobId': job.get('airworkJobId'),
        'reviewed': job.get('reviewed', REVIEWED),
        'status': job.get('status', 'open'),
        'closedAt': job.get('closedAt'),
        'url': '/recruit/' + job['slug'] + '/',
    })
(ROOT / 'ai/rio-jobs.generated.js').write_text(
    '// Generated by scripts/generate-recruit.py from recruit/jobs.json. Do not edit by hand.\n'
    + 'export default ' + js_string(chat_jobs) + ';\n'
)
print('Generated homepage links, recruitment index,', len(JOBS), 'job detail pages, and AI chat job data.')


# Preserve old bookmarked/search URLs without duplicate or stale JobPosting data.
for job in JOBS:
    for legacy_slug in job.get('legacySlugs', []):
        destination = '/recruit/' + job['slug'] + '/'
        redirect = f'''<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>札幌の求人情報｜株式会社吏央</title><link rel="canonical" href="{BASE}{destination}"><meta http-equiv="refresh" content="0;url={destination}"></head><body><main><h1>札幌の求人情報</h1><p>このページは移動しました。</p><a href="{destination}">札幌の解体工の求人情報を見る</a></main></body></html>\n'''
        output = ROOT / 'recruit' / legacy_slug / 'index.html'
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(redirect)
