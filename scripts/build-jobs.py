#!/usr/bin/env python3
"""Turns the BIM job-advert register (Excel) into jobs.json, the data behind the page "What Italian BIM employers ask for".

  python3 scripts/build-jobs.py REGISTER.xlsx --date 2026-12-24

Then run: node scripts/build-pages.js
Needs openpyxl. The register itself is not in this repository.

Counting rules (they are printed on the page, so change them in both places):
- only adverts with status "Open" or "Looks open" when they were read;
- only adverts read in the last WINDOW days before --date;
- adverts whose own publication date is more than a year before --date are left out, even if the page is still there;
- a skill counts when the cell says Required, Plus or Named. Empty or "None" means that the advert does not name it.
  "Not checked" takes the advert out of that skill's total, so each skill has its own "of N". Any other value stops the script;
- languages use the same values in the columns English and Italian. Italian counts only when the text names it, not when only the application form asks.
  "Advert written in" is English or Italian;
- recruiters' names are never written to jobs.json.
"""
import argparse, datetime as dt, json, re, sys
from pathlib import Path
import openpyxl

WINDOW = 90
MAX_AGE = 365
COUNTED = {'open', 'looks open'}
NAMED, NOT_NAMED, NOT_CHECKED = {'required', 'plus', 'named'}, {'', 'none'}, 'not checked'
# register column: (id, English, Italian, group). A column that is not in the register is left out.
SKILLS = {
    'Revit': ('revit', 'Revit', 'Revit', 'software'),
    'Navisworks': ('navisworks', 'Navisworks', 'Navisworks', 'software'),
    'Dynamo': ('dynamo', 'Dynamo', 'Dynamo', 'software'),
    'Solibri': ('solibri', 'Solibri', 'Solibri', 'software'),
    'ACC / BIM 360': ('acc', 'Autodesk Construction Cloud / BIM 360', 'Autodesk Construction Cloud / BIM 360', 'software'),
    'Civil 3D': ('civil3d', 'Civil 3D', 'Civil 3D', 'software'),
    'Tekla': ('tekla', 'Tekla', 'Tekla', 'software'),
    'AutoCAD': ('autocad', 'AutoCAD', 'AutoCAD', 'software'),
    'Python': ('python', 'Python', 'Python', 'software'),
    'Power BI': ('powerbi', 'Power BI', 'Power BI', 'software'),
    'C# / Revit API': ('pyrevit', 'C# or the Revit API', 'C# o API di Revit', 'software'),
    'SQL': ('sql', 'SQL', 'SQL', 'software'),
    'EIR / BEP / oGI / pGI': ('infodocs', 'Information documents (EIR, BEP, oGI, pGI)', 'Documenti informativi (capitolato informativo, BEP, oGI, pGI)', 'method'),
    'UNI 11337': ('uni11337', 'UNI 11337', 'UNI 11337', 'method'),
    'BIM certificate': ('certificate', 'BIM certificate', 'Certificazione BIM', 'method'),
    'ISO 19650': ('iso19650', 'ISO 19650', 'ISO 19650', 'method'),
    'Any CDE': ('cde', 'Common data environment (CDE)', 'Ambiente di condivisione dati (ACDat)', 'method'),
    'Clash detection': ('clash', 'Clash detection', 'Clash detection (interferenze)', 'method'),
    'Model checking / QA': ('qaqc', 'Model checking and quality control', 'Verifica e controllo qualità dei modelli', 'method'),
    'Company BIM standards': ('bimorg', 'Writing or updating company BIM standards', 'Definire o aggiornare gli standard BIM aziendali', 'method'),
    'IFC / openBIM': ('ifc', 'IFC or openBIM', 'IFC o openBIM', 'method'),
    'LOD / LOIN': ('loin', 'Level of detail or information need (LOD, LOIN)', 'Livello di dettaglio o di fabbisogno informativo (LOD, LOIN)', 'method'),
    'Point clouds / scan-to-BIM': ('scan2bim', 'Point clouds and laser scanning', 'Nuvole di punti e laser scanner', 'method'),
    'COBie': ('cobie', 'COBie', 'COBie', 'method'),
    'Public-works law': ('law', 'Public-works law (D.Lgs. 36/2023)', 'Codice dei contratti pubblici (D.Lgs. 36/2023)', 'method'),
    'BCF': ('bcf', 'BCF', 'BCF', 'method'),
    'Digital twin': ('twins', 'Digital twin', 'Digital twin', 'method'),
    'IDS': ('ids', 'IDS', 'IDS', 'method'),
    'CAM criteria': ('cam', 'CAM (environmental criteria)', 'CAM (criteri ambientali minimi)', 'method'),
}
NEEDED = ['Company', 'Role', 'Place', 'Published', 'Status', 'Link', 'Added', 'Discipline group', 'Region', 'Seniority', 'Minimum years']
LANGUAGE_COLUMNS = ('English', 'Italian', 'Advert written in')
DISCIPLINES = {'Architecture': 'Architettura', 'Structures': 'Strutture', 'MEP': 'Impianti (MEP)', 'Infrastructure': 'Infrastrutture', 'Construction': 'Costruzione e cantiere',
               'Information management': 'Gestione informativa', 'Multidisciplinary': 'Multidisciplinare', 'Other / not stated': 'Altro o non indicata'}
