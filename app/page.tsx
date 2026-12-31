"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Heart, Search, Volume2, Square, Plus, MessageCircle,
  Utensils, ShoppingBag, HeartPulse, Smile, House, Siren, Pencil,
  Check, X, Star, ChevronRight, Menu, Upload
} from "lucide-react";

type Language = "en" | "hi";
type Phrase = { id: string; category: string; en: string; hi: string; image?: string; custom?: boolean };

const STORAGE_KEY = "speakeasy-phrases";
const FALLBACK_IMAGE = "/pictograms/custom.png";
const pic = (name: string) => `/pictograms/${name}.png`;

const categories = [
  { id: "requests", en: "Basic requests", hi: "सामान्य अनुरोध", icon: MessageCircle, color: "blue" },
  { id: "food", en: "Food & drinks", hi: "खाना और पेय", icon: Utensils, color: "orange" },
  { id: "orders", en: "Orders", hi: "ऑर्डर", icon: ShoppingBag, color: "violet" },
  { id: "health", en: "Health", hi: "स्वास्थ्य", icon: HeartPulse, color: "rose" },
  { id: "feelings", en: "Feelings", hi: "भावनाएँ", icon: Smile, color: "amber" },
  { id: "daily", en: "Daily activities", hi: "दैनिक गतिविधियाँ", icon: House, color: "green" },
  { id: "emergency", en: "Emergency", hi: "आपातकाल", icon: Siren, color: "red" },
  { id: "custom", en: "My phrases", hi: "मेरे वाक्य", icon: Pencil, color: "slate" },
];

const starter: Phrase[] = [
  { id:"p1",category:"requests",en:"I want water, please.",hi:"मुझे पानी चाहिए, कृपया।",image:pic("water") },
  { id:"p2",category:"requests",en:"Please help me.",hi:"कृपया मेरी मदद कीजिए।",image:pic("help") },
  { id:"p3",category:"requests",en:"I don't understand.",hi:"मुझे समझ नहीं आया।",image:pic("confused") },
  { id:"p4",category:"requests",en:"Please wait a moment.",hi:"कृपया एक मिनट रुकिए।",image:pic("wait") },
  { id:"p5",category:"food",en:"I am hungry.",hi:"मुझे भूख लगी है।",image:pic("hungry") },
  { id:"p6",category:"food",en:"I would like some tea.",hi:"मुझे चाय चाहिए।",image:pic("tea") },
  { id:"p7",category:"food",en:"I am thirsty.",hi:"मुझे प्यास लगी है।",image:pic("thirsty") },
  { id:"p8",category:"food",en:"The food is delicious.",hi:"खाना स्वादिष्ट है।",image:pic("delicious") },
  { id:"p9",category:"orders",en:"I would like to see the menu.",hi:"मैं मेन्यू देखना चाहता/चाहती हूँ।",image:pic("menu") },
  { id:"p10",category:"orders",en:"I would like to place an order.",hi:"मैं ऑर्डर देना चाहता/चाहती हूँ।",image:pic("order") },
  { id:"p11",category:"orders",en:"Please bring the bill.",hi:"कृपया बिल ले आइए।",image:pic("bill") },
  { id:"p12",category:"health",en:"I am not feeling well.",hi:"मेरी तबीयत ठीक नहीं है।",image:pic("unwell") },
  { id:"p13",category:"health",en:"I am in pain.",hi:"मुझे दर्द हो रहा है।",image:pic("pain") },
  { id:"p14",category:"health",en:"Please call a doctor.",hi:"कृपया डॉक्टर को बुलाइए।",image:pic("doctor") },
  { id:"p15",category:"feelings",en:"I am happy.",hi:"मैं खुश हूँ।",image:pic("happy") },
  { id:"p16",category:"feelings",en:"I am worried.",hi:"मैं चिंतित हूँ।",image:pic("worried") },
  { id:"p17",category:"feelings",en:"I need some quiet time.",hi:"मुझे थोड़ी शांति चाहिए।",image:pic("quiet") },
  { id:"p18",category:"daily",en:"I want to sleep.",hi:"मैं सोना चाहता/चाहती हूँ।",image:pic("sleep") },
  { id:"p19",category:"daily",en:"I need to use the bathroom.",hi:"मुझे बाथरूम जाना है।",image:pic("bathroom") },
  { id:"p20",category:"daily",en:"Please turn on the light.",hi:"कृपया लाइट चालू कर दीजिए।",image:pic("light") },
  { id:"p21",category:"emergency",en:"This is an emergency. Please help!",hi:"यह आपातकाल है। कृपया मदद कीजिए!",image:pic("emergency") },
  { id:"p22",category:"emergency",en:"Please call my family.",hi:"कृपया मेरे परिवार को फोन कीजिए।",image:pic("family") },
  { id:"p23",category:"emergency",en:"I need immediate medical help.",hi:"मुझे तुरंत चिकित्सा सहायता चाहिए।",image:pic("ambulance") },
];

