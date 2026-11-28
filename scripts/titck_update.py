"""Weekly TİTCK refresh for the drug list (İlaç Listesi tab).

Finds the newest "Ruhsatlı Beşeri Tıbbi Ürünler Listesi" on the TİTCK page, and when it is
newer than the list on the site, downloads it, regenerates components/treatment/drugListBrands.ts
with scripts/titck_a10.py and writes a Markdown summary of what changed (for the pull request).

Usage: python scripts/titck_update.py [--force] [--summary PATH]
  --force    regenerate even if the newest list is not newer than the site's
  --summary  where to write the Markdown summary (default: titck_summary.md)
Writes changed=true|false and date=<dd.mm.yyyy> to $GITHUB_OUTPUT when it is set.
Needs: openpyxl.
"""
import datetime, json, os, re, subprocess, sys, tempfile, time, urllib.error, urllib.request

PAGE = 'https://www.titck.gov.tr/dinamikmodul/85'
TS = 'components/treatment/drugListBrands.ts'
META = 'components/treatment/drugListMeta.ts'
GEN = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'titck_a10.py')
LINK = re.compile(r'https?://[^"\'\s<>]*RuhsatlBeeriTbbirnlerListesi(\d{2}\.\d{2}\.\d{4})_[^"\'\s<>]*\.xlsx')
HEADERS = {'User-Agent': 'Mozilla/5.0'}


def get(url, tries=5):
    """TİTCK sometimes resets connections; retry with a growing pause."""
    for n in range(1, tries + 1):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read()
        except (OSError, urllib.error.URLError) as e:
            if n == tries:
                raise
            print(f'Bağlantı hatası ({e}); {15 * n} sn sonra yeniden denenecek.')
            time.sleep(15 * n)


def as_date(s):
    return datetime.datetime.strptime(s, '%d.%m.%Y').date()


def read_ts():
    text = open(TS, encoding='utf-8').read()
    date = re.search(r"titckListDate = '([\d.]+)'", text).group(1)
    data = json.loads(text.split('}> = ', 1)[1].rstrip().rstrip(';'))
    return date, data


def output(**kw):
    path = os.environ.get('GITHUB_OUTPUT')
    if path:
        with open(path, 'a', encoding='utf-8') as f:
            for k, v in kw.items():
                f.write(f'{k}={v}\n')


def names(entry):
    return {b['n'] for b in entry['brands']} if entry else set()


def main():
    force = '--force' in sys.argv
    summary_path = sys.argv[sys.argv.index('--summary') + 1] if '--summary' in sys.argv else 'titck_summary.md'

    html = get(PAGE).decode('utf-8', 'replace')
    found = {m.group(1): m.group(0) for m in LINK.finditer(html)}
    if not found:
        sys.exit('TİTCK sayfasında liste bağlantısı bulunamadı; sayfa yapısı değişmiş olabilir.')
    newest = max(found, key=as_date)
    old_date, old = read_ts()
    print(f'Sitedeki liste: {old_date} · TİTCK en yeni: {newest}')
    if as_date(newest) <= as_date(old_date) and not force:
        print('Yeni liste yok.')
        output(changed='false', date=old_date)
        return

    with tempfile.TemporaryDirectory() as tmp:
        xlsx = os.path.join(tmp, 'titck.xlsx')
        with open(xlsx, 'wb') as f:
            f.write(get(found[newest]))
        run = subprocess.run([sys.executable, '-I', GEN, xlsx, TS, newest], capture_output=True, text=True)
    print(run.stdout.strip())
    if run.returncode != 0:
        sys.exit('Üretici hata verdi:\n' + run.stderr)
    unmapped = re.findall(r"'DIGER:([^']+)'", run.stderr)

    _, new = read_ts()
    meta_keys = set(re.findall(r"key: '([^']+)'", open(META, encoding='utf-8').read()))
    old_pk = sum(v['packages'] for v in old.values())
    new_pk = sum(v['packages'] for v in new.values())
    old_br = sum(len(v['brands']) for v in old.values())
    new_br = sum(len(v['brands']) for v in new.values())

    rows = []
    for k in sorted(set(old) | set(new)):
        added = sorted(names(new.get(k)) - names(old.get(k)))
        removed = sorted(names(old.get(k)) - names(new.get(k)))
        if added or removed:
            rows.append(f"| {k} | {', '.join(added) or '—'} | {', '.join(removed) or '—'} |")

    warn = []
    if unmapped:
        warn.append('**Eşlenmemiş yeni ATC kodu/etken madde** (sitede görünmez; `scripts/titck_a10.py` içindeki '
                    '`key_for` ve `drugListMeta.ts` güncellenmeli): ' + '; '.join(f'`{u}`' for u in unmapped))
    missing_meta = sorted(k for k in new if k not in meta_keys)
    if missing_meta:
        warn.append('**Listede olup sitede tanımı olmayan anahtar** (`drugListMeta.ts`): ' +
                    ', '.join(f'`{k}`' for k in missing_meta))
    gone = sorted(k for k in meta_keys if k in old and k not in new)
    if gone:
        warn.append('**Artık hiç ruhsatlı ürünü kalmayan etken madde** (kart sitede gizlenir): ' +
                    ', '.join(f'`{k}`' for k in gone))
    if old_pk and abs(new_pk - old_pk) / old_pk > 0.2:
        warn.append(f'**Ambalaj sayısı %20\'den fazla değişti** ({old_pk} → {new_pk}); dosya biçimi değişmiş olabilir.')

    lines = [
        f'TİTCK Ruhsatlı Beşeri Tıbbi Ürünler Listesi **{old_date} → {newest}**.',
        '',
        f'- Kaynak: [{newest} listesi]({found[newest]}) ([TİTCK sayfası]({PAGE}))',
        f'- ATC A10, askıda olmayan: {old_pk} → **{new_pk}** ambalaj, {old_br} → **{new_br}** marka',
        '',
    ]
    if warn:
        lines += ['### Dikkat', ''] + [f'- {w}' for w in warn] + ['']
    if rows:
        lines += ['### Marka değişiklikleri', '', '| Etken madde | Eklenen | Çıkan |', '| --- | --- | --- |'] + rows + ['']
    else:
        lines += ['Marka adlarında değişiklik yok; yalnızca ambalaj/güç bilgileri veya tarih güncellendi.', '']
    lines += ['Dozlar ve böbrek notları elle yazılmıştır (`drugListMeta.ts`) ve bu güncellemeden etkilenmez.']
    with open(summary_path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines) + '\n')
    print('\n'.join(lines))
    output(changed='true', date=newest)


if __name__ == '__main__':
    main()
