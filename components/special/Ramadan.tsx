import React, { useState } from 'react';
import { Moon, AlertOctagon, Calculator } from 'lucide-react';
import { SectionTitle, DataTable, Card, Bullets, NumField, parseNum, R } from '../shared/ui';

// TEMD 2026, Şekil 18.1: Ramazanda diyabet yönetimi
const riskGroups = [
  {
    name: 'Çok yüksek risk', verdict: 'Oruç tutamaz',
    box: 'border-rose-300 bg-rose-50', head: 'text-rose-800',
    items: ['Tip 1 diyabet, gebelik', 'Akut hastalık, diyaliz', 'Bilişsel bozukluk, yoğun fizik aktivite', 'Ciddi veya tekrarlayan hipoglisemi', 'APG > 300 mg/dL, HbA1c > %10', 'Son 3 ayda DKA veya HHD'],
  },
  {
    name: 'Yüksek risk', verdict: 'Oruç tutmamalı',
    box: 'border-orange-300 bg-orange-50', head: 'text-orange-800',
    items: ['APG 150-300 mg/dL, HbA1c %8-10', 'Orta derecede hipoglisemi', 'Ciddi retinopati, nefropati, nöropati veya makrovasküler hastalık', 'Yalnız yaşayan, insülin/SU kullanan hasta', 'Ciddi sağlık sorunu, yaş > 75'],
  },
  {
    name: 'Orta risk', verdict: 'Sakıncalı olabilir',
    box: 'border-amber-300 bg-amber-50', head: 'text-amber-800',
    items: ['Yaşam tarzı, metformin, AGİ, pioglitazon, DPP-4 İ, GLP-1 RA veya glinid ile HbA1c < %8', 'Önemli sağlık sorunu yok'],
    note: 'Israr ederse: daha sık SMBG, önerilere uyum, gerekirse tedavi düzenlemesi.',
  },
  {
    name: 'Düşük risk', verdict: 'Genellikle iyi tolere eder',
    box: 'border-emerald-300 bg-emerald-50', head: 'text-emerald-800',
    items: ['Yaşam tarzı, metformin, AGİ, pioglitazon veya DPP-4 İ ile HbA1c < %7', 'Önemli sağlık sorunu yok'],
  },
];

const BasalCalc: React.FC = () => {
  const [basal, setBasal] = useState('');
  const b = parseNum(basal, R.insulinDose);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
      <h4 className="font-bold text-lg text-slate-900 flex items-center gap-2"><Calculator size={20} className="text-primary" /> Bazal insülin doz ayarı</h4>
      <p className="text-sm text-slate-500 mt-1 mb-4">
        İnsülin kullanan hastanın oruç tutmaması daha uygundur. Bu hesap yalnızca oruçta ısrar eden ve günde tek doz bazal insülin kullanan hasta içindir.
      </p>
      <div className="grid sm:grid-cols-2 gap-4 items-end">
        <NumField label="Ramazan öncesi günlük bazal insülin" value={basal} range={R.insulinDose} onChange={setBasal} placeholder="örn. 30" suffix="Ü" />
        <div className="border border-violet-200 bg-violet-50 rounded-xl p-4" aria-live="polite">
          <div className="text-xs text-violet-700">İftarda, %20 azaltılmış doz</div>
          <div className="text-2xl font-bold text-violet-900 mt-1">{b !== null && b > 0 ? `${Math.round(b * 0.8)} Ü` : '—'}</div>
        </div>
      </div>
      <p className="text-xs text-slate-500 mt-3">Doz, pik etkisi gün içine düşmeyecek şekilde iftara alınır. Bazal-bolus (çoklu) insülin şemasında öğün dozlarını değiştirerek oruç tutmak TEMD'ce riskli bulunur ve önerilmez.</p>
    </div>
  );
};

