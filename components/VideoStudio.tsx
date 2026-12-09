import React, { useMemo, useState } from 'react';
import { ReelBatch } from './ReelBatch';
import { MotionLab } from './MotionLab';

type Shot = { title: string; duration: number; action: string; camera: string; prompt: string };

export const VideoStudio: React.FC = () => {
  const [idea, setIdea] = useState('');
  const [audience, setAudience] = useState('');
  const [duration, setDuration] = useState(24);
  const [format, setFormat] = useState('9:16');
  const [shots, setShots] = useState<Shot[]>([]);
  const [copyStatus, setCopyStatus] = useState('');
  const [motion, setMotion] = useState<string[]>(['حركة النصوص', 'انتقال سلس']);
  const [fontFamily, setFontFamily] = useState('');
  const [fontName, setFontName] = useState('خط الجهاز');
  const [fontChoice, setFontChoice] = useState('system');
  const effects = ['حركة النصوص', 'انتقال سلس', 'جسيمات مضيئة', 'أشكال هندسية', 'كشف بالأقنعة', 'طبقات متحركة'];
  function toggleEffect(effect: string) {
    setMotion(current => current.includes(effect) ? current.filter(x => x !== effect) : [...current, effect]);
  }
  async function loadFont(file?: File) {
    if (!file) return;
    try {
      const buffer = await file.arrayBuffer();
      const face = new FontFace('MJLocalFont', buffer);
      await face.load();
      document.fonts.add(face);
      setFontFamily('MJLocalFont');
      setFontName(file.name);
      setFontChoice('local');
    } catch { setCopyStatus('تعذر قراءة الخط؛ اختر ملف TTF أو OTF صالحًا.'); }
  }
  const script = useMemo(() => shots.map((s, i) => `${i + 1}. ${s.title} (${s.duration} ثوانٍ)\n${s.action}\nالكاميرا: ${s.camera}\nأمر اللقطة: ${s.prompt}`).join('\n\n'), [shots]);
  function createPlan(e: React.FormEvent) {
    e.preventDefault();
    const subject = idea.trim();
    if (!subject) return;
    const length = Math.max(12, Math.min(60, Math.round(duration / 4) * 4));
    const seconds = length / 4;
    const viewer = audience.trim() || 'الجمهور المستهدف';
    const videoEffects = motion.filter(effect => effect !== 'حركة النصوص');
    const postProduction = motion.includes('حركة النصوص') ? 'Add animated typography later in editing, not inside the generated clip.' : '';
    const styles = [
      ['البداية', 'افتح بمشهد بصري يجذب الانتباه ويمهد للفكرة.', 'لقطة واسعة مع اقتراب بطيء'],
      ['تقديم الفكرة', 'أظهر الفكرة بوضوح من خلال فعل بصري مناسب.', 'لقطة متوسطة مع حركة تتبع جانبية'],
      ['التفاصيل', 'اقترب من التفاصيل التي توضح الفكرة للجمهور.', 'لقطة قريبة مع حركة كاميرا دائرية هادئة'],
      ['النهاية', 'اختم بمشهد متماسك ومساحة لرسالة ختامية يحددها صاحب المشروع.', 'لقطة متوسطة مع تراجع تدريجي'],
    ];
    setShots(styles.map(([title, action, camera]) => ({title, duration: seconds, action, camera,
      prompt: `Create a cinematic ${format} video shot for this idea: ${subject}. Intended audience: ${viewer}. Scene purpose: ${action} Camera: ${camera}. Motion direction: ${videoEffects.length ? videoEffects.join('، ') : 'purposeful cinematic movement'}; combine these techniques only where they serve the story. Natural movement, coherent lighting, consistent characters and setting, no written text or logos. ${postProduction} Duration: approximately ${seconds} seconds.`})));
    setCopyStatus('');
  }
  async function copy(text: string) {
    try { await navigator.clipboard.writeText(text); setCopyStatus('تم النسخ'); }
    catch { setCopyStatus('تعذر النسخ تلقائيًا؛ يمكنك تحديد النص ونسخه.'); }
  }
  return <main dir="rtl" className="w-full max-w-5xl mx-auto bg-slate-800/50 rounded-2xl border border-slate-700 p-5 sm:p-10">
    <div className="text-right"><span className="text-indigo-300 text-sm font-bold">MJ MOTION STUDIO</span><h2 className="text-3xl sm:text-4xl font-bold text-white mt-2">من فكرتك إلى خطة فيديو</h2><p className="text-slate-400 mt-3 leading-7">ابدأ بالسيناريو ولوحات اللقطات، ثم جهّز أوامر المشاهد السينمائية.</p></div>
    <form onSubmit={createPlan} className="mt-8 space-y-5 text-right">
      <label className="block text-slate-200">فكرة الفيديو<textarea required value={idea} onChange={e => setIdea(e.target.value)} rows={4} placeholder="اشرح الفكرة والرسالة التي تريد إيصالها" className="block w-full mt-2 p-4 rounded-xl bg-slate-900 border border-slate-600 text-white" /></label>
      <div className="grid sm:grid-cols-3 gap-4"><label>الجمهور<input value={audience} onChange={e => setAudience(e.target.value)} placeholder="اختياري" className="block w-full mt-2 p-3 rounded-xl bg-slate-900 border border-slate-600" /></label><label>المدة بالثواني<input type="number" min={12} max={60} step={4} value={duration} onChange={e => setDuration(Number(e.target.value))} className="block w-full mt-2 p-3 rounded-xl bg-slate-900 border border-slate-600" /></label><label>المقاس<select value={format} onChange={e => setFormat(e.target.value)} className="block w-full mt-2 p-3 rounded-xl bg-slate-900 border border-slate-600"><option>9:16</option><option>16:9</option></select></label></div>
      <fieldset><legend className="text-slate-200 font-semibold">أساليب الموشن جرافيك</legend><p className="text-slate-400 text-sm mt-2">اختر أكثر من حركة لدمجها في أوامر اللقطات.</p><div className="flex flex-wrap gap-2 mt-3">{effects.map(effect => <button key={effect} type="button" aria-pressed={motion.includes(effect)} onClick={() => toggleEffect(effect)} className={`px-4 py-2 rounded-full border text-sm ${motion.includes(effect) ? 'bg-indigo-500 border-indigo-400 text-white' : 'bg-slate-900 border-slate-600 text-slate-300'}`}>{effect}</button>)}</div></fieldset>
      <div className="rounded-xl bg-slate-900 p-4 border border-slate-700"><label className="block font-semibold">اختيار الخط<select value={fontChoice} onChange={e => { const value=e.target.value; setFontChoice(value); setFontFamily(({system:'',sans:'Tahoma, Arial, sans-serif',serif:'Georgia, serif',local:'MJLocalFont'} as Record<string,string>)[value] || ''); }} className="block w-full mt-2 p-3 rounded-xl bg-slate-800 border border-slate-600"><option value="system">خط الجهاز الافتراضي</option><option value="sans">خط واضح وبسيط</option><option value="serif">خط كلاسيكي</option>{fontName !== 'خط الجهاز' && <option value="local">{fontName}</option>}</select></label><label className="block font-semibold mt-4">أو أضف خطًا من مجموعتك<input type="file" accept=".ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2" onChange={e => loadFont(e.target.files?.[0])} className="block w-full mt-3 text-sm text-slate-300" /></label><p className="text-slate-400 text-sm mt-3">الخط يُعرض داخل المتصفح على جهازك. اختيار الخط هنا للمعاينة فقط ولا يضيفه تلقائيًا إلى فيديو Flow. مظهر الخطوط الجاهزة يعتمد على جهازك.</p><div className="text-3xl text-white mt-4" style={{fontFamily: fontFamily || 'inherit'}}>فكرتك تستاهل تبدأ</div><p className="text-xs text-slate-500 mt-2">{fontName}</p></div>
      <button type="submit" className="w-full sm:w-auto px-8 py-3 bg-indigo-500 hover:bg-indigo-400 rounded-xl font-bold text-white">إعداد خطة المشاهد</button>
      <p className="text-sm text-slate-400">الخطة الأولية قالب قابل للتعديل يُنشأ على جهازك، وليست سيناريو مولّدًا بالذكاء الاصطناعي.</p>
    </form>
    {shots.length > 0 && <section className="mt-10 text-right"><div className="flex flex-wrap gap-4 justify-between items-center"><h3 className="text-2xl font-bold">الستوري بورد النصي</h3><button onClick={() => copy(script)} className="px-4 py-2 rounded-lg bg-slate-700">نسخ الخطة</button></div><p className="text-slate-400 mt-2">أربع لقطات مقترحة؛ عدّل الوصف قبل الاستخدام. لم تُنشأ صور أو فيديو بعد.</p><div className="grid sm:grid-cols-2 gap-4 mt-5">{shots.map((shot, index) => <article key={index} className="rounded-xl bg-slate-900 border border-slate-700 p-5"><div className="text-indigo-300 font-semibold">{String(index + 1).padStart(2, '0')} / {shot.duration} ثوانٍ</div><h4 className="text-xl font-bold mt-2">{shot.title}</h4><p className="mt-3 text-slate-300">{shot.action}</p><p className="mt-2 text-sm text-slate-400">الكاميرا: {shot.camera}</p><label className="block mt-4 text-sm text-slate-400">أمر اللقطة<textarea dir="auto" rows={5} value={shot.prompt} onChange={e => setShots(current => current.map((s, i) => i === index ? {...s, prompt: e.target.value} : s))} className="block w-full mt-2 p-3 text-sm rounded-lg bg-slate-800 border border-slate-600 text-slate-100" /></label><button onClick={() => copy(shot.prompt)} className="mt-3 px-4 py-2 rounded-lg bg-slate-700">نسخ أمر اللقطة</button></article>)}</div><p role="status" className="text-emerald-300 mt-3">{copyStatus}</p></section>}
    <MotionLab />
    <ReelBatch />
    <section className="mt-10 border-t border-slate-700 pt-6 text-right"><h3 className="text-xl font-bold">إنتاج اللقطات والمونتاج</h3><p className="text-slate-400 mt-2 leading-7">يمكنك نسخ أوامر اللقطات إلى Flow، ثم تحرير النتائج في OpenMotion. الاتصال التلقائي والتصدير داخل هذه الصفحة لم يُفعّلا بعد.</p><div className="flex flex-wrap gap-3 mt-4"><a href="https://flow.google.com/" target="_blank" rel="noreferrer" className="px-4 py-2 rounded-lg bg-slate-700">فتح Google Flow</a><a href="https://open-design.ai/motion/" target="_blank" rel="noreferrer" className="px-4 py-2 rounded-lg bg-slate-700">فتح OpenMotion</a></div></section>
  </main>;
};
