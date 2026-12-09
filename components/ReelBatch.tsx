import React, { useState } from 'react';

type Reel = { id: number; angle: string; look: string; font: string; motion: string; script: string; prompt: string };
const concepts = [
  { angle: 'رحلة التحوّل', look: 'سينمائي دافئ، كهرماني وفحمي', font: 'خط عربي حديث وواضح', motion: 'انتقال بصري من الظلام للنور وحركة كاميرا متدرجة', beats: 'ابدأ بلحظة تردد، ثم أظهر خطوة أولى صغيرة، واختم بإحساس التقدم.' },
  { angle: 'السؤال المفاجئ', look: 'تصميم تحريري جريء، أزرق وأبيض', font: 'خط عربي عريض للعناوين', motion: 'حروف حركية وأشكال هندسية وانتقالات قص سريعة باعتدال', beats: 'ابدأ بسؤال يشد الانتباه، ثم أظهر إجابة مرئية، واختم بدعوة للاستكشاف.' },
  { angle: 'قصة من التفاصيل', look: 'لقطات ماكرو هادئة، أخضر رمادي وكريمي', font: 'خط عربي كلاسيكي', motion: 'رسم خطوط تدريجي وحركة طبقات بطيئة مع تفاصيل قريبة', beats: 'ابدأ بتفصيل غير متوقع، ثم اربطه بالفكرة، واختم بصورة تكشف المعنى.' },
  { angle: 'ثلاث خطوات عملية', look: 'رسوم مسطحة نظيفة، بنفسجي وليموني', font: 'خط عربي هندسي', motion: 'أيقونات مرسومة وحركة مرنة وانتقالات بالقناع', beats: 'اعرض التحدي، ثم ثلاث خطوات بصرية موجزة، واختم بالخطوة التالية.' },
  { angle: 'قبل وبعد', look: 'تكوين منقسم، مرجاني وكحلي', font: 'خط عربي مكثف', motion: 'كشف بانقسام الشاشة وتحريك العناصر من جانب لآخر', beats: 'اعرض الوضع الأول، ثم لحظة التغيير، ثم النتيجة المتوقعة دون اختلاق وعود.' },
  { angle: 'استعارة بصرية', look: 'عالم ورقي يدوي، طوبي وعاجي', font: 'خط عربي مستوحى من الكتابة اليدوية', motion: 'طبقات ورقية وقص متحرك وظلال ناعمة', beats: 'اختر استعارة تناسب الموضوع، واجعلها تتغير تدريجيًا لتوضيح الفكرة، ثم اختم بدعوة بسيطة.' },
];
const treatments = [
  { id: 'auto', label: 'تنوع مقترح لكل ريل', detail: '' },
  { id: 'paper', label: 'ورق مقصوص', detail: 'Layered cut-paper shapes, tactile edges and handmade stop-motion-inspired movement.' },
  { id: 'clay', label: 'صلصال متحرك', detail: 'Sculpted clay material, subtle fingerprints and expressive stop-motion-inspired movement.' },
  { id: 'cartoon', label: 'قصة كرتونية', detail: 'An original animated character with a consistent appearance, clearly staged actions and a simple visual story.' },
  { id: 'cinema', label: 'إعلان سينمائي', detail: 'Cinematic commercial direction with a consistent subject, motivated camera movement, light and continuity.' },
  { id: 'documentary', label: 'وثائقي', detail: 'Documentary storytelling with clear chronology, grounded claims, and sources checked separately.' },
];

