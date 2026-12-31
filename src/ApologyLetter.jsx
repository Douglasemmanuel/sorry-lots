'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Heart, SlidersHorizontal, X, Copy, Check, Printer, RotateCcw, Upload, Trash2 } from 'lucide-react';

const DEFAULT_DATA = {
  recipientName: 'My Pookie lady',
  senderName: 'Always Yours',
  dateText: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
  openingNote:
    'I am not writing this to rush your forgiveness, erase what happened, or ask you to pretend the hurt isn’t real. I built this quiet space simply to slow down, look clearly at the ways I failed you, and take full responsibility for my part in our pain.',
  videoMemory: {
    title: 'A Moment I Hold Close',
    caption: 'Every time I look at this, I am reminded of the quiet warmth between us—and how deeply I want to protect it moving forward.',
    date: 'A memory worth keeping',
    sourceType: null,
    url: '',
    fileName: '',
  },
  accountabilityItems: [
    { id: 'listening', title: 'I didn’t really listen', body: 'I was preparing my answer when I should have been hearing you. Next time I will let you finish and ask before I explain.', note: '' },
    { id: 'presence', title: 'I wasn’t present', body: 'I let other things take the attention you deserved. I will make time that is only ours, and keep it.', note: '' },
    { id: 'words', title: 'My words hurt you', body: 'Being upset did not give me the right to be careless. When I feel it rising, I will pause before I speak.', note: '' },
  ],
  readyMessage: 'Whenever you are ready, I would like to hear how this has been for you. If you need more time, that is okay.',
};

// Put these files in public/assets/ and match the names exactly (capital letters count)
const MEDIA = [
  'vide1.MP4', 'vide2.MP4', 'vide3.MP4', 'pic1.JPG',
  , 'pic4.JPG', 'pic5.JPG', 'pic6.JPG','pic2.jpg'  , 'last.PNG'
].map((name) => ({ name, url: `/assets/${name}`, type: /\.(mp4|webm|mov)$/i.test(name) ? 'file' : 'image' }));

function parseVideoUrl(input) {
  const url = (input || '').trim();
  const yt = url.match(/(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (yt) return { sourceType: 'embed', url: `https://www.youtube.com/embed/${yt[1]}?rel=0` };
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/([a-z0-9]+))?/i);
  if (vimeo) return { sourceType: 'embed', url: `https://player.vimeo.com/video/${vimeo[1]}${vimeo[2] ? `?h=${vimeo[2]}` : ''}` };
  return /^https?:\/\//i.test(url) ? { sourceType: 'url', url } : { sourceType: null, url: '' };
}

const field = 'w-full px-3 py-2 rounded-lg bg-white border border-[#2D2926]/20 text-sm focus:outline-none focus:border-[#C08575]';
const button = 'inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-[#2D2926]/20 text-sm hover:border-[#C08575] cursor-pointer';

// Defined outside Page so inputs keep focus while typing
function Field({ label, value, onChange, rows }) {
  const Tag = rows ? 'textarea' : 'input';
  return (
    <label className="block text-xs text-[#2D2926]/70">
      {label}
      <Tag rows={rows} value={value} onChange={(e) => onChange(e.target.value)} className={`${field} mt-1`} />
    </label>
  );
}