const Ramadan: React.FC = () => (
  <div className="max-w-5xl mx-auto space-y-10">
    <div>
      <SectionTitle icon={<Moon size={20} />} sub="Oruç tutmak isteyen hasta ramazandan 4-8 hafta önce değerlendirilir; önce risk grubu belirlenir, öneriler buna göre yapılır. Daha kısa sürede yapılan tedavi değişiklikleri orucun ilk günlerinde sorun çıkarabileceğinden önerilmez.">Ramazan öncesi risk değerlendirmesi</SectionTitle>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {riskGroups.map(g => (
          <div key={g.name} className={`border rounded-xl p-4 ${g.box}`}>
            <div className={`text-xs font-semibold uppercase tracking-wide ${g.head}`}>{g.name}</div>
            <div className="text-lg font-bold text-slate-900 mt-1 mb-2">{g.verdict}</div>
            <ul className="text-sm text-slate-700 space-y-1 list-disc pl-4">
              {g.items.map(i => <li key={i}>{i}</li>)}
            </ul>
            {g.note && <p className="text-xs text-slate-700 mt-2">{g.note}</p>}
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-500 mt-3">Kaynak: TEMD 2026, Şekil 18.1. Çok yüksek ve yüksek riskli hastalar oruç tutmamalı ve bunun nedeni kendilerine anlatılmalıdır. Hekimin amacı oruca teşvik değil, ısrar eden hastayı zarardan korumaktır.</p>
    </div>

    <div className="grid md:grid-cols-2 gap-4">
      <Card title="Ayrıca oruç önerilmeyen durumlar (ADA)" tone="red">
        <Bullets items={[
          'Gebelik',
          'Hipoglisemi farkındalığının bozulması',
          'İleri evre böbrek yetmezliği (özellikle eGFR < 30 mL/dk)',
          'Stabil olmayan makrovasküler hastalık',
          'Bilişsel bozukluk, ileri kırılganlık',
        ]} />
      </Card>
      <Card title="Orucu bozma kriterleri" tone="amber">
        <p className="flex gap-2 mb-2"><AlertOctagon size={16} className="shrink-0 mt-0.5 text-amber-600" /><span>Hipoglisemi hissedilirse hemen parmak ucu ölçümü yapılır. Oruç şu durumlarda bozulur:</span></p>
        <Bullets items={[
          <>Kan şekeri <strong>&lt; 70 mg/dL</strong>; belirtilerle birlikteyse oruca devam etmek hayati risk taşır</>,
          <>Kan şekeri <strong>&gt; 300 mg/dL</strong></>,
          'Akut hastalık veya dehidratasyon',
        ]} />
        <p className="mt-2 text-xs">Parmak ucu glukoz ölçümü orucu bozmaz. Oruçta glukoz her zamankinden daha sık ölçülmelidir.</p>
      </Card>
    </div>

    <div>
      <SectionTitle sub="Glukozu regüle, dehidratasyona yatkınlık yaratan hastalığı olmayan ve mikro/makrovasküler değerlendirmesi yapılmış hastada metformin, pioglitazon, AGİ ve DPP-4 İ ile oruç genellikle iyi tolere edilir.">İlaç ayarları</SectionTitle>
      <DataTable
        head={['İlaç', 'Ramazanda yaklaşım (TEMD 2026)']}
        rows={[
          ['Metformin', 'Günde 3 doz alınıyorsa iftar ve sahur olmak üzere 2 doza geçilir; hipoglisemi riski en düşük'],
          ['DPP-4 inhibitörleri', 'Genellikle güvenli; doz değişmez'],
          ['Pioglitazon, AGİ', 'Glukoz regüleyse genellikle iyi tolere edilir'],
          ['GLP-1 RA', 'Gastrointestinal yan etkiler nedeniyle ramazandan en az 4-8 hafta önce başlanmış olmalı'],
          ['SGLT2 inhibitörleri', 'Diüretik kullananlarda ve yaşlılarda hipovolemi riski nedeniyle oruç önerilmez. Başlanacaksa ramazandan 4-8 hafta önce başlanır ve izlenir'],
          ['Sülfonilüreler', 'Sabah/sahur dozu iftar öncesi hipoglisemi yapar; alternatif tedaviye geçilir. Düşük dozla regüleyse iftara kaydırılabilir; yüksek doz çoklu ilaçla regüle hastada oruç önerilmez. Gliklazid görece daha güvenli'],
          ['Glinidler', 'Kısa etkili; sahur ve iftarda alınabilir'],
          ['Bazal insülin (tek doz)', 'Oruç tutmaması daha uygun. Israr ederse iftara alınır, doz %20 azaltılır'],
          ['Bazal-bolus (çoklu) insülin', 'Öğün dozlarını değiştirerek oruç tutmak riskli bulunur; önerilmez'],
        ]}
      />
    </div>

    <BasalCalc />

    <Card title="Hastaya anlatılacaklar">
      <Bullets items={[
        'İftarda büyük hacimli tek öğün yerine öğünler bölünür; yeterli sıvı alınır.',
        'Ramazan Bayramı’nda yüksek karbonhidratlı beslenme nedeniyle hiperglisemiye dikkat edilir, glukoz izlenir.',
        'Ramazan bitince ramazan öncesi tedavi rejimine dönülür.',
      ]} />
    </Card>
  </div>
);

export default Ramadan;
