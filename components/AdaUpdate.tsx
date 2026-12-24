import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, FileText, Info } from 'lucide-react';
import { PageHeader } from './shared/ui';

/* ADA "Standards of Care in Diabetes—2027" compared with TEMD 2026. ADA texts were read from the
   PubMed Central copies (recommendation numbers and evidence grades as printed there); TEMD texts from
   the 2026 guideline PDF. Wording is a Turkish summary, not a translation. */

const pmc = (id: string) => `https://pmc.ncbi.nlm.nih.gov/articles/${id}/`;
const CH = {
  tani: { label: 'Bölüm 2', url: pmc('PMC13875134') },
  degerlendirme: { label: 'Bölüm 4', url: pmc('PMC13875147') },
  davranis: { label: 'Bölüm 5', url: pmc('PMC13875155') },
  hedef: { label: 'Bölüm 6', url: pmc('PMC13875141') },
  teknoloji: { label: 'Bölüm 7', url: pmc('PMC13875159') },
  kilo: { label: 'Bölüm 8', url: pmc('PMC13875202') },
  ilac: { label: 'Bölüm 9', url: pmc('PMC13875164') },
  kv: { label: 'Bölüm 10', url: pmc('PMC13875151') },
  bobrek: { label: 'Bölüm 11', url: pmc('PMC13875158') },
  gozAyak: { label: 'Bölüm 12', url: pmc('PMC13875137') },
  yasli: { label: 'Bölüm 13', url: pmc('PMC13875157') },
  gebelik: { label: 'Bölüm 15', url: pmc('PMC13875139') },
} as const;

type Status = 'yeni' | 'farkli' | 'siki';
const statusLabel: Record<Status, { text: string; cls: string }> = {
  yeni: { text: 'TEMD’de yok', cls: 'bg-yellow-300 text-black' },
  farkli: { text: 'TEMD’den farklı', cls: 'bg-white text-black' },
  siki: { text: 'TEMD daha sıkı', cls: 'bg-black text-white' },
};

interface Difference {
  id: string;
  title: string;
  status: Status;
  ada: React.ReactNode;
  adaRef: string;
  chapter: { label: string; url: string };
  temd: React.ReactNode;
  temdRef: string;
  practice: React.ReactNode;
  to?: string;
  toLabel?: string;
}