export default function Page() {
  const [isOpened, setIsOpened] = useState(false);
  const [data, setData] = useState(DEFAULT_DATA);
  const [expanded, setExpanded] = useState('listening');
  const [showDrawer, setShowDrawer] = useState(false);
  const [readyRevealed, setReadyRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [link, setLink] = useState('');
  const [linkError, setLinkError] = useState('');
  const [showGallery, setShowGallery] = useState(false);
  const objectUrlRef = useRef(null);
  const video = data.videoMemory;

  useEffect(() => {
    const font = document.createElement('link');
    font.rel = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&family=Inter:wght@300;400;500&display=swap';
    document.head.appendChild(font);
    return () => {
      font.remove();
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const update = (key, value) => setData((d) => ({ ...d, [key]: value }));
  const updateVideo = (changes) => setData((d) => ({ ...d, videoMemory: { ...d.videoMemory, ...changes } }));
  const updateNote = (id, note) =>
    setData((d) => ({ ...d, accountabilityItems: d.accountabilityItems.map((i) => (i.id === id ? { ...i, note } : i)) }));

  const releaseFile = () => {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = null;
  };

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    releaseFile();
    objectUrlRef.current = URL.createObjectURL(file);
    updateVideo({ sourceType: 'file', url: objectUrlRef.current, fileName: file.name });
    setLinkError('');
    e.target.value = '';
  };

  const handleLink = () => {
    const parsed = parseVideoUrl(link);
    if (!parsed.url) return setLinkError('Enter a full link starting with https://');
    releaseFile();
    updateVideo({ ...parsed, fileName: '' });
    setLinkError('');
  };

  const chooseMedia = (item) => {
    releaseFile();
    updateVideo({ sourceType: item.type, url: item.url, fileName: '' });
    setShowGallery(false);
  };

  const removeVideo = () => {
    releaseFile();
    updateVideo({ sourceType: null, url: '', fileName: '' });
    setLink('');
  };

  const reset = () => {
    releaseFile();
    setData(DEFAULT_DATA);
    setLink('');
    setReadyRevealed(false);
  };

  const copyLetter = async () => {
    const text = [
      data.dateText,
      `Dear ${data.recipientName},`,
      data.openingNote,
      ...data.accountabilityItems.map((i) => [i.title, i.body, i.note].filter(Boolean).join('\n')),
      data.readyMessage,
      data.senderName,
    ].join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert('Copying was blocked by your browser. Use Print instead.');
    }
  };

  return (
    <main
      className="min-h-screen bg-[#FAF7F2] text-[#2D2926] px-5 py-16"
      style={{ fontFamily: 'Inter, sans-serif' }}
    >
      <style>{`.serif{font-family:'Cormorant Garamond',Georgia,serif}`}</style>

      {/* <button onClick={() => setShowDrawer(true)} className={`${button} fixed top-4 right-4 z-10 bg-[#FAF7F2] print:hidden`}>
        <SlidersHorizontal className="w-4 h-4" /> Personalize
      </button> */}

      {!isOpened ? (
        <div className="min-h-[70vh] flex flex-col items-center justify-center text-center">
          <Heart className="w-8 h-8 text-[#C08575] mb-5" />
          <h1 className="serif text-4xl mb-8">A letter for {data.recipientName}</h1>
          <button onClick={() => setIsOpened(true)} className={button}>Open letter</button>
        </div>
      ) : (
        <article className="max-w-2xl mx-auto space-y-16">
          <header>
            <p className="text-sm text-[#2D2926]/60 mb-6">{data.dateText}</p>
            <h1 className="serif text-4xl sm:text-5xl mb-6">Dear {data.recipientName},</h1>
            <p className="serif text-2xl leading-relaxed whitespace-pre-line">{data.openingNote}</p>
          </header>

          <section className={video.url ? '' : 'print:hidden'}>
            <h2 className="serif text-3xl mb-4">{video.title}</h2>
            {video.url ? (
              <div className="aspect-video bg-black rounded-xl overflow-hidden print:hidden">
                {video.sourceType === 'image' ? (
                  <img src={video.url} alt={video.title} className="w-full h-full object-contain" />
                ) : video.sourceType === 'embed' ? (
                  <iframe src={video.url} title={video.title} className="w-full h-full" allow="encrypted-media; picture-in-picture" allowFullScreen />
                ) : (
                  <video src={video.url} controls playsInline className="w-full h-full object-contain" />
                )}
              </div>
            ) : (
              <button onClick={() => setShowGallery(true)} className={button}>see our little memeories</button>
            )}
            {video.url && (
              <button onClick={() => setShowGallery(true)} className={`${button} mt-3 print:hidden`}>Choose another</button>
            )}
            <p className="serif italic text-xl mt-4">{video.caption}</p>
            <p className="text-sm text-[#C08575] mt-1">{video.date}</p>
          </section>

          <section>
            <h2 className="serif text-3xl mb-4">What I’m taking responsibility for</h2>
            {data.accountabilityItems.map((item) => {
              const open = expanded === item.id;
              return (
                <div key={item.id} className="border-b border-[#2D2926]/15">
                  <button onClick={() => setExpanded(open ? null : item.id)} aria-expanded={open} className="w-full flex justify-between items-center py-4 text-left serif text-2xl cursor-pointer">
                    {item.title}
                    <ChevronDown className={`w-5 h-5 shrink-0 ${open ? 'rotate-180' : ''}`} />
                  </button>
                  <div className={`pb-5 leading-relaxed ${open ? '' : 'hidden print:block'}`}>
                    <p>{item.body}</p>
                    {item.note && <p className="serif italic text-xl mt-3">{item.note}</p>}
                  </div>
                </div>
              );
            })}
          </section>

          <section className="text-center">
            {!readyRevealed && (
              <button onClick={() => setReadyRevealed(true)} className={`${button} print:hidden`}>When you’re ready</button>
            )}
            <p className={`serif text-2xl ${readyRevealed ? '' : 'hidden print:block'}`}>{data.readyMessage}</p>
            <p className="serif italic text-3xl mt-10">{data.senderName}</p>
          </section>

          <footer className="flex flex-wrap justify-center gap-3 print:hidden">
            <button onClick={copyLetter} className={button}>
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy letter'}
            </button>
            <button onClick={() => window.print()} className={button}><Printer className="w-4 h-4" /> Print</button>
          </footer>
        </article>
      )}

      {showGallery && (
        <div role="dialog" aria-modal="true" aria-label="Choose a memory" className="fixed inset-0 z-30 overflow-y-auto bg-[#FAF7F2] p-5 print:hidden">
          <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-5">
              <h2 className="serif text-3xl">Choose a memory</h2>
              <button onClick={() => setShowGallery(false)} className={button}><X className="w-4 h-4" /> Back</button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {MEDIA.map((item) => (
                <button key={item.name} onClick={() => chooseMedia(item)} aria-label={`Choose ${item.name}`} className="aspect-square rounded-xl overflow-hidden bg-black border-2 border-transparent hover:border-[#C08575] focus-visible:border-[#C08575] cursor-pointer">
                  {item.type === 'file' ? (
                    <video src={`${item.url}#t=0.1`} muted playsInline preload="metadata" className="w-full h-full object-cover" />
                  ) : (
                    <img src={item.url} alt="" className="w-full h-full object-cover" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showDrawer && (
        <aside className="fixed inset-y-0 right-0 z-20 w-full max-w-sm overflow-y-auto bg-[#FFFDF9] border-l border-[#2D2926]/15 p-5 space-y-4 print:hidden">
          <div className="flex justify-between items-center">
            <h2 className="serif text-2xl">Personalize</h2>
            <button onClick={() => setShowDrawer(false)} aria-label="Close" className="cursor-pointer"><X className="w-5 h-5" /></button>
          </div>
          <Field label="Their name" value={data.recipientName} onChange={(v) => update('recipientName', v)} />
          <Field label="Your sign-off" value={data.senderName} onChange={(v) => update('senderName', v)} />
          <Field label="Date" value={data.dateText} onChange={(v) => update('dateText', v)} />
          <Field label="Opening note" rows={5} value={data.openingNote} onChange={(v) => update('openingNote', v)} />

          <label className={`${button} w-full`}>
            <Upload className="w-4 h-4" /> {video.fileName || 'Upload video'}
            <input type="file" accept="video/*" onChange={handleUpload} className="sr-only" />
          </label>
          <div className="flex gap-2">
            <input type="url" aria-label="Video link" placeholder="Or paste a video link" value={link} onChange={(e) => setLink(e.target.value)} className={field} />
            <button onClick={handleLink} className={button}>Add</button>
          </div>
          {linkError && <p className="text-xs text-red-700">{linkError}</p>}
          {video.url && <button onClick={removeVideo} className={button}><Trash2 className="w-4 h-4" /> Remove video</button>}
          <Field label="Video heading" value={video.title} onChange={(v) => updateVideo({ title: v })} />
          <Field label="Video date" value={video.date} onChange={(v) => updateVideo({ date: v })} />
          <Field label="Video caption" rows={3} value={video.caption} onChange={(v) => updateVideo({ caption: v })} />

          {data.accountabilityItems.map((item) => (
            <Field key={item.id} label={`Your own memory: ${item.title}`} rows={2} value={item.note} onChange={(v) => updateNote(item.id, v)} />
          ))}
          <Field label="Closing message" rows={3} value={data.readyMessage} onChange={(v) => update('readyMessage', v)} />
          <button onClick={reset} className={button}><RotateCcw className="w-4 h-4" /> Reset everything</button>
        </aside>
      )}
    </main>
  );
}