export default function Home() {
  const [language, setLanguage] = useState<Language>("en");
  const [activeCategory, setActiveCategory] = useState("requests");
  const [phrases, setPhrases] = useState<Phrase[]>(starter);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [showFavorites, setShowFavorites] = useState(false);
  const [customText, setCustomText] = useState("");
  const [customHindi, setCustomHindi] = useState("");
  const [showComposer, setShowComposer] = useState(false);
  const [customImage, setCustomImage] = useState<string | null>(null);
  const [composerError, setComposerError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceChoice, setVoiceChoice] = useState<"female" | "male">("female");
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const savedFavs = localStorage.getItem("speakeasy-favorites");
      const parsed = saved ? JSON.parse(saved) : null;
      if (Array.isArray(parsed)) setPhrases([...starter, ...parsed.filter((p: Phrase) => p && p.custom)]);
      if (savedFavs) setFavorites(JSON.parse(savedFavs));
    } catch { /* Ignore invalid local browser data and keep starter phrases. */ }
    setReady(true);
    if ("speechSynthesis" in window) {
      const load = () => setVoices(window.speechSynthesis.getVoices());
      load();
      window.speechSynthesis.onvoiceschanged = load;
    }
    return () => { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); };
  }, []);

  const active = categories.find(c => c.id === activeCategory) ?? categories[0];
  const visiblePhrases = useMemo(() => {
    let list = showFavorites
      ? phrases.filter(p => favorites.includes(p.id))
      : activeCategory === "custom"
        ? phrases.filter(p => p.custom)
        : phrases.filter(p => p.category === activeCategory && !p.custom);
    if (search.trim()) {
      const q = search.toLocaleLowerCase();
      list = phrases.filter(p => `${p.en} ${p.hi}`.toLocaleLowerCase().includes(q));
    }
    return list;
  }, [phrases, activeCategory, search, showFavorites, favorites]);

  const speak = (phrase: Phrase) => {
    if (!("speechSynthesis" in window)) {
      alert("Speech playback is not supported in this browser. Please try a recent version of Chrome, Edge or Safari.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(phrase[language]);
    const langPrefix = language === "hi" ? "hi" : "en";
    const matching = voices.filter(v => v.lang.toLowerCase().startsWith(langPrefix));
    const genderMatches = matching.filter(v => voiceChoice === "female"
      ? /female|woman|zira|samantha|karen|moira|veena|heera|lekha/i.test(v.name)
      : /male|man|david|mark|daniel|rishi|hemant/i.test(v.name));
    utterance.voice = genderMatches[0] ?? matching[0] ?? null;
    utterance.lang = language === "hi" ? "hi-IN" : "en-IN";
    utterance.rate = 0.9;
    utterance.pitch = voiceChoice === "female" ? 1.08 : 0.92;
    utterance.onstart = () => setSpeakingId(phrase.id);
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    window.speechSynthesis.speak(utterance);
  };

  const stop = () => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeakingId(null);
  };

  const closeComposer = () => {
    setShowComposer(false); setCustomText(""); setCustomHindi("");
    setCustomImage(null); setComposerError("");
  };

  // Shrinks the chosen picture to 256x256 so many pictures fit in the device's storage.
  const handleImageFile = (file?: File) => {
    setComposerError("");
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setComposerError(label("Please choose a PNG picture.", "कृपया PNG तस्वीर चुनें।"));
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const size = 256;
      const canvas = document.createElement("canvas");
      canvas.width = size; canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx || !img.width || !img.height) {
        URL.revokeObjectURL(url);
        setComposerError(label("That picture could not be read. Please try another.", "यह तस्वीर पढ़ी नहीं जा सकी। कृपया दूसरी चुनें।"));
        return;
      }
      const scale = Math.min(size / img.width, size / img.height);
      const w = img.width * scale, h = img.height * scale;
      ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
      setCustomImage(canvas.toDataURL("image/png"));
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setComposerError(label("That picture could not be read. Please try another.", "यह तस्वीर पढ़ी नहीं जा सकी। कृपया दूसरी चुनें।"));
    };
    img.src = url;
  };

  const addPhrase = () => {
    if (!customText.trim()) return;
    const newPhrase: Phrase = {
      id: `custom-${Date.now()}`, category: "custom",
      en: customText.trim(), hi: customHindi.trim() || customText.trim(), custom: true,
      ...(customImage ? { image: customImage } : {})
    };
    const customOnly = [...phrases.filter(p => p.custom), newPhrase];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customOnly));
    } catch {
      setComposerError(label(
        "Could not save on this device. Try a smaller picture or delete some of your phrases.",
        "इस डिवाइस पर सहेजा नहीं जा सका। छोटी तस्वीर चुनें या कुछ वाक्य हटाएँ।"));
      return;
    }
    setPhrases([...starter, ...customOnly]);
    closeComposer(); setActiveCategory("custom"); setShowFavorites(false); setSearch("");
  };

  const toggleFavorite = (id: string) => {
    const next = favorites.includes(id) ? favorites.filter(x => x !== id) : [...favorites, id];
    setFavorites(next);
    localStorage.setItem("speakeasy-favorites", JSON.stringify(next));
  };

  const removeCustom = (id: string) => {
    const next = phrases.filter(p => p.id !== id);
    setPhrases(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next.filter(p => p.custom))); } catch { /* keep the on-screen list even if storage fails */ }
    if (speakingId === id) stop();
  };

  const favoritePhrases = phrases.filter(p => favorites.includes(p.id));
  const label = (en: string, hi: string) => language === "en" ? en : hi;

  return (
    <main className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white"><Volume2 size={23}/></div>
            <div><div className="text-xl font-extrabold tracking-tight text-slate-900">SpeakEasy</div><div className="text-xs text-slate-500">{label("Communication made easier","आसान संवाद")}</div></div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1 rounded-xl bg-slate-100 p-1 sm:flex">
              <button onClick={() => setLanguage("en")} className={`rounded-lg px-3 py-2 text-sm font-semibold ${language==="en"?"bg-white text-blue-700 shadow-sm":"text-slate-600"}`}>English</button>
              <button onClick={() => setLanguage("hi")} className={`rounded-lg px-3 py-2 text-sm font-semibold ${language==="hi"?"bg-white text-blue-700 shadow-sm":"text-slate-600"}`}>हिन्दी</button>
            </div>
            <select aria-label="Speech voice preference" value={voiceChoice} onChange={e=>setVoiceChoice(e.target.value as "female"|"male")} className="max-w-[112px] rounded-xl border border-slate-200 bg-white px-2 py-2 text-sm">
              <option value="female">Female voice</option><option value="male">Male voice</option>
            </select>
            <button onClick={stop} title="Stop speech" className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"><Square size={16}/></button>
          </div>
        </div>
        <div className="mx-auto flex max-w-7xl gap-2 px-4 pb-3 sm:hidden">
          <button onClick={()=>setLanguage("en")} className={`flex-1 rounded-lg py-2 text-sm font-semibold ${language==="en"?"bg-blue-600 text-white":"bg-slate-100"}`}>English</button>
          <button onClick={()=>setLanguage("hi")} className={`flex-1 rounded-lg py-2 text-sm font-semibold ${language==="hi"?"bg-blue-600 text-white":"bg-slate-100"}`}>हिन्दी</button>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-6 lg:py-8">
        <aside className="min-w-0">
          <div className="mb-3 hidden items-center justify-between lg:flex"><h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">{label("Categories","श्रेणियाँ")}</h2><Menu size={17} className="text-slate-400 lg:hidden"/></div>
          <nav className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-1 lg:overflow-visible lg:px-0 lg:pb-0">
            {categories.map(cat => {
              const Icon = cat.icon; const selected = activeCategory === cat.id;
              return <button key={cat.id} onClick={()=>{setActiveCategory(cat.id);setSearch("");setShowFavorites(false);}} className={`flex min-h-[58px] shrink-0 items-center gap-3 rounded-2xl border px-3 py-3 text-left transition lg:shrink ${selected?"border-blue-200 bg-blue-50 text-blue-800 shadow-sm":"border-transparent bg-white text-slate-700 hover:border-slate-200 hover:bg-slate-50"}`}>
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${selected?"bg-blue-600 text-white":"bg-slate-100 text-slate-600"}`}><Icon size={19}/></span>
                <span className="min-w-0 flex-1 whitespace-nowrap text-sm font-semibold lg:whitespace-normal">{label(cat.en,cat.hi)}</span>
                {selected && <ChevronRight size={16} className="hidden lg:block"/>}
              </button>;
            })}
          </nav>
          <div className="mt-5 hidden rounded-2xl border border-blue-100 bg-blue-50 p-4 lg:block">
            <div className="mb-2 flex items-center gap-2 font-bold text-blue-900"><Heart size={17}/> {label("Quick tip","छोटी सलाह")}</div>
            <p className="text-sm leading-6 text-blue-800">{label("Tap any phrase to speak it aloud. You can change the language at any time.","किसी भी वाक्य को बोलने के लिए उस पर टैप करें। आप कभी भी भाषा बदल सकते हैं।")}</p>
          </div>
        </aside>

        <section className="min-w-0">
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><p className="mb-1 text-sm font-semibold text-blue-600">{label("YOUR COMMUNICATION SPACE","आपका संवाद स्थान")}</p><h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{showFavorites ? label("Favourites","पसंदीदा") : label(active.en,active.hi)}</h1><p className="mt-1 hidden text-slate-500 sm:block">{label("Choose a message and SpeakEasy will say it for you.","एक संदेश चुनें और SpeakEasy उसे आपके लिए बोलेगा।")}</p></div>
            <button onClick={()=>setShowComposer(true)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700"><Plus size={18}/> {label("Add my phrase","वाक्य जोड़ें")}</button>
          </div>

          <div className="mb-5 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={19}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={label("Search messages...","संदेश खोजें...")} className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 outline-none focus:border-blue-400"/></div>
            <button onClick={()=>{setShowFavorites(v=>!v);setSearch("");}} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"><Star size={17}/> {label(`Favourites (${favoritePhrases.length})`,`पसंदीदा (${favoritePhrases.length})`)}</button>
          </div>

          {showComposer && <div className="mb-5 rounded-2xl border border-blue-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between"><h3 className="font-bold">{label("Create a custom phrase","अपना वाक्य बनाएँ")}</h3><button onClick={closeComposer} aria-label="Close" className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-slate-100"><X size={19}/></button></div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-semibold text-slate-600">{label("English phrase","अंग्रेज़ी वाक्य")}<input value={customText} onChange={e=>setCustomText(e.target.value)} placeholder="e.g. Please open the window" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal text-slate-900"/></label>
              <label className="text-sm font-semibold text-slate-600">हिन्दी वाक्य<input lang="hi" value={customHindi} onChange={e=>setCustomHindi(e.target.value)} placeholder="उदाहरण: कृपया खिड़की खोलें" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal text-slate-900"/></label>
            </div>
            <div className="mt-4 flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={customImage ?? FALLBACK_IMAGE} alt="" width={96} height={96} className="h-24 w-24 shrink-0 rounded-2xl border border-slate-200 bg-slate-100 object-contain"/>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-600">{label("Picture (optional)","तस्वीर (वैकल्पिक)")}</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" onClick={()=>fileInput.current?.click()} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"><Upload size={16}/> {customImage ? label("Change picture","तस्वीर बदलें") : label("Upload PNG picture","PNG तस्वीर चुनें")}</button>
                  {customImage && <button type="button" onClick={()=>setCustomImage(null)} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"><X size={16}/> {label("Remove picture","तस्वीर हटाएँ")}</button>}
                </div>
                <p className="mt-2 text-xs text-slate-500">{label("Pictures and phrases are saved on this device only.","तस्वीरें और वाक्य केवल इसी डिवाइस पर सहेजे जाते हैं।")}</p>
                <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={e=>{handleImageFile(e.target.files?.[0]); e.target.value="";}}/>
              </div>
            </div>
            {composerError && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{composerError}</p>}
            <div className="mt-3 flex flex-wrap justify-end gap-2"><button onClick={closeComposer} className="min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">{label("Cancel","रद्द करें")}</button><button disabled={!customText.trim()} onClick={addPhrase} className="min-h-[44px] rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"><Check size={16} className="mr-1 inline"/> {label("Save phrase","वाक्य सहेजें")}</button></div>
          </div>}

          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
            {visiblePhrases.map(phrase => {
              const isSpeaking = speakingId === phrase.id;
              const other: Language = language === "en" ? "hi" : "en";
              const isFav = favorites.includes(phrase.id);
              return <div key={phrase.id} className={`relative rounded-3xl border bg-white shadow-sm transition active:scale-[0.98] ${isSpeaking?"border-blue-400 ring-4 ring-blue-100":"border-slate-200 hover:shadow-md"}`}>
                <button onClick={()=>speak(phrase)} aria-label={`${label("Speak","बोलें")}: ${phrase[language]}`} className="flex min-h-[262px] w-full flex-col items-center rounded-3xl px-2.5 pb-3 pt-11 text-center sm:px-4 sm:pb-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={phrase.image ?? FALLBACK_IMAGE} alt="" width={144} height={144} decoding="async"
                    onError={e=>{ if (!e.currentTarget.src.endsWith(FALLBACK_IMAGE)) e.currentTarget.src = FALLBACK_IMAGE; }}
                    className={`h-28 w-28 rounded-2xl object-contain sm:h-36 sm:w-36 ${phrase.custom && phrase.image ? "bg-slate-100" : ""} ${isSpeaking?"ring-4 ring-blue-300":""}`}/>
                  <span lang={language} className="mt-3 text-base font-bold leading-snug text-slate-900 sm:text-lg">{phrase[language]}</span>
                  <span lang={other} className="mt-1 text-sm leading-snug text-slate-500">{phrase[other]}</span>
                  <span className="mt-auto flex items-center gap-1.5 pt-3 text-xs font-semibold text-blue-600 sm:text-sm"><Volume2 size={16}/>{isSpeaking?label("Speaking...","बोल रहा है..."):label("Tap to speak","बोलने के लिए टैप करें")}</span>
                </button>
                <button onClick={()=>toggleFavorite(phrase.id)} aria-label="Toggle favourite" aria-pressed={isFav} className={`absolute right-1 top-1 flex h-11 w-11 items-center justify-center rounded-full ${isFav?"text-amber-500":"text-slate-400 hover:text-amber-500"}`}><Star size={20} fill={isFav?"currentColor":"none"}/></button>
                {phrase.custom && <button onClick={()=>removeCustom(phrase.id)} aria-label="Delete custom phrase" className="absolute left-1 top-1 flex h-11 w-11 items-center justify-center rounded-full text-slate-400 hover:bg-red-50 hover:text-red-600"><X size={18}/></button>}
              </div>;
            })}
          </div>
          {visiblePhrases.length===0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"><MessageCircle className="mx-auto mb-3 text-slate-400" size={30}/><h3 className="font-bold text-slate-800">{label("No messages found","कोई संदेश नहीं मिला")}</h3><p className="mt-1 text-sm text-slate-500">{label("Try another search or add your own phrase.","दूसरी खोज करें या अपना वाक्य जोड़ें।")}</p></div>}
          <div className="mt-6 flex flex-col gap-2 rounded-2xl bg-slate-900 p-4 text-white sm:flex-row sm:items-center sm:justify-between">
            <div><div className="font-bold">{label("Speech controls","आवाज़ नियंत्रण")}</div><div className="text-sm text-slate-300">{label("Use Stop to interrupt the current message.","वर्तमान संदेश रोकने के लिए Stop दबाएँ।")}</div></div>
            <button onClick={stop} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 font-semibold text-slate-900 hover:bg-slate-100"><Square size={15}/> {label("Stop speaking","बोलना रोकें")}</button>
          </div>
          <p className="mt-4 text-center text-xs leading-5 text-slate-400">{label("Crafted by Tanzil Fatema Chaudhari","Crafted by Tanzil Fatema Chaudhari")}</p>
        </section>
      </div>
    </main>
  );
}