const differences: Difference[] = [
  {
    id: 'cgm',
    title: 'Sürekli glukoz ölçümü (CGM) daha geniş gruba',
    status: 'farkli',
    ada: <>İnsülin kullanan ve <strong>herhangi bir diyabet tedavisi alan</strong> herkese, tanıdan itibaren önerilir.</>,
    adaRef: 'Öneri 7.18 (erişkinde A)', chapter: CH.teknoloji,
    temd: <>Yoğun insülin tedavisi, sık veya ciddi hipoglisemi, aşırı glukoz değişkenliği ve insülin kullanan gebede önerilir. Daha iyi kontrol isteyen veya eğitim amacıyla kullanacak hastaya da önerilebilir.</>,
    temdRef: 'Bölüm 10.3.2',
    practice: <>Önceliği TEMD’nin saydığı gruplara verin. İnsülin kullanmayan hastada seçenektir; geri ödemeyi güncel SGK kurallarından kontrol edin.</>,
  },
  {
    id: 'gmi',
    title: 'HbA1c güvenilmezse GMI',
    status: 'farkli',
    ada: <>HbA1c bakılamıyor veya güvenilmiyorsa, en az 14 günlük CGM verisinden hesaplanan GMI onun yerine kullanılabilir. Karar verirken hedef aralıkta geçen süre (TIR) ve ortalama glukozla birlikte değerlendirilir.</>,
    adaRef: 'Öneri 6.3 (B)', chapter: CH.hedef,
    temd: <>GMI’yı CGM raporunun bir parçası olarak tanımlar; HbA1c yerine kullanılması için bir öneri vermez. Tahmini A1c’nin gebelikte güvenli bir gösterge sayılmaması gerektiğini belirtir.</>,
    temdRef: 'Bölüm 10.3.3',
    practice: <>Anemi, hemoglobinopati veya transfüzyon gibi HbA1c’yi bozan durumlarda, hastanın CGM verisi varsa GMI’dan yararlanılabilir. Diyabet tanısı koymak için kullanılmaz.</>,
    to: '/risk-tani?sekme=tani', toLabel: 'HbA1c’nin güvenilmez olduğu durumlar',
  },
  {
    id: 'sglt2',
    title: 'Böbrek hastalığı gelişmeden SGLT2 inhibitörü',
    status: 'farkli',
    ada: <>ASKVH’si olan veya ASKVH riski taşıyan tip 2 diyabetlide, kronik böbrek hastalığını <strong>önlemek</strong> için de düşünülür.</>,
    adaRef: 'Öneri 11.5 (A)', chapter: CH.bobrek,
    temd: <>Kanıtlanmış ASKVH’de, KV risk yüksekse ve diyabetik böbrek hastalığında öncelikli tercih edilir. Böbrek hastalığını önleme amacı ayrıca belirtilmez.</>,
    temdRef: 'Bölüm 7.7 ve 13.2',
    practice: <>ASKVH’si veya yüksek KV riski olan hasta TEMD’ye göre de adaydır. eGFR ve AKO’nun normal olması ilacı ertelemek için neden değildir.</>,
    to: '/tedavi?sekme=secici', toLabel: 'Tedavi seçici',
  },
  {
    id: 'erken',
    title: 'SGLT2 inhibitörü ve GLP-1 RA daha erken',
    status: 'farkli',
    ada: <>Uygun tip 2 diyabetlide SGLT2 inhibitörü, GLP-1 RA temelli tedavi veya ikisi birlikte <strong>erken dönemde</strong> tedaviye katılır. Ağır hiperglisemi yoksa bunların metforminle kombinasyonu insülin gereksinimini önleyebilir.</>,
    adaRef: 'Öneri 9.6 (A)', chapter: CH.ilac,
    temd: <>HbA1c %8’in altındaysa metforminle, %8-8,9 ise ikili tedaviyle başlanır. İkinci ilaç eşlik eden hastalığa göre seçilir: ASKVH’de GLP-1 RA veya SGLT2-İ, kalp yetersizliğinde SGLT2-İ, KBH’de SGLT2-İ veya GLP-1 RA.</>,
    temdRef: 'Bölüm 9.2.3',
    practice: <>Eşlik eden hastalığı olanda iki kılavuz aynı ilaçlara çıkar. Fark, eşlik eden hastalığı olmayan hastadadır; burada TEMD basamaklarını izleyin.</>,
    to: '/tedavi?sekme=secici', toLabel: 'Tedavi seçici',
  },
  {
    id: 'kb',
    title: 'Sistolik kan basıncında 120’nin altı',
    status: 'farkli',
    ada: <>Hedef &lt;&nbsp;130/80 mmHg. KV veya böbrek riski yüksekse, güvenle ulaşılabiliyorsa sistolik <strong>&lt;&nbsp;120 mmHg</strong> özendirilir.</>,
    adaRef: 'Öneri 10.4 ve 11.9 (A)', chapter: CH.kv,
    temd: <>Hipertansiyon bölümünde hedef 120-130/70-80 mmHg’dir ve sistolik &lt;&nbsp;120 hedeflenmez. KV bölümü yüksek riskte &lt;&nbsp;120’nin düşünülebileceğini, böbrek bölümü ise KBH’de tolere edilirse hedeflenmesini söyler.</>,
    temdRef: 'Bölüm 16.4, 13.1 ve 13.2',
    practice: <>Bu rehber 120-130/70-80 hedefini kullanır. Daha düşük hedef, tolere eden yüksek riskli veya KBH’li hastada bireysel karardır. Ortostatik hipotansiyon ya da ileri kırılganlık varsa TEMD tedavinin azaltılmasını önerir.</>,
    to: '/komplikasyonlar?sekme=kv', toLabel: 'KV risk ve kan basıncı',
  },
  {
    id: 'lipid',
    title: 'Statin kararında PREVENT ve apoB',
    status: 'farkli',
    ada: <>40-75 yaşta ASKVH yoksa: ek risk faktörü yoksa LDL-K &lt;&nbsp;100; ek risk faktörü varsa veya PREVENT 10 yıllık riski ≥ %10 ise &lt;&nbsp;70, olabiliyorsa &lt;&nbsp;55 mg/dL. LDL hedefine ulaşınca tedaviyi yoğunlaştırma kararı için apoB düşünülebilir.</>,
    adaRef: 'Öneri 10.17, 10.19 ve 10.21a', chapter: CH.kv,
    temd: <>Hedefi risk grubu belirler: orta &lt;&nbsp;100, yüksek &lt;&nbsp;70, çok yüksek &lt;&nbsp;55 mg/dL; son ikisinde ayrıca LDL-K’da %50’den fazla azalma istenir. PREVENT ve apoB hedefi yer almaz.</>,
    temdRef: 'Bölüm 17.2',
    practice: <>TEMD risk gruplarını kullanmaya devam edin. PREVENT, ABD nüfusunun verisiyle geliştirilmiştir.</>,
    to: '/komplikasyonlar?sekme=kv', toLabel: 'LDL hedefi hesaplayıcı',
  },
  {
    id: 'fib4',
    title: 'Obezitede daha düşük FIB-4 eşiği',
    status: 'farkli',
    ada: <>FIB-4 ≥ 1,3 ise elastografi, yoksa ELF testi yapılır. Tip 2 diyabete <strong>obezite</strong> eşlik ediyorsa ikinci test FIB-4 <strong>≥ 1,0</strong>’dan itibaren düşünülür.</>,
    adaRef: 'Öneri 4.23 (B)', chapter: CH.degerlendirme,
    temd: <>FIB-4 ≥ 1,3 ise elastografiyle ek risk sınıflaması yapılır. Obezite için ayrı bir eşik verilmez.</>,
    temdRef: 'Bölüm 20.1',
    practice: <>Obezitesi olan ve FIB-4’ü 1,0-1,3 arasında çıkan hastada diğer risk faktörlerine bakın; elastografiye erişim varsa istenebilir.</>,
    to: '/komplikasyonlar?sekme=karaciger', toLabel: 'FIB-4 hesaplayıcı',
  },
  {
    id: 'metformin-gebelik',
    title: 'Gebelikte metforminin kesilmesi',
    status: 'siki',
    ada: <>Gebelik öncesinden beri kullanılan metformine erken gebelikte devam edildiyse, <strong>ilk trimester bitmeden</strong> kesilir.</>,
    adaRef: 'Öneri 15.20 (E)', chapter: CH.gebelik,
    temd: <>Gebelik planlayan veya gebe olan tip 2 diyabetlide insülin dışı ilaçlar <strong>gebe kalmadan önce</strong> kesilir ve insüline geçilir.</>,
    temdRef: 'Bölüm 15.1',
    practice: <>TEMD’yi izleyin: gebelik planlayan hastayı önceden insüline geçirin. Metformin kullanırken gebe kalan hastayı geciktirmeden sevk edin.</>,
    to: '/ozel-durumlar?sekme=gebelik', toLabel: 'Gebelik',
  },
  {
    id: 'psikososyal',
    title: 'Anksiyete ve diyabet distresi taraması',
    status: 'farkli',
    ada: <>Depresyon, <strong>anksiyete</strong> ve diyabet distresi yılda en az bir kez taranır. Hipoglisemi riski yüksek olanda hipoglisemi korkusu da sorgulanır.</>,
    adaRef: 'Öneri 5.43-5.46', chapter: CH.davranis,
    temd: <>Depresyon taramasını yaşlılarda, özellikle yalnız yaşayanlarda önerir. Tüm hastalar için yıllık bir tarama aralığı vermez.</>,
    temdRef: 'Bölüm 18.7',
    practice: <>Yıllık vizitte PHQ-9’un yanına kısa bir anksiyete ölçeği (GAD-7 gibi) eklenebilir.</>,
    to: '/komplikasyonlar?sekme=tarama', toLabel: 'Tarama takvimi',
  },
  {
    id: 'protein',
    title: 'Yaşlıda protein alımı',
    status: 'farkli',
    ada: <>Yağsız vücut kütlesini korumak için 0,8-1,2 g/kg/gün; önceki sürümde 0,8 g/kg/gün idi.</>,
    adaRef: 'Öneri 13.11a (B)', chapter: CH.yasli,
    temd: <>En az 0,8 g/kg/gün; miktar eşlik eden hastalıklara göre bireyselleştirilir.</>,
    temdRef: 'Bölüm 18.7',
    practice: <>Sarkopeni riski olan yaşlıda alt sınırda kalmayın. Diyalize girmeyen diyabetik böbrek hastasında 0,8 g/kg/gün sınırı geçerlidir.</>,
    to: '/ozel-durumlar?sekme=yasli', toLabel: 'Yaşlı',
  },
  {
    id: 'malnutrisyon',
    title: 'Malnütrisyonla ilişkili diyabet',
    status: 'yeni',
    ada: <>Ayrı bir diyabet tipi olarak tanımlandı. Düşük gelirli ülkelerden gelen veya gıda güvencesi olmayan, zayıf (erişkinde BKİ &lt;&nbsp;18,5) ve ketoasidoza dirençli kişilerde düşünülür.</>,
    adaRef: 'Öneri 2.26 (C)', chapter: CH.tani,
    temd: <>Sınıflamada ayrı bir tip olarak yer almaz.</>,
    temdRef: 'Bölüm 1.3',
    practice: <>Çok zayıf, glukozu çok yüksek ama ketozu olmayan genç hastada akla gelsin. Önce tip 1 diyabet dışlanır; ayrım için endokrinolojiye sevk edin.</>,
    to: '/risk-tani?sekme=ayirici', toLabel: 'Ayırıcı tanı',
  },
];

