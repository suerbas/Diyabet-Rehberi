import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, ArrowLeft, ArrowRight, RefreshCw, Play, RotateCcw, Sparkles, ArrowUpRight, Home, Flag } from 'lucide-react';
import { PageHeader } from './shared/ui';
import { cases, CaseStudy, Topic, topicLabels } from './cases/caseData';

interface QuizItem {
  c: CaseStudy;
  options: string[];
  correct: number;
}

type Limit = 10 | 20 | 'all';

const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Shuffle answer options so the correct one is not always in the same position
const toQuizItem = (c: CaseStudy): QuizItem => {
  const order = shuffle(c.options.map((_, i) => i));
  return { c, options: order.map(i => c.options[i]), correct: order.indexOf(c.correctAnswer) };
};

const topics = Object.keys(topicLabels) as Topic[];
const letter = (i: number) => String.fromCharCode(65 + i);
const pad = (n: number) => String(n).padStart(2, '0');

/* "APG: 108 mg/dL" → label + value, shown like a lab report */
const splitFinding = (f: string) => {
  const i = f.indexOf(': ');
  return i === -1 ? { label: f, value: null } : { label: f.slice(0, i), value: f.slice(i + 2) };
};

const verdict = (pct: number) =>
  pct >= 85 ? 'Çok iyi; rehberin büyük bölümüne hâkimsiniz.'
  : pct >= 60 ? 'İyi; yanlış yaptığınız vakaların bölümlerine göz atın.'
  : 'Yanlış yaptığınız vakaları ilgili bölümlerle birlikte tekrar çözün.';