SENIORITY = {'Manager / lead': 'Manager o responsabile', 'Coordinator': 'Coordinator', 'Specialist / modeller': 'Specialist o modellatore', 'Consultant': 'Consulente', 'Internship': 'Tirocinio'}
REGIONS = {'Abruzzo': 'Abruzzo', 'Aosta Valley': "Valle d'Aosta", 'Apulia': 'Puglia', 'Basilicata': 'Basilicata', 'Calabria': 'Calabria', 'Campania': 'Campania', 'Emilia-Romagna': 'Emilia-Romagna',
           'Friuli-Venezia Giulia': 'Friuli-Venezia Giulia', 'Lazio': 'Lazio', 'Liguria': 'Liguria', 'Lombardy': 'Lombardia', 'Marche': 'Marche', 'Molise': 'Molise', 'Piedmont': 'Piemonte', 'Sardinia': 'Sardegna',
           'Sicily': 'Sicilia', 'Trentino-Alto Adige': 'Trentino-Alto Adige', 'Tuscany': 'Toscana', 'Umbria': 'Umbria', 'Veneto': 'Veneto', 'All Italy / remote': 'Tutta Italia o da remoto', 'Not stated': 'Non indicata'}


def text(v):
    return '' if v is None else str(v).strip()


def day(v, where):
    if isinstance(v, dt.datetime):
        return v.date()
    if isinstance(v, dt.date):
        return v
    try:
        return dt.date.fromisoformat(text(v)[:10])
    except ValueError:
        sys.exit(f'{where}: "Added" must be a date like 2026-12-24, found "{text(v)}"')


def too_old(published, today):
    """True when the advert's own date is known and more than MAX_AGE days ago. Dates may be 2026-05 or 2026-05-31."""
    t = published.date().isoformat() if isinstance(published, dt.datetime) else text(published)
    m = re.match(r'(\d{4})-(\d{2})(?:-(\d{2}))?', t)
    return bool(m) and (today - dt.date(int(m[1]), int(m[2]), int(m[3] or 1))).days > MAX_AGE


def count_languages(counted, head):
    """Adverts that name English, and adverts written in English that require English and never mention Italian."""
    if any(c not in head for c in LANGUAGE_COLUMNS):
        return None
    checked = []
    for r, _ in counted:
        en, it, written = (text(r[c]).lower() for c in LANGUAGE_COLUMNS)
        if any(v not in NAMED | NOT_NAMED | {NOT_CHECKED} for v in (en, it)) or written not in ('english', 'italian', NOT_CHECKED):
            sys.exit(f'Languages: values not understood: {en}, {it}, {written} ({text(r["Company"])}, {text(r["Role"])})')
        if NOT_CHECKED not in (en, it, written):
            checked.append((en, it, written))
    return {'of': len(checked), 'english': sum(en in NAMED for en, _, _ in checked),
            'englishNoItalian': sum(written == 'english' and en == 'required' and it in NOT_NAMED for en, it, written in checked)}


def tally(counted, col, labels, split=False):
    out = {}
    for i, (r, _) in enumerate(counted):
        for v in dict.fromkeys(x.strip() for x in (text(r[col]).split(';') if split else [text(r[col])])):
            if v not in labels:
                sys.exit(f'{col}: unknown value "{v}" ({text(r["Company"])}, {text(r["Role"])}). Correct the register or add it to this script with its Italian text.')
            out[v] = out.get(v, 0) + 1
    return [{'en': k, 'it': labels[k], 'n': c} for k, c in sorted(out.items(), key=lambda kv: (-kv[1], kv[0]))]