const same: { title: string; text: string; ref: string; to: string; toLabel: string }[] = [
  { title: 'KB ≥ 140/90’da ikili tedavi', text: 'ADA eşiği 150/90’dan indirdi. TEMD zaten bu düzeyde kombinasyonla başlamayı öneriyor.', ref: 'ADA 10.7 · TEMD 16.4', to: '/komplikasyonlar?sekme=kv', toLabel: 'Kan basıncı' },
  { title: 'Göz taraması', text: 'Retinopati yoksa ve glisemi hedefteyse aralık 2 yıla çıkabilir.', ref: 'ADA 12.5b · TEMD 13.2', to: '/komplikasyonlar?sekme=bobrek-goz', toLabel: 'Böbrek ve göz' },
  { title: 'Ayak muayenesi aralıkları', text: 'Risk yoksa yılda bir; düşük riskte 6-12, orta riskte 3-6, yüksek riskte 1-3 ayda bir.', ref: 'ADA 12.27 · TEMD Tablo 14.3', to: '/komplikasyonlar?sekme=ayak', toLabel: 'Ayak' },
  { title: 'Kilo hedefi', text: 'İlk hedef %5-7 kayıp; %10’un üzerindeki kalıcı kayıp remisyon sağlayabilir.', ref: 'ADA 8.5 · TEMD 5', to: '/yasam-tarzi?sekme=kilo', toLabel: 'Kilo yönetimi' },
  { title: 'KBH’de SGLT2 inhibitörü', text: 'eGFR ≥ 20 mL/dk/1,73 m² ise böbrek ve KV korunma için başlanır.', ref: 'ADA 11.11 · TEMD 13.2', to: '/tedavi?sekme=egfr', toLabel: 'eGFR’ye göre doz' },
  { title: 'Lipoprotein(a)', text: 'KV risk değerlendirmesi için yaşamda bir kez ölçülür; TEMD “mümkünse” der.', ref: 'ADA 10.18 · TEMD 2.4', to: '/komplikasyonlar?sekme=kv', toLabel: 'KV risk' },
  { title: 'Oruç öncesi hazırlık', text: 'Tedavi planı, doz ve ilaç saatleri oruçtan çok önce gözden geçirilir. TEMD süreyi 4-8 hafta olarak verir.', ref: 'ADA 5.31 · TEMD 18.12', to: '/ozel-durumlar?sekme=ramazan', toLabel: 'Ramazan' },
];