export const ReelBatch: React.FC = () => {
  const [idea, setIdea] = useState('');
  const [count, setCount] = useState(3);
  const [treatment, setTreatment] = useState('auto');
  const [reels, setReels] = useState<Reel[]>([]);
  const [status, setStatus] = useState('');
  const generate = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = idea.trim();
    if (!subject) return;
    setReels(concepts.slice(0, count).map((c, i) => ({ id: i + 1, angle: c.angle, look: c.look, font: c.font, motion: c.motion,
      script: `الموضوع: ${subject}\nالزاوية: ${c.angle}\n${c.beats}`,
      prompt: `Create an original vertical 9:16 short video concept about: ${subject}. Narrative angle: ${c.angle}. Visual direction: ${c.look}. Motion direction: ${c.motion}. ${treatments.find(item => item.id === treatment)?.detail || ''} Story structure: ${c.beats} Compose purposeful visual action and readable pacing. No embedded text or logos. Add typography separately in editing; suggested type: ${c.font}. Do not make unverified claims.`
    })));
    setStatus('');
  };
  const textFor = (r: Reel) => `ريل ${r.id}: ${r.angle}\nالهوية: ${r.look}\nالخط المقترح: ${r.font}\nالحركة: ${r.motion}\n\nالستوري بورد المبدئي:\n${r.script}\n\nالأمر:\n${r.prompt}`;
  const copy = async (value: string) => { try { await navigator.clipboard.writeText(value); setStatus('تم نسخ الخطة'); } catch { setStatus('تعذر النسخ؛ حدد النص وانسخه يدويًا.'); } };
  const update = (id: number, key: 'script' | 'prompt', value: string) => setReels(current => current.map(r => r.id === id ? { ...r, [key]: value } : r));
  return <section className="mt-10 border-t border-slate-700 pt-8 text-right">
    <h3 className="text-2xl font-bold text-white">مجموعة ريلز متنوعة</h3>
    <p className="text-slate-400 mt-2 leading-7">حوّل موضوعًا واحدًا إلى خطط بزوايا وألوان وحركة وخطوط مقترحة مختلفة. هذه قوالب أولية قابلة للتعديل.</p>
    <form onSubmit={generate} className="mt-5 space-y-4">
      <label className="block">موضوع المجموعة<textarea required value={idea} onChange={e => setIdea(e.target.value)} rows={3} placeholder="مثال: دورة مسجلة لتعلم التصميم" className="block w-full mt-2 p-3 rounded-xl bg-slate-900 border border-slate-600 text-white" /></label>
      <label className="block">عدد الريلز<select value={count} onChange={e => setCount(Number(e.target.value))} className="block w-full sm:w-40 mt-2 p-3 rounded-xl bg-slate-900 border border-slate-600">{[2,3,4,5,6].map(n => <option key={n} value={n}>{n} ريلز</option>)}</select></label>
      <label className="block">اتجاه بصري اختياري<select value={treatment} onChange={e => setTreatment(e.target.value)} className="block w-full mt-2 p-3 rounded-xl bg-slate-900 border border-slate-600">{treatments.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
      <button type="submit" className="px-6 py-3 bg-indigo-500 hover:bg-indigo-400 rounded-xl font-bold text-white">إنشاء خطط الريلز</button>
    </form>
    {reels.length > 0 && <div className="mt-6 space-y-5"><div className="flex flex-wrap items-center gap-4"><h4 className="text-xl font-bold">خطط المجموعة</h4><button type="button" onClick={() => copy(reels.map(textFor).join('\n\n──────────\n\n'))} className="px-4 py-2 rounded-lg bg-slate-700">نسخ كل الخطط</button></div>
      <p className="text-sm text-slate-400">التنوع هنا مبني على قوالب محددة، ويحتاج مراجعة وتخصيصًا للموضوع. الخطوط اقتراحات وليست ملفات أو تطبيقًا داخل الفيديو. لم تُنشأ فيديوهات بعد.</p>
      {reels.map(r => <article key={r.id} className="p-5 rounded-xl bg-slate-900 border border-slate-700"><h5 className="text-lg font-bold text-indigo-300">ريل {r.id} — {r.angle}</h5><p className="mt-2 text-slate-300">الهوية: {r.look}</p><p className="mt-1 text-slate-300">الخط: {r.font}</p><p className="mt-1 text-slate-300">الحركة: {r.motion}</p><label className="block mt-4 text-slate-300">الستوري بورد المبدئي<textarea rows={4} value={r.script} onChange={e => update(r.id, 'script', e.target.value)} className="block w-full mt-2 p-3 rounded-lg bg-slate-800 border border-slate-600 text-white" /></label><label className="block mt-4 text-slate-300">أمر المشاهد<textarea dir="auto" rows={5} value={r.prompt} onChange={e => update(r.id, 'prompt', e.target.value)} className="block w-full mt-2 p-3 rounded-lg bg-slate-800 border border-slate-600 text-white" /></label><button type="button" onClick={() => copy(textFor(r))} className="mt-3 px-4 py-2 rounded-lg bg-slate-700">نسخ خطة الريل</button></article>)}
      <p role="status" className="text-emerald-300">{status}</p></div>}
  </section>;
};