const CaseStudies: React.FC = () => {
  const [selectedTopics, setSelectedTopics] = useState<Set<Topic>>(new Set(topics));
  const [onlyNew, setOnlyNew] = useState(false);
  const [limit, setLimit] = useState<Limit>(10);
  const [phase, setPhase] = useState<'select' | 'quiz' | 'result'>('select');
  const [items, setItems] = useState<QuizItem[]>([]);
  const [index, setIndex] = useState(0);
  // Chosen option per case id; kept so earlier questions can be revisited
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizActive, setQuizActive] = useState(false);

  const pool = useMemo(
    () => cases.filter(c => selectedTopics.has(c.topic) && (!onlyNew || c.isNew)),
    [selectedTopics, onlyNew],
  );
  const quizSize = limit === 'all' ? pool.length : Math.min(limit, pool.length);

  const countFor = (t: Topic) => cases.filter(c => c.topic === t && (!onlyNew || c.isNew)).length;

  const toggleTopic = (t: Topic) => setSelectedTopics(prev => {
    const next = new Set(prev);
    next.has(t) ? next.delete(t) : next.add(t);
    return next;
  });
  const allOn = topics.every(t => selectedTopics.has(t));

  const isRight = (it: QuizItem) => answers[it.c.id] === it.correct;
  const top = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  // Cases are drawn at random from the selected topics, then grouped back by topic order
  const start = (list: CaseStudy[], size = list.length) => {
    const picked = shuffle(list).slice(0, size);
    setItems(picked.map(toQuizItem));
    setIndex(0);
    setAnswers({});
    setQuizActive(true);
    setPhase('quiz');
    top();
  };

  const choose = (i: number) => {
    const id = items[index].c.id;
    if (answers[id] !== undefined) return;
    setAnswers(a => ({ ...a, [id]: i }));
  };

  const goTo = (i: number) => { setIndex(i); top(); };
  const finish = () => { setQuizActive(false); setPhase('result'); top(); };
  const prev = () => { if (index > 0) goTo(index - 1); };
  const next = () => (index < items.length - 1 ? goTo(index + 1) : finish());
  const toHome = () => { setPhase('select'); top(); };

  // Keyboard: ← → move between questions, A-D or 1-4 answer
  useEffect(() => {
    if (phase !== 'quiz') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if ((e.target as HTMLElement)?.closest('input, textarea, select')) return;
      if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
      else {
        const k = e.key.toUpperCase();
        const i = '1234'.includes(k) ? Number(k) - 1 : 'ABCD'.indexOf(k);
        if (i >= 0 && i < items[index].options.length) choose(i);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // ---------- Selection screen ----------
  if (phase === 'select') {
    return (
      <Shell>
        {quizActive && items.length > 0 && (
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-yellow-300 border-[3px] border-black p-4">
            <span className="font-mono text-sm">
              Devam eden test: <strong>{index + 1} / {items.length}</strong> · {Object.keys(answers).length} yanıt
            </span>
            <button onClick={() => setPhase('quiz')}
              className="bg-black text-white px-4 py-2 font-bold flex items-center justify-center gap-2">
              Teste dön <ArrowRight size={16} />
            </button>
          </div>
        )}

        <div className="flex items-end justify-between gap-4 mb-4">
          <h3 className="text-2xl md:text-3xl font-black">1 · Konuları seçin</h3>
          <button onClick={() => setSelectedTopics(allOn ? new Set() : new Set(topics))}
            className="font-mono text-sm underline underline-offset-4 hover:bg-yellow-300 px-1">
            {allOn ? 'Hiçbirini seçme' : 'Tümünü seç'}
          </button>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-10">
          {topics.map((t, i) => {
            const on = selectedTopics.has(t);
            const n = countFor(t);
            return (
              <button key={t} onClick={() => toggleTopic(t)} aria-pressed={on} disabled={n === 0}
                className={`text-left p-4 border-[3px] border-black flex flex-col gap-3 min-h-[124px] disabled:opacity-40 ${on ? 'bg-yellow-300 shadow-sm' : 'bg-white'}`}>
                <span className="flex items-center justify-between w-full">
                  <span className="font-mono text-xs font-bold">{pad(i + 1)}</span>
                  <span className={`w-6 h-6 border-[3px] border-black flex items-center justify-center ${on ? 'bg-black text-yellow-300' : 'bg-white'}`}>
                    {on && <Check size={14} strokeWidth={4} />}
                  </span>
                </span>
                <span className="font-sans font-extrabold text-[15px] leading-tight">{topicLabels[t]}</span>
                <span className="font-mono text-xs mt-auto">{n} vaka</span>
              </button>
            );
          })}
        </div>

        <h3 className="text-2xl md:text-3xl font-black mb-4">2 · Testi ayarlayın</h3>
        <div className="grid md:grid-cols-2 gap-3 mb-10">
          <div className="bg-white border-[3px] border-black p-4">
            <div className="font-mono text-xs font-bold uppercase tracking-wider mb-3">Soru sayısı</div>
            <div className="grid grid-cols-3 border-[3px] border-black" role="group" aria-label="Soru sayısı">
              {([10, 20, 'all'] as Limit[]).map((l, i) => (
                <button key={String(l)} onClick={() => setLimit(l)} aria-pressed={limit === l}
                  className={`py-2 font-bold ${i > 0 ? 'border-l-[3px] border-black' : ''} ${limit === l ? 'bg-black text-white' : 'bg-white hover:bg-yellow-100'}`}>
                  {l === 'all' ? `Tümü (${pool.length})` : l}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-700 mt-2">Vakalar seçili konulardan rastgele gelir; seçenekler her testte karıştırılır.</p>
          </div>
          <label className="bg-white border-[3px] border-black p-4 flex items-start gap-3 cursor-pointer">
            <input type="checkbox" checked={onlyNew} onChange={e => setOnlyNew(e.target.checked)} className="sr-only peer" />
            <span className={`w-6 h-6 mt-0.5 shrink-0 border-[3px] border-black flex items-center justify-center ${onlyNew ? 'bg-black text-yellow-300' : 'bg-white'} peer-focus-visible:outline peer-focus-visible:outline-[3px]`}>
              {onlyNew && <Check size={14} strokeWidth={4} />}
            </span>
            <span>
              <span className="font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"><Sparkles size={14} /> Yalnızca TEMD 2026 yenilikleri</span>
              <span className="block font-sans text-sm text-slate-700 mt-1 normal-case tracking-normal">2026 güncellemesiyle gelen konular: 1. saat OGTT, Ipswich testi, NAION, yeni KB hedefleri ve diğerleri ({cases.filter(c => c.isNew).length} vaka).</span>
            </span>
          </label>
        </div>

        <div className="bg-black text-white border-[3px] border-black p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="font-mono text-xs uppercase tracking-wider text-[#d4d4d4]">Hazır</div>
            <div className="text-3xl md:text-4xl font-black leading-none mt-1">{quizSize} <span className="text-lg font-bold">soru</span></div>
            <div className="font-mono text-xs text-[#d4d4d4] mt-1">{pool.length} vakalık havuzdan</div>
          </div>
          <button onClick={() => start(pool, quizSize)} disabled={pool.length === 0}
            className="bg-primary px-7 py-4 font-bold text-lg flex items-center justify-center gap-2 shadow-sm disabled:opacity-40 border-[3px] border-white">
            <Play size={20} /> Teste başla
          </button>
        </div>
        <p className="font-mono text-xs text-slate-700 mt-3 hidden md:block">Klavye: A-D veya 1-4 yanıt verir, ← → sorular arasında gezdirir.</p>
      </Shell>
    );
  }

  // ---------- Result screen ----------
  if (phase === 'result') {
    const correctCount = items.filter(isRight).length;
    const pct = Math.round((correctCount / items.length) * 100);
    const wrong = items.filter(it => !isRight(it));
    const skippedCount = items.filter(it => answers[it.c.id] === undefined).length;
    const byTopic = topics
      .map(t => {
        const inTopic = items.filter(it => it.c.topic === t);
        return { t, total: inTopic.length, ok: inTopic.filter(isRight).length };
      })
      .filter(x => x.total > 0);

    return (
      <Shell>
        <div className="grid md:grid-cols-[auto_1fr] gap-6 md:gap-10 items-end border-b-[3px] border-black pb-8 mb-8">
          <div>
            <div className="font-mono text-xs font-bold uppercase tracking-wider mb-2">Sonuç</div>
            <div className="num-outline font-mono font-bold leading-none text-[72px] md:text-[112px]">{correctCount}/{items.length}</div>
          </div>
          <div>
            <div className="text-3xl md:text-5xl font-black"><span className="hl">%{pct} doğru</span></div>
            <p className="text-slate-700 mt-3 md:text-lg">{verdict(pct)}{skippedCount > 0 && ` ${skippedCount} soru boş bırakıldı.`}</p>
          </div>
        </div>

        <h3 className="text-2xl font-black mb-4">Konulara göre</h3>
        <div className="space-y-3 mb-10">
          {byTopic.map(x => (
            <div key={x.t} className="grid grid-cols-[minmax(0,9rem)_1fr_auto] sm:grid-cols-[12rem_1fr_auto] items-center gap-3">
              <span className="font-semibold text-sm">{topicLabels[x.t]}</span>
              <span className="h-6 border-[3px] border-black bg-white relative" aria-hidden="true">
                <span className={`absolute inset-y-0 left-0 ${x.ok === x.total ? 'bg-green-400' : 'bg-yellow-300'}`} style={{ width: `${(x.ok / x.total) * 100}%` }} />
              </span>
              <span className="font-mono text-sm font-bold w-12 text-right">{x.ok}/{x.total}</span>
            </div>
          ))}
        </div>

        {wrong.length > 0 && (
          <div className="mb-10">
            <h3 className="text-2xl font-black mb-4">Gözden geçirin ({wrong.length})</h3>
            <div className="space-y-3">
              {wrong.map(it => (
                <details key={it.c.id} className="group bg-white border-[3px] border-black">
                  <summary className="cursor-pointer list-none p-4 flex items-start gap-3">
                    <span className="w-7 h-7 shrink-0 bg-[#ff5a47] border-[3px] border-black flex items-center justify-center">
                      {answers[it.c.id] === undefined ? <Flag size={14} /> : <X size={14} strokeWidth={4} />}
                    </span>
                    <span className="flex-1">
                      <span className="font-bold block">{it.c.title}</span>
                      <span className="font-mono text-xs">{topicLabels[it.c.topic]}{answers[it.c.id] === undefined && ' · boş'}</span>
                    </span>
                    <span className="font-mono text-xs underline underline-offset-4 group-open:hidden">Aç</span>
                    <span className="font-mono text-xs underline underline-offset-4 hidden group-open:inline">Kapat</span>
                  </summary>
                  <div className="px-4 pb-4 border-t-[3px] border-black pt-3 text-sm space-y-2">
                    <p><strong>Doğru yanıt:</strong> {it.options[it.correct]}</p>
                    <p className="text-slate-700">{it.c.explanation}</p>
                    {it.c.link && (
                      <Link to={it.c.link.path} className="inline-flex items-center gap-1 font-mono text-xs font-bold underline underline-offset-4 hover:bg-yellow-300">
                        {it.c.link.label} <ArrowUpRight size={14} />
                      </Link>
                    )}
                  </div>
                </details>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-end">
          {wrong.length > 0 && (
            <button onClick={() => start(wrong.map(w => w.c))}
              className="bg-primary px-6 py-3 font-bold flex items-center justify-center gap-2 shadow-sm border-[3px] border-black">
              <RotateCcw size={18} /> Yanlışları tekrar çöz
            </button>
          )}
          <button onClick={() => setPhase('select')}
            className="bg-white px-6 py-3 font-bold flex items-center justify-center gap-2 shadow-sm border-[3px] border-black">
            <RefreshCw size={18} /> Yeni test
          </button>
        </div>
      </Shell>
    );
  }

  // ---------- Quiz screen ----------
  const item = items[index];
  const selected = answers[item.c.id] ?? null;
  const answered = selected !== null;
  const isCorrect = selected === item.correct;
  const score = items.filter(isRight).length;
  const isLast = index === items.length - 1;

  return (
    <Shell>
      {/* Question map: each square is a question; colour shows the result, click to jump */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <span className="font-mono text-sm"><strong>Soru {index + 1}</strong> / {items.length}</span>
        <span className="flex items-center gap-4 font-mono text-sm">
          <span>Doğru: <strong>{score}</strong></span>
          <button onClick={finish} className="underline underline-offset-4 hover:bg-yellow-300 px-1">Testi bitir</button>
        </span>
      </div>
      <nav aria-label="Sorular" className="flex flex-wrap gap-1.5 mb-6">
        {items.map((it, i) => {
          const a = answers[it.c.id];
          const state = a === undefined ? 'bg-white' : a === it.correct ? 'bg-green-400' : 'bg-[#ff5a47]';
          return (
            <button key={it.c.id} onClick={() => goTo(i)} aria-current={i === index ? 'step' : undefined}
              aria-label={`Soru ${i + 1}${a === undefined ? '' : a === it.correct ? ', doğru' : ', yanlış'}`}
              className={`w-8 h-8 !min-h-0 border-black font-mono text-[11px] font-bold ${state} ${i === index ? 'border-[3px] outline outline-[3px] outline-offset-1 outline-black' : 'border-2'}`}>
              {i + 1}
            </button>
          );
        })}
      </nav>

      <article className="bg-white border-[3px] border-black shadow-sm">
        {/* Case file header */}
        <header className="bg-black text-white px-5 py-3 flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm font-bold">VAKA {pad(index + 1)}</span>
          <span className="font-mono text-xs bg-yellow-300 text-black px-2 py-0.5 border-2 border-yellow-300">{topicLabels[item.c.topic]}</span>
          {item.c.isNew && <span className="font-mono text-xs bg-white text-black px-2 py-0.5 flex items-center gap-1"><Sparkles size={12} /> TEMD 2026</span>}
        </header>

        <div className="p-5 md:p-8">
          <h3 className="text-2xl md:text-3xl font-black leading-tight mb-4">{item.c.title}</h3>
          <p className="text-slate-800 leading-relaxed md:text-lg">{item.c.description}</p>

          {/* Lines come from the 2px gap over a black background, so they never break;
              an odd last finding spans both columns instead of leaving an empty cell */}
          {item.c.findings && (
            <dl className="mt-5 grid sm:grid-cols-2 gap-[2px] bg-black border-[3px] border-black">
              {item.c.findings.map((f, i, arr) => {
                const { label, value } = splitFinding(f);
                return (
                  <div key={f} className={`bg-[#f2efe6] px-4 py-2.5 flex items-baseline justify-between gap-3 ${i === arr.length - 1 && i % 2 === 0 ? 'sm:col-span-2' : ''}`}>
                    <dt className="text-sm text-slate-700">{label}</dt>
                    {value && <dd className="font-mono text-sm font-bold text-right">{value}</dd>}
                  </div>
                );
              })}
            </dl>
          )}

          <h4 className="text-lg md:text-xl font-extrabold mt-8 mb-4">{item.c.question}</h4>

          <div className="space-y-3" role="group" aria-label="Seçenekler">
            {item.options.map((option, idx) => {
              const right = answered && idx === item.correct;
              const wrongPick = answered && idx === selected && !right;
              const tone = right ? 'bg-green-400' : wrongPick ? 'bg-[#ff5a47]' : answered ? 'bg-white opacity-55' : 'bg-white hover:bg-yellow-100';
              return (
                <button key={idx} onClick={() => choose(idx)} disabled={answered}
                  className={`w-full text-left border-[3px] border-black flex items-stretch ${tone} ${!answered ? 'shadow-sm' : ''}`}>
                  <span className={`w-12 shrink-0 flex items-center justify-center border-r-[3px] border-black font-mono font-bold ${right || wrongPick ? 'bg-black text-white' : 'bg-yellow-300'}`}>
                    {right ? <Check size={18} strokeWidth={4} /> : wrongPick ? <X size={18} strokeWidth={4} /> : letter(idx)}
                  </span>
                  <span className="p-3.5 md:p-4 text-[15px] leading-snug">{option}</span>
                </button>
              );
            })}
          </div>

          {answered && (
            <div className="mt-8 border-[3px] border-black" aria-live="polite">
              <div className={`px-4 py-2 border-b-[3px] border-black font-mono font-bold flex items-center gap-2 ${isCorrect ? 'bg-green-400' : 'bg-[#ff5a47]'}`}>
                {isCorrect ? <><Check size={18} strokeWidth={4} /> DOĞRU</> : <><X size={18} strokeWidth={4} /> YANLIŞ · doğru yanıt {letter(item.correct)}</>}
              </div>
              <div className="p-4 md:p-5 bg-white">
                <p className="leading-relaxed">{item.c.explanation}</p>
                {item.c.link && (
                  <Link to={item.c.link.path}
                    className="mt-4 inline-flex items-center gap-2 px-3 py-2 border-[3px] border-black bg-yellow-300 font-mono text-xs font-bold hover:bg-yellow-200">
                    Rehberde aç: {item.c.link.label} <ArrowUpRight size={14} />
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>

        <nav aria-label="Soru gezinme"
          className="sticky bottom-0 z-10 grid grid-cols-3 items-center gap-2 px-3 md:px-6 py-3 bg-white border-t-[3px] border-black">
          <button onClick={prev} disabled={index === 0}
            className="justify-self-start flex items-center gap-1.5 px-3 py-2 text-sm font-bold hover:bg-yellow-100 disabled:opacity-30 disabled:hover:bg-transparent">
            <ArrowLeft size={18} /> <span>Önceki</span>
          </button>
          <button onClick={toHome}
            className="justify-self-center flex items-center gap-1.5 px-3 py-2 text-sm font-bold hover:bg-yellow-100">
            <Home size={18} /> <span className="hidden sm:inline">Test ayarları</span>
          </button>
          <button onClick={next}
            className={`justify-self-end flex items-center gap-1.5 px-4 py-2 text-sm font-bold border-[3px] border-black ${answered ? 'bg-primary shadow-sm' : 'bg-white'}`}>
            {isLast ? <><span>Sonuçlar</span> <Flag size={18} /></>
              : answered ? <><span>Sonraki</span> <ArrowRight size={18} /></>
              : <><span>Atla</span> <ArrowRight size={18} /></>}
          </button>
        </nav>
      </article>
    </Shell>
  );
};

const Shell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <section id="cases" className="pt-10 md:pt-12 pb-16">
    <div className="container mx-auto px-4">
      <PageHeader no="06" title="Vaka Testleri">
        Birinci basamakta sık görülen {cases.length} vakayla kendinizi sınayın. Her açıklama, rehberin ilgili sekmesine bağlantı verir.
      </PageHeader>
      <div className="max-w-5xl mx-auto">{children}</div>
    </div>
  </section>
);

export default CaseStudies;