const AdaUpdate: React.FC = () => (
  <section id="ada" className="pt-10 md:pt-12 pb-16">
    <div className="container mx-auto px-4">
      <PageHeader no="07" title="ADA 2027’de ne değişti?" badge="ADA 2027 · TEMD 2026 ile karşılaştırma">
        Amerikan Diyabet Derneği’nin 14 Aralık 2026’da yayımlanan standartlarından birinci basamağı ilgilendiren yenilikler.
      </PageHeader>

      <div className="max-w-5xl mx-auto space-y-12">
        <div className="bg-yellow-300 border-[3px] border-black p-4 md:p-5 flex gap-3 text-sm text-slate-900">
          <Info size={20} className="shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-bold">Rehberin geri kalanı TEMD 2026’ya dayanır; eşik ve hedefler bu sayfa nedeniyle değişmedi.</p>
            <p>ADA standartları uluslararası bir başvuru kaynağıdır, Türkiye’de bağlayıcı değildir. Ruhsat için TİTCK, geri ödeme için SGK kuralları geçerlidir.</p>
          </div>
        </div>

        <div>
          <h3 className="text-2xl md:text-3xl font-bold text-slate-900 border-b-[3px] border-black pb-2 mb-6">TEMD 2026’dan ayrılan noktalar</h3>
          <div className="space-y-6">
            {differences.map((d, i) => (
              <article key={d.id} aria-labelledby={`ada-${d.id}`} className="bg-white border-[3px] border-black rounded-none">
                <header className="p-4 md:px-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                  <h4 id={`ada-${d.id}`} className="text-lg md:text-xl font-bold text-slate-900 flex gap-3">
                    <span className="font-mono text-slate-700" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>{d.title}
                  </h4>
                  <span className={`font-mono text-xs font-bold border-2 border-black px-2 py-1 ${statusLabel[d.status].cls}`}>{statusLabel[d.status].text}</span>
                </header>
                <div className="grid md:grid-cols-2 gap-[2px] bg-black border-y-2 border-black">
                  <div className="bg-white p-4 md:px-5 text-sm text-slate-800 flex flex-col gap-2">
                    <p className="font-mono text-xs font-bold text-slate-900">ADA 2027</p>
                    <p>{d.ada}</p>
                    <p className="mt-auto pt-1 text-xs text-slate-700">
                      {d.adaRef} ·{' '}
                      <a href={d.chapter.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:bg-yellow-300">
                        {d.chapter.label}<span className="sr-only"> (yeni sekmede açılır)</span>
                      </a>
                    </p>
                  </div>
                  <div className="bg-white p-4 md:px-5 text-sm text-slate-800 flex flex-col gap-2">
                    <p className="font-mono text-xs font-bold text-slate-900">TEMD 2026</p>
                    <p>{d.temd}</p>
                    <p className="mt-auto pt-1 text-xs text-slate-700">{d.temdRef}</p>
                  </div>
                </div>
                <div className="p-4 md:px-5 text-sm text-slate-900 flex flex-col md:flex-row md:items-end md:justify-between gap-3">
                  <p className="max-w-3xl"><strong>Pratikte: </strong>{d.practice}</p>
                  {d.to && (
                    <Link to={d.to} className="shrink-0 font-bold underline underline-offset-4 hover:bg-yellow-300 inline-flex items-center gap-1">
                      {d.toLabel}<ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-2xl md:text-3xl font-bold text-slate-900 border-b-[3px] border-black pb-2 mb-6">TEMD 2026 ile aynı yönde olanlar</h3>
          <ul className="bg-white border-[3px] border-black divide-y-2 divide-black">
            {same.map(s => (
              <li key={s.title} className="p-4 md:px-5 grid md:grid-cols-[1fr_auto] gap-x-6 gap-y-2 md:items-center">
                <div>
                  <h4 className="font-bold text-slate-900">{s.title}</h4>
                  <p className="text-sm text-slate-800 mt-1">{s.text}</p>
                  <p className="text-xs text-slate-700 mt-1">{s.ref}</p>
                </div>
                <Link to={s.to} className="text-sm font-bold underline underline-offset-4 hover:bg-yellow-300 inline-flex items-center gap-1 justify-self-start">
                  {s.toLabel}<ArrowRight size={16} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white border-2 border-black p-4 md:p-5 text-sm text-slate-800 flex gap-3">
          <FileText size={20} className="shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-2">
            <p>
              Kaynak: American Diabetes Association Professional Practice Committee. <span lang="en">Standards of Care in Diabetes—2027. Diabetes Care 2027;50(Suppl. 1)</span>. Metinler Türkçe özettir, resmî çeviri değildir. Parantezdeki harfler ADA’nın kanıt düzeyidir: A en güçlü kanıt, E uzman görüşü. Tip 1 diyabet, hastane bakımı ve cihaz teknolojisindeki diğer değişiklikler buraya alınmadı.
            </p>
            <a href={pmc('PMC13875149')} target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-4 hover:bg-yellow-300 inline-flex items-center gap-1">
              ADA’nın değişiklik özeti (İngilizce)<ExternalLink size={14} aria-hidden="true" /><span className="sr-only"> yeni sekmede açılır</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default AdaUpdate;
