import React, { useEffect, useRef, useState } from 'react';

const W = 540, H = 960, DURATION = 8;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
type Settings = { headline: string; accent: string; font: string };

function draw(ctx: CanvasRenderingContext2D, time: number, settings: Settings) {
  const t = Math.max(0, Math.min(DURATION, time));
  const { headline, accent, font } = settings;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#111520'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#242b38'; ctx.lineWidth = 1;
  for (let y = 120; y < 900; y += 64) for (let x = 48; x < 500; x += 64) { ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.stroke(); }
  ctx.textAlign = 'center'; ctx.direction = 'rtl'; ctx.fillStyle = '#a8b5c5'; ctx.font = `22px ${font}`; ctx.fillText('رحلة الفكرة', 270, 78);
  ctx.fillStyle = '#edf2f5'; ctx.font = `bold 45px ${font}`;
  const title = headline.trim().slice(0, 24) || 'فكرتك تبدأ هنا'; ctx.fillText(title, 270, 170, 455);
  const stations = [{ x: 84, y: 350, label: 'فكرة' }, { x: 456, y: 520, label: 'تجربة' }, { x: 100, y: 700, label: 'إنجاز' }];
  const points = [{ x: 84, y: 350 }, { x: 456, y: 520 }, { x: 100, y: 700 }, { x: 455, y: 760 }];
  const segment = Math.min(2, Math.floor(t / (DURATION / 3))); const q = smooth((t - segment * DURATION / 3) / (DURATION / 3));
  const a = points[segment], b = points[segment + 1]; const x = a.x + (b.x - a.x) * q, y = a.y + (b.y - a.y) * q - Math.sin(q * Math.PI) * 60;
  ctx.strokeStyle = '#354253'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(stations[0].x, stations[0].y); ctx.lineTo(stations[1].x, stations[1].y); ctx.lineTo(stations[2].x, stations[2].y); ctx.stroke();
  stations.forEach((s, i) => { const passed = t >= i * DURATION / 3; ctx.fillStyle = passed ? accent : '#3c4756'; ctx.beginPath(); ctx.arc(s.x, s.y, 10, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#e9eef4'; ctx.font = `26px ${font}`; ctx.fillText(s.label, s.x + (i === 1 ? -50 : 50), s.y - 35, 110); });
  ctx.strokeStyle = accent; ctx.globalAlpha = .3; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 36 + Math.sin(t * 4) * 4, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
  ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a8b5c5'; ctx.font = `22px ${font}`; ctx.fillText('معاينة محلية • دون صوت', 270, 896);
}

export const MotionLab: React.FC = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const settings = useRef<Settings>({ headline: 'فكرتك تبدأ هنا', accent: '#dfff50', font: 'Tahoma, sans-serif' });
  const raf = useRef(0), started = useRef(0), recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]), streamRef = useRef<MediaStream | null>(null);
  const [headline, setHeadline] = useState(settings.current.headline);
  const [accent, setAccent] = useState(settings.current.accent);
  const [font, setFont] = useState(settings.current.font);
  const [fontName, setFontName] = useState('خط الجهاز');
  const [recording, setRecording] = useState(false), [status, setStatus] = useState('');
  useEffect(() => { settings.current = { headline, accent, font }; }, [headline, accent, font]);
  useEffect(() => {
    const frame = (now: number) => { if (!started.current) started.current = now; const elapsed = (now - started.current) / 1000; const ctx = canvas.current?.getContext('2d'); if (ctx) draw(ctx, recording ? Math.min(elapsed, DURATION) : elapsed % DURATION, settings.current); if (recording && elapsed >= DURATION && recorder.current?.state === 'recording') recorder.current.stop(); raf.current = requestAnimationFrame(frame); };
    started.current = 0; raf.current = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf.current);
  }, [recording]);
  useEffect(() => () => { if (recorder.current?.state === 'recording') recorder.current.stop(); streamRef.current?.getTracks().forEach(track => track.stop()); }, []);
  async function loadFont(file?: File) { if (!file) return; try { const face = new FontFace('MJMotionUser', await file.arrayBuffer()); await face.load(); document.fonts.add(face); setFont('MJMotionUser'); setFontName(file.name); setStatus('تم تحميل الخط للمعاينة والتصدير في هذه الجلسة.'); } catch { setStatus('تعذر قراءة الخط. اختر ملف TTF أو OTF أو WOFF صالحًا.'); } }
  function exportVideo() {
    const el = canvas.current;
    if (!el || typeof el.captureStream !== 'function' || typeof MediaRecorder === 'undefined') { setStatus('التصدير غير متاح في هذا المتصفح؛ المعاينة ما زالت متاحة.'); return; }
    const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(type => MediaRecorder.isTypeSupported(type));
    if (!mime) { setStatus('هذا المتصفح لا يدعم تصدير WebM من اللوحة.'); return; }
    try {
      const stream = el.captureStream(30); streamRef.current = stream; const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3500000 }); chunks.current = []; recorder.current = rec;
      rec.ondataavailable = event => { if (event.data.size) chunks.current.push(event.data); };
      rec.onerror = () => { setStatus('تعذر التصدير. حاول مجددًا في متصفح يدعم WebM.'); setRecording(false); stream.getTracks().forEach(track => track.stop()); };
      rec.onstop = () => { stream.getTracks().forEach(track => track.stop()); if (chunks.current.length) { const blob = new Blob(chunks.current, { type: mime }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'mj-motion.webm'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 60000); setStatus('تم تجهيز ملف WebM الصامت للتنزيل.'); } else setStatus('لم يتوفر فيديو للتنزيل.'); setRecording(false); recorder.current = null; };
      started.current = 0; rec.start(250); setRecording(true); setStatus('جارٍ تسجيل المعاينة لمدة ٨ ثوانٍ. أبقِ الصفحة مفتوحة.');
    } catch { setRecording(false); streamRef.current?.getTracks().forEach(track => track.stop()); setStatus('تعذر بدء التصدير على هذا الجهاز.'); }
  }
  return <section className="mt-10 border-t border-slate-700 pt-8 text-right"><h3 className="text-2xl font-bold text-white">مختبر الحركة المتصلة</h3><p className="mt-2 text-slate-400">عنصر يتحرك بين محطات الفكرة في معاينة مدتها ٨ ثوانٍ. غيّر العنوان واللون والخط، ثم نزّل التجربة إذا دعم متصفحك ذلك.</p>
    <div className="mt-5 grid md:grid-cols-2 gap-6 items-start"><div className="space-y-4"><label className="block">العنوان<input maxLength={24} value={headline} disabled={recording} onChange={e => setHeadline(e.target.value)} className="block w-full mt-2 p-3 rounded-xl bg-slate-900 border border-slate-600 text-white" /></label><label className="block">لون الحركة<input type="color" value={accent} disabled={recording} onChange={e => setAccent(e.target.value)} className="block mt-2 h-12 w-20 rounded" /></label><label className="block">خط من جهازك<input type="file" accept=".ttf,.otf,.woff,.woff2" disabled={recording} onChange={e => loadFont(e.target.files?.[0])} className="block mt-2 text-sm" /></label><p className="text-sm text-slate-400">الخط: {fontName}؛ لا يُرفع إلى خادم.</p><button type="button" disabled={recording} onClick={exportVideo} className="px-5 py-3 bg-indigo-500 disabled:opacity-50 rounded-xl font-bold text-white">{recording ? 'جارٍ التسجيل…' : 'تنزيل المعاينة WebM'}</button><p role="status" className="text-sm text-emerald-300">{status}</p><p className="text-sm text-slate-400">النتيجة تجربة واحدة صامتة بصيغة WebM، وليست فيديو ذكاء اصطناعي أو مجموعة ريلز. دعم التصدير يختلف حسب الجهاز والمتصفح.</p></div><canvas ref={canvas} width={W} height={H} aria-label="معاينة حركة متصلة" className="w-full max-w-[270px] mx-auto rounded-xl border border-slate-700" /></div>
  </section>;
};