def rows(ws):
    it = ws.iter_rows(values_only=True)
    head = [text(h) for h in next(it)]
    return head, [dict(zip(head, r)) for r in it if any(text(c) for c in r)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('register')
    ap.add_argument('--date', required=True, help='date of this update, YYYY-MM-DD')
    ap.add_argument('--out', default=str(Path(__file__).resolve().parent.parent / 'jobs.json'))
    a = ap.parse_args()
    today = dt.date.fromisoformat(a.date)
    wb = openpyxl.load_workbook(a.register, read_only=True, data_only=True)
    head, ads = rows(wb['Ads'])
    missing = [c for c in NEEDED if c not in head]
    if missing:
        sys.exit('The Ads sheet has no column: ' + ', '.join(missing))

    counted, unconfirmed, old, stale, seen = [], 0, 0, 0, set()
    for i, r in enumerate(ads, 2):
        read = day(r['Added'], f'Ads row {i}')
        if read > today:
            sys.exit(f'Ads row {i}: "Added" is after {today}')
        if (today - read).days > WINDOW:
            old += 1
            continue
        if text(r['Status']).lower() not in COUNTED:
            unconfirmed += 1
            continue
        if too_old(r['Published'], today):
            stale += 1
            continue
        key = (text(r['Company']).lower(), text(r['Role']).lower(), text(r['Place']).lower())
        if key in seen:
            sys.exit(f'Ads row {i}: the same company, role and place is already counted')
        seen.add(key)
        counted.append((r, read))
    if not counted:
        sys.exit('No adverts to count.')

    n = len(counted)
    skills = []
    for col, (sid, en, it, group) in SKILLS.items():
        if col in head:
            values = [text(r[col]).lower() for r, _ in counted]
            odd = set(values) - NAMED - NOT_NAMED - {NOT_CHECKED}
            if odd:
                sys.exit(f'{col}: values not understood: {sorted(odd)}')
            skills.append({'id': sid, 'en': en, 'it': it, 'group': group, 'n': sum(v in NAMED for v in values), 'of': sum(v != NOT_CHECKED for v in values)})
    skills.sort(key=lambda s: (-(s['n'] / s['of'] if s['of'] else 0), s['en']))

    years = {'1-2': 0, '3-4': 0, '5+': 0, 'none': 0}
    for r, _ in counted:
        y = text(r['Minimum years'])
        if y.lower() in ('', 'none', 'not stated'):
            years['none'] += 1
        elif re.fullmatch(r'\d+(\.0)?', y):
            years['1-2' if float(y) <= 2 else '3-4' if float(y) < 5 else '5+'] += 1
        else:
            sys.exit(f'Minimum years: value not understood: "{y}"')

    listed = []
    for r, _ in counted:
        company = re.sub(r'\s*\((?:via |by )?recruiter\b[^)]*\)', '', text(r['Company']), flags=re.I)
        named = not re.match(r'not named', company, re.I)
        # an advert placed by a recruiter: its link would show the recruiter's name, so leave the link out
        url = '' if 'recruiter' in text(r['Company']).lower() else text(r['Link'])
        listed.append({'company': company if named else None, 'role': text(r['Role']), 'regions': [x.strip() for x in text(r['Region']).split(';')],
                       'url': url if url.startswith('https://') else None})
    listed.sort(key=lambda x: (x['company'] is None, (x['company'] or '').lower(), x['role']))

    if any('recruiter' in f"{x['company']} {x['role']}".lower() for x in listed):
        sys.exit('A recruiter would be named on the page. Check the Company and Role columns.')

    out = Path(a.out)
    before = json.loads(out.read_text(encoding='utf-8')) if out.exists() else {}
    history = [h for h in before.get('history', []) if h['date'] != a.date]
    history.append({'date': a.date, 'n': n, 'counts': {s['id']: [s['n'], s['of']] for s in skills}})
    data = {
        'updated': a.date, 'windowDays': WINDOW, 'n': n,
        'firstRead': min(d for _, d in counted).isoformat(), 'lastRead': max(d for _, d in counted).isoformat(),
        'employers': len({x['company'].lower() for x in listed if x['company']}), 'unnamed': sum(1 for x in listed if not x['company']),
        'left': {'unconfirmed': unconfirmed, 'old': old, 'stale': stale, 'closed': len(rows(wb['Closed ads'])[1]) if 'Closed ads' in wb.sheetnames else 0},
        'skills': skills, 'disciplines': tally(counted, 'Discipline group', DISCIPLINES), 'seniority': tally(counted, 'Seniority', SENIORITY),
        'regions': tally(counted, 'Region', REGIONS, split=True), 'years': years, 'languages': count_languages(counted, head), 'ads': listed, 'history': sorted(history, key=lambda h: h['date']),
    }
    out.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'{out.name}: {n} adverts counted, {unconfirmed} not confirmed as open, {stale} published over a year ago, {old} read more than {WINDOW} days ago.')
    for s in skills:
        print(f"  {s['en']}: {s['n']} of {s['of']}")
    print('Columns not used:', ', '.join(h for h in head if h and h not in SKILLS and h not in NEEDED and h not in LANGUAGE_COLUMNS))


if __name__ == '__main__':
    main()
