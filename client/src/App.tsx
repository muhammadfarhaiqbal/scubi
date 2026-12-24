import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import {
  MessageCircle, Target, Sparkles, Lightbulb, Library, Send, Plus, Trash2,
  Bookmark, BookmarkCheck, Settings, X, Check, RefreshCw, Wand2, History, ChevronRight,
  Phone, Video, MonitorUp, Mic, MicOff, PhoneOff, VideoOff, Volume2, VolumeX, SwitchCamera, Eye, ImagePlus, Camera,
  Coins, Crown, Download, Ear, Smartphone, Globe, ArrowLeft, ArrowRight, RotateCw, ExternalLink, Search,
  LayoutGrid, Plug, BadgeCheck, LoaderCircle, CircleCheck, CircleAlert, Github, Youtube, Instagram,
  Facebook, Linkedin, Twitter, Mail, CalendarDays, FolderOpen, MapPin, Music2, MessageSquare, Send as SendIcon,
  ShieldCheck, Lock, FileDown, TrendingUp, TriangleAlert, GraduationCap, Calculator,
  ArrowUpRight, ArrowDownRight, Wallet, BookOpen, Palette, Keyboard,
} from "lucide-react";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";
const FIELDS = actionFields<typeof Actions>();

type Home = ApiResponse<typeof api, "getHome">;
type Card = { title: string; body: string; tag: string };
type Tab = "chat" | "apps" | "goals" | "feed" | "ideas" | "library" | "plans";

const SUGGESTIONS = [
  "Help me plan my day",
  "Give me a business idea",
  "Teach me something new",
  "Write a short motivational message for me",
  "How can I learn faster?",
  "Brainstorm content ideas for social media",
];


/* ---------------- Themes ---------------- */
type CustomTheme = { bg: string; surface: string; accent: string; text: string };
const THEMES: { id: string; name: string; swatches: [string, string, string] }[] = [
  { id: "mono", name: "Grey · White · Black", swatches: ["#F2F2F3", "#9A9AA4", "#111113"] },
  { id: "midnight", name: "Midnight Black", swatches: ["#0B0B0D", "#3A3A42", "#F5F5F7"] },
  { id: "ocean", name: "Ocean Blue", swatches: ["#EEF4FB", "#38BDF8", "#0B63CE"] },
  { id: "emerald", name: "Emerald Green", swatches: ["#EDF7F1", "#34D399", "#047857"] },
  { id: "violet", name: "Violet Purple", swatches: ["#F4F2FA", "#8B5CF6", "#6D28D9"] },
  { id: "sunset", name: "Sunset Orange", swatches: ["#FFF4EE", "#FB923C", "#E4572E"] },
  { id: "rose", name: "Rose Pink", swatches: ["#FDF1F5", "#F472B6", "#C2185B"] },
  { id: "amber", name: "Golden Amber", swatches: ["#FBF6E9", "#FBBF24", "#B7791F"] },
  { id: "teal", name: "Teal", swatches: ["#ECF8F7", "#2DD4BF", "#0F766E"] },
  { id: "crimson", name: "Crimson Red", swatches: ["#FBF1F1", "#F87171", "#B91C1C"] },
];
const DEFAULT_CUSTOM: CustomTheme = { bg: "#F2F2F3", surface: "#FFFFFF", accent: "#17171A", text: "#111113" };
const CUSTOM_VARS = ["--bg", "--surface", "--surface2", "--text", "--dim", "--border", "--accent", "--on-accent", "--orb-a", "--orb-b", "--orb-c", "--orb-d", "--call-bg", "--call-bg2"];

function mixHex(a: string, b: string, t: number): string {
  const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16));
  return "#" + pa.map((v, i) => Math.round(v + ((pb[i] ?? v) - v) * t).toString(16).padStart(2, "0")).join("");
}
function isLight(hex: string): boolean {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6;
}
function storedCustom(): CustomTheme {
  try {
    const raw = localStorage.getItem("nova-custom-theme");
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CustomTheme>;
      const out = { ...DEFAULT_CUSTOM };
      for (const k of ["bg", "surface", "accent", "text"] as const) {
        const v = parsed[k];
        if (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v)) out[k] = v;
      }
      return out;
    }
  } catch { /* keep default */ }
  return DEFAULT_CUSTOM;
}
function applyTheme(id: string, custom?: CustomTheme) {
  const root = document.documentElement;
  root.dataset["theme"] = id;
  for (const v of CUSTOM_VARS) root.style.removeProperty(v);
  if (id === "custom") {
    const c = custom ?? storedCustom();
    const set = (k: string, v: string) => root.style.setProperty(k, v);
    set("--bg", c.bg); set("--surface", c.surface);
    set("--surface2", mixHex(c.surface, c.accent, 0.14));
    set("--text", c.text);
    set("--dim", mixHex(c.text, c.bg, 0.42));
    set("--border", mixHex(c.text, c.bg, 0.84));
    set("--accent", c.accent);
    set("--on-accent", isLight(c.accent) ? "#111113" : "#FFFFFF");
    set("--orb-a", mixHex(c.accent, "#FFFFFF", 0.72));
    set("--orb-b", mixHex(c.accent, "#FFFFFF", 0.3));
    set("--orb-c", c.accent);
    set("--orb-d", mixHex(c.accent, "#000000", 0.45));
    set("--call-bg", mixHex(c.accent, "#000000", 0.78));
    set("--call-bg2", mixHex(c.accent, "#000000", 0.55));
  }
  try { localStorage.setItem("nova-theme", id); } catch { /* private mode */ }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", getComputedStyle(root).getPropertyValue("--bg").trim() || "#F2F2F3");
}
function storedTheme(): string {
  try {
    const id = localStorage.getItem("nova-theme");
    if (id === "custom" || THEMES.some(t => t.id === id)) return id ?? "mono";
  } catch { /* keep default */ }
  return "mono";
}

/* ---------------- Voice helpers (browser speech) ---------------- */
type LiveMode = "voice" | "video" | "screen";
type RecognitionLike = {
  lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number;
  start: () => void; stop: () => void; abort: () => void;
  onresult: ((e: never) => void) | null; onend: (() => void) | null; onerror: ((e: never) => void) | null;
};
function recognitionCtor(): (new () => RecognitionLike) | null {
  const w = window as unknown as Record<string, unknown>;
  const ctor = (w["SpeechRecognition"] ?? w["webkitSpeechRecognition"]) as (new () => RecognitionLike) | undefined;
  return ctor ?? null;
}
let speechFinish: (() => void) | null = null;
// Warm up the voice list early: getVoices() is often empty on first use,
// which leaves Nova on a robotic default voice for her first words.
if (typeof window !== "undefined" && "speechSynthesis" in window) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", () => window.speechSynthesis.getVoices());
}
const ROMAN_URDU_RE = /\b(hai|hain|karo|karna|mujhe|tum|aap|kya|nahi|acha|theek|batao|sunao|chahiye|kaise|kyun|mera|meri|yeh|woh|bhi|aur|lekin|abhi|phir|ji|haan|shukriya|samajh|dekho|suno|bolo|raha|rahi|gaya|gayi|hoga|sakta|sakti|wala|wali|matlab|zaroor|bilkul|bohat|bahut|thoda|zyada)\b/i;
function pickVoice(text: string): { voice?: SpeechSynthesisVoice; lang: string } {
  const voices = window.speechSynthesis.getVoices();
  const female = (list: SpeechSynthesisVoice[]) =>
    list.find(v => /aria|jenny|samantha|zira|google uk english female|female/i.test(v.name)) ?? list[0];
  if (/[\u0600-\u06FF]/.test(text)) {
    const ur = voices.filter(v => v.lang.toLowerCase().startsWith("ur"));
    if (ur.length) return { voice: female(ur), lang: "ur-PK" };
  }
  if (ROMAN_URDU_RE.test(text)) {
    // An Indian-English voice pronounces Roman Urdu far more naturally
    // than a US voice reading it as English.
    const inVoices = voices.filter(v => v.lang.toLowerCase().startsWith("en-in"));
    if (inVoices.length) return { voice: female(inVoices), lang: "en-IN" };
  }
  const en = voices.filter(v => v.lang.toLowerCase().startsWith("en"));
  return { voice: female(en), lang: "en-US" };
}
function speakText(text: string, onDone: () => void) {
  if (!("speechSynthesis" in window)) { onDone(); return; }
  stopSpeaking();
  const clean = text.replace(/[*#_`>]/g, "").replace(/\s+/g, " ").trim();
  if (!clean) { onDone(); return; }
  const { voice, lang } = pickVoice(clean);
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    if (speechFinish === finish) speechFinish = null;
    onDone();
  };
  speechFinish = finish;
  // Speak sentence by sentence: Chrome stalls/pauses on one long utterance,
  // which would leave a live call hanging or resume the mic mid-reply.
  const sentences = clean.match(/[^.!?…]+[.!?…]+["')\]]*\s*|\S[^.!?…]*$/g) ?? [clean];
  const chunks: string[] = [];
  for (const sentence of sentences) {
    let rest = sentence.trim();
    while (rest.length > 180) {
      const cut = rest.lastIndexOf(" ", 180);
      const at = cut > 60 ? cut : 180;
      chunks.push(rest.slice(0, at).trim());
      rest = rest.slice(at).trim();
    }
    if (rest) chunks.push(rest);
  }
  let remaining = chunks.length;
  for (const chunk of chunks) {
    const u = new SpeechSynthesisUtterance(chunk);
    u.lang = lang; u.rate = 1.05; u.pitch = 1.03;
    if (voice) u.voice = voice;
    u.onend = () => { remaining -= 1; if (remaining <= 0) finish(); };
    u.onerror = () => { window.speechSynthesis.cancel(); finish(); };
    window.speechSynthesis.speak(u);
  }
  // Safety net: some browsers never fire onend.
  window.setTimeout(finish, Math.min(300_000, 4_000 + clean.length * 110));
}
function stopSpeaking() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  // Cancelling doesn't always fire onend — run the waiting callback now so
  // a live call resumes listening instead of hanging until the safety net.
  const finish = speechFinish;
  speechFinish = null;
  finish?.();
}
/* On a live call the mic stays open while Nova speaks (so Farhan can
   interrupt her), which means the mic also hears Nova herself. A transcript
   that mostly matches what she is saying is her own echo, not him talking. */
function normWords(text: string): string[] {
  return text.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(w => w.length > 1);
}
function isEchoOf(transcript: string, spoken: string): boolean {
  const heard = normWords(transcript);
  if (!heard.length || !spoken) return false;
  if (heard.length === 1 && /^(stop|ruko|wait|bas|acha|haan|yes|no|nahi)$/.test(heard[0] ?? "")) return false;
  const said = new Set(normWords(spoken));
  const overlap = heard.filter(w => said.has(w)).length / heard.length;
  return overlap >= 0.6;
}

function Orb({ size = 72 }: { size?: number }) {
  return (
    <div className="orb rounded-full shrink-0" style={{
      width: size, height: size,
      background: "radial-gradient(circle at 32% 28%, var(--orb-a) 0%, var(--orb-b) 38%, var(--orb-c) 68%, var(--orb-d) 130%)",
      boxShadow: "0 12px 32px rgba(0,0,0,.28), inset 0 -10px 20px rgba(0,0,0,.18), inset 0 8px 14px rgba(255,255,255,.35)",
    }} aria-hidden />
  );
}

/* ---------------- Permissions: ask clearly before use ---------------- */
type PermState = "granted" | "prompt" | "denied" | "unknown";
async function queryPermission(name: "microphone" | "camera"): Promise<PermState> {
  try {
    if (!navigator.permissions?.query) return "unknown";
    const status = await navigator.permissions.query({ name } as unknown as PermissionDescriptor);
    return status.state;
  } catch { return "unknown"; }
}
const MIC_DENIED_HELP = "Microphone is blocked for this app. To allow it: tap the lock / site-settings icon in your browser's address bar (or open browser Settings → Site settings → Microphone) and allow this site, then try again. You can type instead meanwhile.";
const CAMERA_DENIED_HELP = "Camera is blocked for this app. To allow it: tap the lock / site-settings icon in your browser's address bar (or open browser Settings → Site settings → Camera) and allow this site, then tap Video again.";

function PermissionSheet({ icon, title, lines, allowLabel, declineLabel, onAllow, onDecline }: {
  icon: ReactNode; title: string; lines: string[];
  allowLabel: string; declineLabel: string;
  onAllow: () => void; onDecline: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onDecline(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onDecline]);
  return (
    <div className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center p-0 sm:p-6"
      role="dialog" aria-modal="true" aria-label={title}>
      <div className="bg-[var(--surface)] text-[var(--text)] w-full max-w-md rounded-t-[28px] sm:rounded-[28px] p-6 pb-safe">
        <div className="flex justify-center"><span className="p-3.5 rounded-full bg-[var(--surface2)] text-[var(--accent)]">{icon}</span></div>
        <h2 className="text-xl font-extrabold text-center mt-3">{title}</h2>
        <div className="mt-2.5 space-y-2 text-[15px] leading-relaxed text-[var(--dim)] text-center">
          {lines.map(l => <p key={l}>{l}</p>)}
        </div>
        <button type="button" onClick={onAllow}
          className="mt-5 w-full py-3.5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-extrabold active:scale-[.98]">
          {allowLabel}
        </button>
        <button type="button" onClick={onDecline}
          className="mt-2 w-full py-3.5 rounded-full bg-[var(--surface2)] font-bold active:scale-[.98]">
          {declineLabel}
        </button>
      </div>
    </div>
  );
}

export function App() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<Tab>("chat");
  const home = useQuery({ queryKey: ["home"], queryFn: () => api.getHome({}) });
  const invalidate = () => qc.invalidateQueries({ queryKey: ["home"] });

  const assistantName = home.data?.assistantName ?? "Nova";
  const userName = home.data?.userName ?? "Farhan";

  useEffect(() => { applyTheme(storedTheme()); }, []);
  useEffect(() => { if (tab !== "chat") window.scrollTo(0, 0); }, [tab]);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 pb-40">
        {home.isPending && <p className="py-16 text-center text-[var(--dim)]">Waking up your assistant…</p>}
        {home.error && (
          <div className="py-16 text-center">
            <p className="text-[var(--coral)] font-semibold">Couldn't load your assistant.</p>
            <button type="button" onClick={() => void home.refetch()}
              className="mt-4 px-6 py-3 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-bold">Try again</button>
          </div>
        )}
        {/* Tabs stay mounted (hidden) so the open chat, Hey Nova listening,
            and generated feed/ideas survive switching tabs. */}
        {home.data && (
          <>
            <div className={tab === "chat" ? "" : "hidden"}>
              <ChatTab home={home.data} assistantName={assistantName} userName={userName} onChanged={invalidate}
                isActive={tab === "chat"} onWakeOpen={() => setTab("chat")}
                goGoals={() => setTab("goals")} goPlans={() => setTab("plans")} goApps={() => setTab("apps")} />
            </div>
            <div className={tab === "apps" ? "" : "hidden"}><AppsTab home={home.data} assistantName={assistantName} onChanged={invalidate} /></div>
            <div className={tab === "goals" ? "" : "hidden"}><GoalsTab home={home.data} assistantName={assistantName} onChanged={invalidate} /></div>
            <div className={tab === "feed" ? "" : "hidden"}><FeedTab assistantName={assistantName} onChanged={invalidate} /></div>
            <div className={tab === "ideas" ? "" : "hidden"}><IdeasTab assistantName={assistantName} onChanged={invalidate} /></div>
            <div className={tab === "library" ? "" : "hidden"}><LibraryTab home={home.data} onChanged={invalidate} /></div>
            <div className={tab === "plans" ? "" : "hidden"}><PlansTab home={home.data} assistantName={assistantName} onChanged={invalidate} /></div>
          </>
        )}
      </main>

      <nav aria-label="Main" className="fixed bottom-0 inset-x-0 bg-[var(--surface)]/95 backdrop-blur border-t border-[var(--border)] pb-safe z-20">
        <div className="max-w-2xl mx-auto grid grid-cols-7 px-1 pt-2 pb-1">
          {([
            ["chat", "Chat", MessageCircle],
            ["apps", "Apps", LayoutGrid],
            ["goals", "Goals", Target],
            ["feed", "Feed", Sparkles],
            ["ideas", "Ideas", Lightbulb],
            ["library", "Library", Library],
            ["plans", "Plans", Coins],
          ] as [Tab, string, typeof MessageCircle][]).map(([key, label, Icon]) => (
            <button key={key} type="button" aria-label={label} aria-current={tab === key ? "page" : undefined}
              onClick={() => { stopSpeaking(); setTab(key); }}
              className={`flex flex-col items-center gap-0.5 py-1.5 rounded-2xl text-[10px] sm:text-[11px] font-semibold ${tab === key ? "text-[var(--accent)]" : "text-[var(--dim)]"}`}>
              <span className={`px-2.5 py-1 rounded-full ${tab === key ? "bg-[var(--surface2)]" : ""}`}><Icon size={20} /></span>
              {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

/* ---------------- Chat ---------------- */
function ChatTab({ home, assistantName, userName, onChanged, isActive, onWakeOpen, goGoals, goPlans, goApps }: {
  home: Home; assistantName: string; userName: string; onChanged: () => void;
  isActive: boolean; onWakeOpen: () => void; goGoals: () => void; goPlans: () => void; goApps: () => void;
}) {
  const onWakeOpenRef = useRef(onWakeOpen);
  onWakeOpenRef.current = onWakeOpen;
  const qc = useQueryClient();
  const [chatId, setChatId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [error, setError] = useState("");
  const [liveMode, setLiveMode] = useState<LiveMode | null>(null);
  const [dictating, setDictating] = useState(false);
  const [speakingId, setSpeakingId] = useState<number | null>(null);
  const dictationRef = useRef<RecognitionLike | null>(null);
  const dictationBaseRef = useRef("");
  const dictationManualStopRef = useRef(false);
  const dictationDiscardRef = useRef(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [wakeCommand, setWakeCommand] = useState<string | undefined>(undefined);
  const [wakeBlocked, setWakeBlocked] = useState(false);
  const [showInstall, setShowInstall] = useState(false);
  const [showTools, setShowTools] = useState(false);
  const [showBrowser, setShowBrowser] = useState(false);
  const [showTrading, setShowTrading] = useState(false);
  const [askWake, setAskWake] = useState(false);
  const [askDictation, setAskDictation] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<{ prompt: () => Promise<void> } | null>(null);
  const [installed, setInstalled] = useState(
    () => typeof window !== "undefined"
      && (window.matchMedia?.("(display-mode: standalone)").matches
        || (navigator as unknown as { standalone?: boolean }).standalone === true),
  );
  const wakeRecRef = useRef<RecognitionLike | null>(null);
  const wakeTriggeredRef = useRef(false);

  const setWake = useMutation({
    mutationFn: (enabled: boolean) => api.setWakeWord({ enabled }),
    onSuccess: () => { setWakeBlocked(false); onChanged(); },
    onError: () => setError("Couldn't change the wake-word setting."),
  });

  // Delete-all-data (Settings → Privacy) must also clear the open chat here,
  // otherwise deleted messages stay on screen from cache/state.
  useEffect(() => {
    const onDeleted = () => {
      stopSpeaking(); setSpeakingId(null);
      setChatId(null); setPending(null); setInput(""); setShowHistory(false);
    };
    window.addEventListener("nova-data-deleted", onDeleted);
    return () => window.removeEventListener("nova-data-deleted", onDeleted);
  }, []);
  useEffect(() => {
    if (!showTools) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setShowTools(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showTools]);

  // PWA install: capture Chrome's install prompt when the browser offers it.
  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as unknown as { prompt: () => Promise<void> });
    };
    const onInstalled = () => { setInstalled(true); setInstallPrompt(null); setShowInstall(false); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const onInstallClick = async () => {
    if (installPrompt) {
      try { await installPrompt.prompt(); } catch { setShowInstall(true); }
      setInstallPrompt(null);
    } else {
      setShowInstall(true);
    }
  };

  // Wake word: while this app is open on screen (browsers cannot listen in
  // the background or when the phone is locked), listen for "Hey Nova" /
  // "Listen Nova" (or the assistant's chosen name), then open the voice
  // overlay and take the command.
  const wakeActive = home.wakeEnabled && !liveMode && !dictating && !wakeBlocked && !showSettings && !showInstall && !showBrowser && !showTrading && !showTools && !askWake && !askDictation;
  useEffect(() => {
    if (!wakeActive) return;
    const Ctor = recognitionCtor();
    if (!Ctor) { setWakeBlocked(true); setError("Wake word needs voice recognition — try Chrome on Android."); return; }
    let stopped = false;
    wakeTriggeredRef.current = false;
    const normName = assistantName.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
    const names = [...new Set([normName, "nova"].filter(Boolean))];
    const start = () => {
      if (stopped) return;
      if (document.hidden) { window.setTimeout(start, 2000); return; }
      const rec = new Ctor();
      rec.lang = "en-IN"; rec.interimResults = true; rec.continuous = true; rec.maxAlternatives = 1;
      rec.onresult = ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => {
        if (wakeTriggeredRef.current) return;
        let text = "";
        for (let i = 0; i < e.results.length; i++) text += ` ${e.results[i]?.[0]?.transcript ?? ""}`;
        const heard = text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ");
        for (const name of names) {
          for (const phrase of [`hey ${name}`, `listen ${name}`, `hi ${name}`]) {
            const at = heard.indexOf(phrase);
            if (at >= 0) {
              wakeTriggeredRef.current = true;
              const rest = heard.slice(at + phrase.length).trim();
              try { rec.abort(); } catch { /* noop */ }
              setWakeCommand(rest.length > 2 ? rest : undefined);
              onWakeOpenRef.current();
              setLiveMode("voice");
              return;
            }
          }
        }
      }) as never;
      rec.onerror = ((e: { error?: string }) => {
        if (e.error === "not-allowed" || e.error === "service-not-allowed") {
          stopped = true;
          setWakeBlocked(true);
          setError("Microphone is blocked, so Hey Nova can't listen. Allow mic permission, then turn it off and on again in Settings.");
        }
      }) as never;
      rec.onend = () => { if (!stopped && !wakeTriggeredRef.current) window.setTimeout(start, 400); };
      wakeRecRef.current = rec;
      try { rec.start(); } catch { window.setTimeout(start, 600); }
    };
    start();
    return () => {
      stopped = true;
      try { wakeRecRef.current?.abort(); } catch { /* noop */ }
      wakeRecRef.current = null;
    };
  }, [wakeActive, assistantName]);

  const toggleDictation = () => {
    if (dictating) { dictationManualStopRef.current = true; dictationRef.current?.stop(); setDictating(false); return; }
    // First time: explain the microphone ask before the browser prompts.
    let explained = false;
    try { explained = localStorage.getItem("nova-mic-explained") === "1"; } catch { /* private mode */ }
    if (!explained) { setAskDictation(true); return; }
    startDictation();
  };
  const startDictation = () => {
    const Ctor = recognitionCtor();
    if (!Ctor) { setError("Voice typing isn't supported in this browser. Try Chrome, or type your message."); return; }
    setError("");
    // The wake-word recognizer must let go of the mic first.
    try { wakeRecRef.current?.abort(); } catch { /* noop */ }
    dictationBaseRef.current = input.trim() ? `${input.trimEnd()} ` : "";
    dictationManualStopRef.current = false;
    dictationDiscardRef.current = false;
    const rec = new Ctor();
    rec.lang = "en-IN"; rec.interimResults = true; rec.continuous = false;
    rec.onresult = ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => {
      if (dictationDiscardRef.current) return;
      let text = "";
      for (let i = 0; i < e.results.length; i++) text += e.results[i]?.[0]?.transcript ?? "";
      if (text) setInput((dictationBaseRef.current + text).slice(0, 4000));
    }) as never;
    rec.onend = () => setDictating(false);
    rec.onerror = ((e: { error?: string }) => {
      setDictating(false);
      if (dictationManualStopRef.current || e.error === "aborted") return;
      setError(e.error === "not-allowed" || e.error === "service-not-allowed"
        ? MIC_DENIED_HELP
        : "Couldn't hear that. Please try again.");
    }) as never;
    dictationRef.current = rec;
    try { rec.start(); setDictating(true); } catch { setError("Couldn't start the microphone. Try again."); }
  };

  useEffect(() => {
    if (!isActive && dictating) {
      dictationDiscardRef.current = true;
      dictationManualStopRef.current = true;
      try { dictationRef.current?.stop(); } catch { /* noop */ }
      setDictating(false);
    }
  }, [isActive, dictating]);
  useEffect(() => {
    if (isActive) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [isActive]);

  const toggleListen = (id: number, content: string) => {
    if (speakingId === id) { stopSpeaking(); setSpeakingId(null); return; }
    setSpeakingId(id);
    speakText(content, () => setSpeakingId(cur => (cur === id ? null : cur)));
  };

  const messages = useQuery({
    queryKey: ["messages", chatId],
    queryFn: () => api.getMessages({ chatId: chatId ?? 0 }),
    enabled: chatId != null,
  });

  const send = useMutation({
    mutationFn: (text: string) => api.sendMessage({ chatId, text }),
    onSuccess: async (res) => {
      setChatId(res.chatId);
      await qc.invalidateQueries({ queryKey: ["messages", res.chatId] });
      setPending(null);
      onChanged();
    },
    onError: (_e, text) => {
      setPending(null);
      setInput(cur => cur || text);
      setError("Message didn't go through. Your text is back in the box — try again.");
    },
  });

  const delChat = useMutation({
    mutationFn: (id: number) => api.deleteChat({ chatId: id }),
    onSuccess: (_r, id) => { if (id === chatId) setChatId(null); onChanged(); },
    onError: () => setError("Couldn't delete that chat."),
  });

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages.data, pending, send.isPending]);

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || send.isPending) return;
    if (dictating) {
      dictationDiscardRef.current = true;
      dictationManualStopRef.current = true;
      try { dictationRef.current?.stop(); } catch { /* noop */ }
      setDictating(false);
    }
    setError(""); setInput(""); setPending(text);
    send.mutate(text);
  };
  const askSuggestion = (text: string) => {
    if (send.isPending) return;
    setError(""); setPending(text); send.mutate(text);
  };

  const msgs = messages.data?.messages ?? [];
  const isNew = chatId == null && !pending;

  return (
    <div className="flex flex-col">
      <header className="flex items-center gap-3 pt-4 pb-2 sticky top-0 bg-[var(--bg)]/95 backdrop-blur z-10">
        <Orb size={40} />
        <div className="flex-1 min-w-0">
          <p className="font-extrabold text-lg leading-tight truncate">{assistantName}</p>
          <p className="text-xs text-[var(--mint)] font-semibold truncate">● Personal AI assistant</p>
        </div>
        <button type="button" aria-label="Chat history" onClick={() => setShowHistory(v => !v)} className="p-2.5 rounded-full bg-[var(--surface)] border border-[var(--border)]"><History size={19} /></button>
        <button type="button" aria-label="New chat" onClick={() => { stopSpeaking(); setSpeakingId(null); setChatId(null); setPending(null); setShowHistory(false); }} className="p-2.5 rounded-full bg-[var(--surface)] border border-[var(--border)]"><Plus size={19} /></button>
        <button type="button" aria-label="Assistant settings" onClick={() => setShowSettings(true)} className="p-2.5 rounded-full bg-[var(--surface)] border border-[var(--border)]"><Settings size={19} /></button>
      </header>

      {home.wakeEnabled && (
        <div className="flex justify-center pb-1">
          <button type="button" onClick={() => setWake.mutate(false)} aria-pressed={true}
            aria-label={`Wake word on, listening for Hey ${assistantName}. Tap to turn off`}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] text-xs font-extrabold">
            <Ear size={14} className="animate-pulse" /> Listening for “Hey {assistantName}”
          </button>
        </div>
      )}

      {showHistory && (
        <section aria-label="Past chats" className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-3 mb-3">
          <p className="font-bold px-2 pb-2">Past chats</p>
          {home.chats.length === 0 && <p className="text-sm text-[var(--dim)] px-2 pb-2">No chats yet. Say hello below.</p>}
          <ul className="divide-y divide-[var(--border)]">
            {home.chats.map(c => (
              <li key={c.id} className="flex items-center gap-2">
                <button type="button" onClick={() => { stopSpeaking(); setSpeakingId(null); setChatId(c.id); setShowHistory(false); }}
                  className={`flex-1 text-left px-2 py-2.5 text-sm font-medium truncate ${c.id === chatId ? "text-[var(--accent)]" : ""}`}>
                  {c.title}
                </button>
                <button type="button" aria-label={`Delete chat ${c.title}`} onClick={() => delChat.mutate(c.id)} className="p-2 text-[var(--dim)]"><Trash2 size={16} /></button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {isNew ? (
        <section className="pt-10 pb-4 flex flex-col items-center text-center">
          <Orb size={76} />
          <h1 className="mt-4 text-[26px] font-extrabold leading-tight">Hi {userName}, I'm {assistantName}.</h1>
          <p className="mt-1.5 text-sm text-[var(--dim)] max-w-sm">Ask me anything, or tap + for calls, apps, browser and more.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-1.5 max-w-md">
            {SUGGESTIONS.slice(0, 4).map(s => (
              <button key={s} type="button" onClick={() => askSuggestion(s)}
                className="px-3.5 py-2 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[13px] font-semibold shadow-sm active:scale-[.98]">
                {s}
              </button>
            ))}
          </div>
          {home.goals.filter(g => !g.done).length > 0 && (
            <button type="button" onClick={goGoals} className="mt-7 w-full text-left bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-4 flex items-center gap-3">
              <span className="p-2.5 rounded-2xl bg-[var(--surface2)] text-[var(--accent)]"><Target size={20} /></span>
              <span className="flex-1">
                <span className="block font-bold text-sm">Your goals</span>
                <span className="block text-sm text-[var(--dim)] truncate">{home.goals.filter(g => !g.done).map(g => g.title).join(" · ")}</span>
              </span>
              <ChevronRight size={18} className="text-[var(--dim)]" />
            </button>
          )}
        </section>
      ) : (
        <section aria-label="Conversation" className="py-4 space-y-4">
          {messages.isPending && chatId != null && <p className="text-center text-sm text-[var(--dim)]">Loading chat…</p>}
          {messages.error && chatId != null && (
            <p className="text-center text-sm text-[var(--coral)] font-semibold">
              Couldn't load this chat.{" "}
              <button type="button" onClick={() => void messages.refetch()} className="underline font-bold">Try again</button>
            </p>
          )}
          {msgs.map(m => (
            <div key={m.id} className={`flex gap-2.5 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              {m.role === "assistant" && <Orb size={30} />}
              <div className={`max-w-[82%] px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap break-words ${
                m.role === "user"
                  ? "bg-[var(--accent)] text-[var(--on-accent)] rounded-3xl rounded-br-lg"
                  : "bg-[var(--surface)] border border-[var(--border)] rounded-3xl rounded-bl-lg"}`}>
                {m.content}
                {m.role === "assistant" && (
                  <button type="button" onClick={() => toggleListen(m.id, m.content)}
                    aria-label={speakingId === m.id ? "Stop reading aloud" : "Listen to this reply"}
                    className="mt-2 flex items-center gap-1.5 text-xs font-bold text-[var(--accent)]">
                    {speakingId === m.id ? <><VolumeX size={15} /> Stop</> : <><Volume2 size={15} /> Listen</>}
                  </button>
                )}
              </div>
            </div>
          ))}
          {pending && (
            <div className="flex justify-end">
              <div className="max-w-[82%] px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap break-words bg-[var(--accent)] text-[var(--on-accent)] rounded-3xl rounded-br-lg">{pending}</div>
            </div>
          )}
          {send.isPending && (
            <div className="flex gap-2.5 items-center" role="status" aria-label={`${assistantName} is thinking`}>
              <Orb size={30} />
              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl rounded-bl-lg px-4 py-3.5 flex gap-1.5">
                <span className="typing-dot w-2 h-2 rounded-full bg-[var(--accent)]" />
                <span className="typing-dot w-2 h-2 rounded-full bg-[var(--accent)]" />
                <span className="typing-dot w-2 h-2 rounded-full bg-[var(--accent)]" />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </section>
      )}

      {error && <p role="alert" className="text-sm text-[var(--coral)] font-semibold pb-2">{error}</p>}

      <form onSubmit={submit} className="fixed bottom-safe-offset-24 inset-x-0 px-4 z-10">
        <div className="max-w-2xl mx-auto flex items-end gap-2 bg-[var(--surface)] border border-[var(--border)] rounded-[28px] p-1.5 shadow-lg shadow-black/5">
          <button type="button" onClick={() => setShowTools(true)} aria-label="Open tools menu" aria-haspopup="dialog"
            className="p-3 rounded-full shrink-0 bg-[var(--surface2)] text-[var(--accent)]">
            <Plus size={19} />
          </button>
          <label className="sr-only" htmlFor="chat-input">Message {assistantName}</label>
          <textarea {...FIELDS.sendMessage.text} id="chat-input" value={input} onChange={e => setInput(e.target.value)} rows={1}
            placeholder={`Message ${assistantName}…`}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }}
            className="flex-1 resize-none bg-transparent px-3.5 py-2.5 outline-none text-[15px] max-h-32" />
          <button type="button" onClick={toggleDictation}
            aria-label={dictating ? "Stop voice typing" : "Voice typing"}
            aria-pressed={dictating}
            className={`p-3 rounded-full shrink-0 ${dictating ? "bg-[var(--coral)] text-white animate-pulse" : "bg-[var(--surface2)] text-[var(--accent)]"}`}>
            {dictating ? <MicOff size={19} /> : <Mic size={19} />}
          </button>
          <button type="submit" aria-label="Send message" disabled={!input.trim() || send.isPending}
            className="p-3 rounded-full bg-[var(--accent)] text-[var(--on-accent)] disabled:opacity-40 shrink-0">
            <Send size={19} />
          </button>
        </div>
      </form>

      {showTools && (
        <div className="fixed inset-0 z-30 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-6" role="dialog" aria-modal="true" aria-label="Tools menu">
          <div className="bg-[var(--surface)] text-[var(--text)] w-full max-w-md rounded-t-[28px] sm:rounded-[28px] p-5 pb-safe max-h-[92dvh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">Tools</h2>
              <button type="button" aria-label="Close tools menu" onClick={() => setShowTools(false)} className="p-2 rounded-full bg-[var(--surface2)]"><X size={18} /></button>
            </div>

            <p className="text-xs font-extrabold text-[var(--dim)] mt-4 mb-2">LIVE WITH {assistantName.toUpperCase()}</p>
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="Live with your assistant">
              {([
                ["voice", "Voice call", Phone],
                ["video", "Video call", Video],
                ["screen", "Share screen", MonitorUp],
              ] as [LiveMode, string, typeof Phone][]).map(([mode, label, Icon]) => (
                <button key={mode} type="button" onClick={() => { setShowTools(false); setLiveMode(mode); }}
                  className="flex flex-col items-center gap-1.5 py-3.5 rounded-3xl bg-[var(--accent)] text-[var(--on-accent)] text-[13px] font-bold active:scale-[.98]">
                  <Icon size={20} /> {label}
                </button>
              ))}
            </div>
            <p className="text-xs text-[var(--dim)] mt-2 text-center">Talk live, show {assistantName} your camera, or share your screen — on mobile, share a screenshot.</p>

            <p className="text-xs font-extrabold text-[var(--dim)] mt-5 mb-2">MORE</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => { setShowTools(false); goApps(); }}
                className="flex items-center gap-2.5 px-4 py-3.5 rounded-3xl bg-[var(--bg)] border border-[var(--border)] font-extrabold text-sm text-left active:scale-[.98]">
                <LayoutGrid size={19} className="text-[var(--accent)] shrink-0" />
                <span>Apps{home.connectedApps.length > 0 && <span className="block text-xs text-[var(--mint)] font-bold">{home.connectedApps.length} connected</span>}</span>
              </button>
              <button type="button" onClick={() => { setShowTools(false); setShowBrowser(true); }}
                className="flex items-center gap-2.5 px-4 py-3.5 rounded-3xl bg-[var(--bg)] border border-[var(--border)] font-extrabold text-sm text-left active:scale-[.98]">
                <Globe size={19} className="text-[var(--accent)] shrink-0" /> Browser
              </button>
              <button type="button" onClick={() => { setShowTools(false); setShowTrading(true); }}
                className="flex items-center gap-2.5 px-4 py-3.5 rounded-3xl bg-[var(--bg)] border border-[var(--border)] font-extrabold text-sm text-left active:scale-[.98]">
                <TrendingUp size={19} className="text-[var(--mint)] shrink-0" /> Trading
              </button>
              {!installed && (
                <button type="button" onClick={() => { setShowTools(false); void onInstallClick(); }}
                  className="flex items-center gap-2.5 px-4 py-3.5 rounded-3xl bg-[var(--bg)] border border-[var(--border)] font-extrabold text-sm text-left active:scale-[.98]">
                  <Download size={19} className="text-[var(--accent)] shrink-0" /> Install app
                </button>
              )}
            </div>

            <p className="text-xs font-extrabold text-[var(--dim)] mt-5 mb-2">ASSISTANT</p>
            <div className="space-y-2">
              <button type="button" aria-pressed={home.wakeEnabled}
                aria-label={home.wakeEnabled ? `Wake word on, listening for Hey ${assistantName}. Tap to turn off` : `Turn on wake word Hey ${assistantName}`}
                onClick={() => { setShowTools(false); if (home.wakeEnabled) setWake.mutate(false); else setAskWake(true); }}
                className="w-full flex items-center gap-2.5 px-4 py-3.5 rounded-3xl bg-[var(--bg)] border border-[var(--border)] font-extrabold text-sm text-left active:scale-[.98]">
                <Ear size={19} className={`shrink-0 ${home.wakeEnabled ? "text-[var(--mint)] animate-pulse" : "text-[var(--accent)]"}`} />
                <span className="flex-1">“Hey {assistantName}” wake word</span>
                <span className={home.wakeEnabled ? "text-[var(--mint)]" : "text-[var(--dim)]"}>{home.wakeEnabled ? "On" : "Off"}</span>
              </button>
              <button type="button" onClick={() => { setShowTools(false); goPlans(); }}
                aria-label="Owner mode: everything is free for you. Open plans demo"
                className="w-full flex items-center gap-2.5 px-4 py-3.5 rounded-3xl bg-[var(--bg)] border border-[var(--border)] font-extrabold text-sm text-left active:scale-[.98]">
                <Crown size={19} className="text-amber-500 shrink-0" />
                <span className="flex-1">Owner · everything free</span>
                <ChevronRight size={17} className="text-[var(--dim)]" />
              </button>
            </div>
          </div>
        </div>
      )}
      {liveMode && (
        <LiveCall initialMode={liveMode} assistantName={assistantName} userName={userName}
          chatId={chatId} initialCommand={wakeCommand}
          onChatId={id => { setChatId(id); qc.invalidateQueries({ queryKey: ["messages", id] }); }}
          onClose={() => { setLiveMode(null); setWakeCommand(undefined); onChanged(); }} />
      )}
      {showSettings && <SettingsSheet home={home} assistantName={assistantName} userName={userName} wakeEnabled={home.wakeEnabled} close={() => setShowSettings(false)} onChanged={onChanged} onWakeTurnedOn={() => { setWakeBlocked(false); setError(""); }} />}
      {askWake && (
        <PermissionSheet icon={<Ear size={28} />} title={`Turn on “Hey ${assistantName}”?`}
          lines={[
            `${assistantName} will use your microphone to listen for “Hey ${assistantName}” — only while this app is open on your screen. Browsers can't listen in the background or when the phone is locked.`,
            "Your browser will ask for microphone permission next. You can turn this off any time.",
          ]}
          allowLabel="Allow microphone & turn on" declineLabel="Not now"
          onAllow={() => { setAskWake(false); setWake.mutate(true); }}
          onDecline={() => setAskWake(false)} />
      )}
      {askDictation && (
        <PermissionSheet icon={<Mic size={28} />} title="Use your microphone?"
          lines={[
            `Voice typing listens while you speak and turns it into text in the message box. Nothing is sent until you tap Send.`,
            "Your browser will ask for microphone permission next.",
          ]}
          allowLabel="Allow microphone" declineLabel="Type instead"
          onAllow={() => {
            setAskDictation(false);
            try { localStorage.setItem("nova-mic-explained", "1"); } catch { /* private mode */ }
            startDictation();
          }}
          onDecline={() => setAskDictation(false)} />
      )}
      {showInstall && <InstallSheet assistantName={assistantName} canPrompt={!!installPrompt} onPrompt={() => void onInstallClick()} close={() => setShowInstall(false)} />}
      {showBrowser && <BrowserPanel assistantName={assistantName} close={() => { setShowBrowser(false); onChanged(); }} />}
      {showTrading && <TradingPanel assistantName={assistantName} onChanged={onChanged} close={() => setShowTrading(false)} />}
    </div>
  );
}

/* ---------------- Live call: voice / video / screen share ---------------- */
function LiveCall({ initialMode, assistantName, userName, chatId, initialCommand, onChatId, onClose }: {
  initialMode: LiveMode; assistantName: string; userName: string;
  chatId: number | null; initialCommand?: string; onChatId: (id: number) => void; onClose: () => void;
}) {
  const [mode, setMode] = useState<LiveMode>(initialMode);
  const [status, setStatus] = useState("Connecting…");
  const [lines, setLines] = useState<{ role: "user" | "assistant"; text: string }[]>([]);
  const [interim, setInterim] = useState("");
  const [muted, setMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [cameraOff, setCameraOff] = useState(false);
  const [facing, setFacing] = useState<"user" | "environment">("environment");
  const [streamReady, setStreamReady] = useState(false);
  const [notice, setNotice] = useState("");
  const [typed, setTyped] = useState("");
  const [seconds, setSeconds] = useState(0);
  // Call phase drives the orb + status line: Nova listens, thinks, speaks —
  // and the mic stays open through all of it so he can interrupt her.
  const [phase, setPhaseState] = useState<"idle" | "listening" | "thinking" | "speaking">("idle");
  const [level, setLevel] = useState(0);
  const [showTyped, setShowTyped] = useState(false);
  // Mobile browsers don't expose live screen capture to web pages, so on a
  // phone the shared "screen" is a screenshot the user picks (or a photo of
  // the screen). It is shown full-screen and sent with every question, and
  // can be updated any time — the same ask-about-my-screen flow as live share.
  const [sharedImage, setSharedImage] = useState<{ dataUrl: string; base64: string } | null>(null);
  const [, setShowSharePanel] = useState(false);
  // Permission gate: nothing (mic/camera) starts until the user allows it
  // here, or the browser says it was already granted.
  const [permPhase, setPermPhase] = useState<"checking" | "ask" | "denied" | "ready">("checking");
  const [deniedKind, setDeniedKind] = useState<"mic" | "camera">("mic");
  const [cameraAsk, setCameraAsk] = useState(false);
  const displaySupported = typeof navigator !== "undefined"
    && !!navigator.mediaDevices && "getDisplayMedia" in navigator.mediaDevices;

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recRef = useRef<RecognitionLike | null>(null);
  const phaseRef = useRef<"idle" | "listening" | "thinking" | "speaking">("idle");
  const setPhase = (p: "idle" | "listening" | "thinking" | "speaking") => { phaseRef.current = p; setPhaseState(p); };
  const turnRef = useRef(0);
  const speakingTextRef = useRef("");
  const lastSpokenRef = useRef("");
  const speechEndedAtRef = useRef(0);
  const pendingRef = useRef("");
  const interimRef = useRef("");
  const flushTimerRef = useRef<number | undefined>(undefined);
  const recLangRef = useRef("ur-PK");
  const lastUserSpeechRef = useRef(Date.now());
  const nudgedRef = useRef(false);
  const meterRef = useRef<{ stream: MediaStream; ctx: AudioContext; raf: number } | null>(null);
  const mutedRef = useRef(false);
  const endedRef = useRef(false);
  const speakerRef = useRef(true);
  const modeRef = useRef<LiveMode>(initialMode);
  const chatIdRef = useRef<number | null>(chatId);
  const micBlockedRef = useRef(false);
  const mediaKeyRef = useRef("");
  const mediaTokenRef = useRef(0);
  const sharedImageRef = useRef<{ dataUrl: string; base64: string } | null>(null);
  const readyRef = useRef(false);
  const begunRef = useRef(false);
  const micDeclinedRef = useRef(false);
  const cameraApprovedRef = useRef(false);
  const cameraDeclinedRef = useRef(false);
  const cameraOffRef = useRef(false);
  const recGenRef = useRef(0);
  const restartTimerRef = useRef<number | undefined>(undefined);
  const screenshotInputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { const t = window.setInterval(() => setSeconds(s => s + 1), 1000); return () => window.clearInterval(t); }, []);
  const timer = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  const stopStream = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setStreamReady(false);
  };

  const startMedia = async (forMode: LiveMode, face: "user" | "environment", force = false) => {
    // A screenshot is already shared (mobile) — don't reopen a picker over it.
    if (forMode === "screen" && sharedImageRef.current && !force) return;
    // Screen share never starts on its own: the panel explains first and the
    // user taps Pick screenshot / Share live screen (force) to begin.
    if (forMode === "screen" && !force) { setShowSharePanel(true); return; }
    const key = `${forMode}:${face}`;
    if (!force && mediaKeyRef.current === key) return;
    mediaKeyRef.current = key;
    const token = ++mediaTokenRef.current;
    setNotice("");
    stopStream();
    if (forMode === "voice") return;
    try {
      let stream: MediaStream;
      if (forMode === "video") {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("no-camera-api");
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: face }, audio: false });
      } else {
        const md = navigator.mediaDevices as MediaDevices & { getDisplayMedia?: (c: MediaStreamConstraints) => Promise<MediaStream> };
        if (!md?.getDisplayMedia) {
          // Phone/tablet browser: no live capture API. Offer screenshot share.
          mediaKeyRef.current = "";
          setShowSharePanel(true);
          return;
        }
        stream = await md.getDisplayMedia({ video: true, audio: false });
      }
      if (token !== mediaTokenRef.current || endedRef.current) { stream.getTracks().forEach(t => t.stop()); return; }
      streamRef.current = stream;
      if (forMode === "video") {
        cameraApprovedRef.current = true;
        // Respect a camera-off tap made while the camera was starting.
        stream.getVideoTracks().forEach(t => { t.enabled = !cameraOffRef.current; });
      }
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      setStreamReady(true);
      setNotice("");
      setShowSharePanel(false);
      sharedImageRef.current = null;
      setSharedImage(null);
      stream.getVideoTracks()[0]?.addEventListener("ended", () => {
        if (endedRef.current) return;
        setStreamReady(false);
        mediaKeyRef.current = "";
        if (forMode === "screen") setShowSharePanel(true);
        else setNotice("Camera stopped. Tap Video again to restart it.");
      });
    } catch (err) {
      if (token !== mediaTokenRef.current) return;
      mediaKeyRef.current = "";
      const denied = err instanceof Error && (err.name === "NotAllowedError" || err.name === "SecurityError");
      if (forMode === "video" && denied) {
        setNotice(CAMERA_DENIED_HELP);
      } else if (forMode === "screen") {
        // Picker cancelled or blocked (common inside app webviews) — the
        // screenshot panel is the working path, so show that, not an error.
        if (sharedImageRef.current) setNotice("Live share didn't start — your shared screenshot is still on.");
        else setShowSharePanel(true);
      } else {
        setNotice("Camera didn't start. Allow camera permission, then tap Video again.");
      }
    }
  };

  const captureFrame = (): string | null => {
    if (modeRef.current === "screen" && sharedImageRef.current) return sharedImageRef.current.base64;
    if (cameraOffRef.current) return null; // camera off means off — no frames sent
    const v = videoRef.current;
    if (!v || !streamRef.current || v.videoWidth === 0) return null;
    const scale = Math.min(1, 1280 / v.videoWidth);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(v.videoWidth * scale);
    canvas.height = Math.round(v.videoHeight * scale);
    const ctx2d = canvas.getContext("2d");
    if (!ctx2d) return null;
    ctx2d.drawImage(v, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.82).split(",")[1] ?? null;
  };

  // Share a screenshot (or a photo of a screen) from the phone. Converted to
  // JPEG so any gallery format works, shown full-screen as the shared screen.
  const onShareImage = async (file: File | undefined) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("bad-image"));
        img.src = url;
      });
      const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx2d = canvas.getContext("2d");
      if (!ctx2d) throw new Error("no-canvas");
      ctx2d.drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.86);
      const shared = { dataUrl, base64: dataUrl.split(",")[1] ?? "" };
      stopStream();
      mediaKeyRef.current = "";
      sharedImageRef.current = shared;
      setSharedImage(shared);
      setShowSharePanel(false);
      setNotice("");
      const seen = "I can see your screen now. Ask me anything about it.";
      setLines(prev => [...prev.slice(-5), { role: "assistant" as const, text: seen }]);
      setStatus("Screen shared — just talk, or tap “What do you see?”");
      if (speakerRef.current && phaseRef.current === "listening") speakReplyRef.current(seen);
    } catch {
      setNotice("That image couldn't be opened. Try another screenshot.");
      setShowSharePanel(true);
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const stopSharingImage = () => {
    sharedImageRef.current = null;
    setSharedImage(null);
    setShowSharePanel(true);
    setStatus("Screen share stopped. Share again whenever you're ready.");
  };

  /* ---- Live-call engine ----
     The mic never closes during the call: recognition runs continuously
     while Nova listens, thinks AND speaks. A short pause ends his turn
     (no waiting for the recognizer to decide), and talking over Nova
     interrupts her immediately — like a real call, not voice notes. */
  const speakReply = (text: string) => {
    const turn = turnRef.current;
    if (!speakerRef.current || endedRef.current) {
      if (!endedRef.current) setPhase("listening");
      return;
    }
    speakingTextRef.current = text;
    setPhase("speaking");
    speakText(text, () => {
      if (speakingTextRef.current === text) {
        lastSpokenRef.current = text;
        speechEndedAtRef.current = Date.now();
        speakingTextRef.current = "";
      }
      if (endedRef.current || turn !== turnRef.current) return;
      setPhase("listening");
      if (!mutedRef.current && !micDeclinedRef.current) startListening();
    });
  };
  const speakReplyRef = useRef(speakReply);
  speakReplyRef.current = speakReply;

  const flushTurn = () => {
    window.clearTimeout(flushTimerRef.current);
    const text = `${pendingRef.current} ${interimRef.current}`.trim();
    pendingRef.current = ""; interimRef.current = ""; setInterim("");
    if (!text || endedRef.current || mutedRef.current) return;
    lastUserSpeechRef.current = Date.now();
    nudgedRef.current = false;
    // Fresh recognizer for the next turn so nothing is heard twice;
    // it reopens at once, so he can interrupt Nova's reply.
    try { recRef.current?.abort(); } catch { /* noop */ }
    recGenRef.current += 1;
    void handleRef.current(text);
    window.setTimeout(() => { if (!endedRef.current && !mutedRef.current) startListening(); }, 150);
  };
  const scheduleFlush = () => {
    window.clearTimeout(flushTimerRef.current);
    flushTimerRef.current = window.setTimeout(flushTurn, 900);
  };

  const startListening = () => {
    if (!readyRef.current || micDeclinedRef.current || endedRef.current || mutedRef.current) return;
    if (micBlockedRef.current) { setStatus("Microphone is blocked — type below, or allow it in browser settings."); return; }
    const Ctor = recognitionCtor();
    if (!Ctor) {
      setStatus("Voice listening isn't supported in this browser — type below, or try Chrome.");
      return;
    }
    try { recRef.current?.abort(); } catch { /* already stopped */ }
    const gen = ++recGenRef.current;
    const rec = new Ctor();
    // He talks in Urdu: ur-PK hears it properly (en-IN turned it into
    // gibberish, so Nova seemed deaf). Falls back if unsupported.
    rec.lang = recLangRef.current; rec.interimResults = true; rec.continuous = true; rec.maxAlternatives = 1;
    rec.onresult = ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => {
      if (gen !== recGenRef.current || endedRef.current || mutedRef.current) return;
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const seg = (e.results[i]?.[0]?.transcript ?? "").trim();
        if (!seg) continue;
        // Nova's own voice coming back through the speaker is not him.
        const echo = isEchoOf(seg, speakingTextRef.current)
          || (Date.now() - speechEndedAtRef.current < 2500 && isEchoOf(seg, lastSpokenRef.current));
        if (echo) continue;
        if (phaseRef.current === "speaking") {
          // Barge-in: he talked over Nova — she stops and listens.
          if (!e.results[i]?.isFinal && normWords(seg).length < 2) continue;
          turnRef.current += 1;
          stopSpeaking();
          speakingTextRef.current = "";
          setPhase("listening");
        } else if (phaseRef.current === "thinking") {
          // He changed his mind mid-thought: drop the pending reply.
          turnRef.current += 1;
          setPhase("listening");
        }
        lastUserSpeechRef.current = Date.now();
        if (e.results[i]?.isFinal) pendingRef.current = `${pendingRef.current} ${seg}`.trim();
        else interim = seg;
      }
      interimRef.current = interim;
      const shown = `${pendingRef.current} ${interim}`.trim();
      if (shown) { setInterim(shown); scheduleFlush(); }
    }) as never;
    rec.onerror = ((e: { error?: string }) => {
      if (gen !== recGenRef.current) return;
      if (e.error === "language-not-supported") {
        recLangRef.current = "en-IN";
        window.setTimeout(() => startListening(), 200);
      } else if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        micBlockedRef.current = true;
        setNotice(MIC_DENIED_HELP);
        setStatus("Microphone is blocked — type below instead.");
      }
      // no-speech / network / aborted: onend quietly reopens the mic.
    }) as never;
    rec.onend = () => {
      if (gen !== recGenRef.current) return;
      if (!endedRef.current && !mutedRef.current && !micBlockedRef.current && !micDeclinedRef.current) {
        restartTimerRef.current = window.setTimeout(() => startListening(), 250);
      }
    };
    recRef.current = rec;
    try { rec.start(); if (phaseRef.current === "idle") setPhase("listening"); }
    catch { /* recognition already running */ }
  };

  const handleUtterance = async (text: string) => {
    if (endedRef.current) return;
    const turn = ++turnRef.current;
    stopSpeaking();
    speakingTextRef.current = "";
    const promptFirst = (msg: string) => {
      setLines(prev => [...prev.slice(-5), { role: "assistant" as const, text: msg }]);
      speakReply(msg);
    };
    if (modeRef.current === "screen" && !captureFrame()) {
      setShowSharePanel(true);
      promptFirst("Share your screen first — pick a screenshot, then ask me about it.");
      return;
    }
    if (modeRef.current === "video" && !captureFrame()) {
      promptFirst(cameraOffRef.current
        ? "Your camera is off, so I can't see anything. Turn it on, or switch to Voice to just talk."
        : "Your camera isn't on yet, so I can't see. Allow camera permission, or switch to Voice to just talk.");
      return;
    }
    setLines(prev => [...prev.slice(-5), { role: "user" as const, text }]);
    setPhase("thinking");
    try {
      const frame = modeRef.current === "voice" ? null : captureFrame();
      const res = frame
        ? await api.sendVisionMessage({
            chatId: chatIdRef.current, text, imageDataBase64: frame, mimeType: "image/jpeg",
            source: modeRef.current === "screen" ? "screen" : "camera", live: true,
          })
        : await api.sendMessage({ chatId: chatIdRef.current, text, live: true });
      chatIdRef.current = res.chatId;
      onChatId(res.chatId);
      if (endedRef.current || turn !== turnRef.current) return; // he interrupted / moved on
      setLines(prev => [...prev.slice(-5), { role: "assistant" as const, text: res.reply }]);
      speakReply(res.reply);
    } catch {
      if (endedRef.current || turn !== turnRef.current) return;
      promptFirst("Sorry, that didn't go through. Say it again?");
    }
  };
  const handleRef = useRef(handleUtterance);
  handleRef.current = handleUtterance;

  // Mic level for the orb, so he can SEE Nova hearing him. Best-effort:
  // if the parallel mic stream fails, the call still works without it.
  const stopMeter = () => {
    if (!meterRef.current) return;
    cancelAnimationFrame(meterRef.current.raf);
    meterRef.current.stream.getTracks().forEach(t => t.stop());
    void meterRef.current.ctx.close().catch(() => undefined);
    meterRef.current = null;
    setLevel(0);
  };
  const startMeter = async () => {
    if (meterRef.current || micDeclinedRef.current || !navigator.mediaDevices?.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      if (endedRef.current) { stream.getTracks().forEach(t => t.stop()); return; }
      const ctx = new AudioContext();
      void ctx.resume().catch(() => undefined);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const meter = { stream, ctx, raf: 0 };
      meterRef.current = meter;
      let last = 0;
      const tick = () => {
        if (meterRef.current !== meter) return;
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (const v of data) { const d = (v - 128) / 128; sum += d * d; }
        const rms = Math.min(1, Math.sqrt(sum / data.length) * 3.2);
        if (Math.abs(rms - last) > 0.04) { last = rms; setLevel(rms); }
        meter.raf = requestAnimationFrame(tick);
      };
      tick();
    } catch (err) {
      if (err instanceof Error && (err.name === "NotAllowedError" || err.name === "SecurityError")) {
        micBlockedRef.current = true;
        setNotice(MIC_DENIED_HELP);
      }
    }
  };

  // Long silence on a call feels dead: Nova checks in once, gently.
  useEffect(() => {
    const t = window.setInterval(() => {
      if (endedRef.current || mutedRef.current || micDeclinedRef.current || nudgedRef.current) return;
      if (phaseRef.current !== "listening") return;
      if (modeRef.current === "screen" && !sharedImageRef.current && !streamRef.current) return;
      if (Date.now() - lastUserSpeechRef.current < 35_000) return;
      nudgedRef.current = true;
      const msg = `I'm here, ${userName}. Just talk — what's on your mind?`;
      setLines(prev => [...prev.slice(-5), { role: "assistant" as const, text: msg }]);
      speakReplyRef.current(msg);
    }, 5000);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const greeting = initialMode === "screen"
    ? `Hi ${userName}, share your screen and ask me anything about it.`
    : initialMode === "video"
      ? `Hi ${userName}, show me something through your camera and ask.`
      : `Yes ${userName}? I'm listening — just talk to me.`;
  const beginCall = () => {
    if (begunRef.current) {
      // Already in the call (e.g. mic permission re-asked after declining):
      // just resume listening, never re-run the opening command.
      setPermPhase("ready");
      if (!micDeclinedRef.current && !mutedRef.current) { startListening(); void startMeter(); }
      return;
    }
    begunRef.current = true;
    readyRef.current = true;
    setPermPhase("ready");
    lastUserSpeechRef.current = Date.now();
    if (!(modeRef.current === "video" && cameraDeclinedRef.current)) {
      void startMedia(modeRef.current, facing);
    }
    if (!micDeclinedRef.current && !mutedRef.current) { startListening(); void startMeter(); }
    // Nova speaks first, like answering a call — the mic is already open,
    // so he can talk over the greeting if he wants.
    if (initialCommand) void handleRef.current(initialCommand);
    else if (micDeclinedRef.current) { setShowTyped(true); speakReply(greeting); }
    else speakReply(greeting);
  };

  // Start media whenever the mode/camera changes — but only after the
  // permission gate, and camera gets its own clear ask the first time.
  useEffect(() => {
    modeRef.current = mode;
    if (!readyRef.current) return;
    if (mode === "video" && cameraDeclinedRef.current && !streamRef.current) return;
    if (mode === "video" && !cameraApprovedRef.current && !streamRef.current) {
      let cancelled = false;
      void queryPermission("camera").then(state => {
        if (cancelled || endedRef.current || modeRef.current !== "video") return;
        if (state === "granted") void startMedia("video", facing);
        else if (state === "denied") setNotice(CAMERA_DENIED_HELP);
        else setCameraAsk(true);
      });
      return () => { cancelled = true; };
    }
    void startMedia(mode, facing);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, facing]);

  useEffect(() => {
    endedRef.current = false;
    setLines([{ role: "assistant", text: initialCommand ? `Yes ${userName}, on it.` : greeting }]);
    setStatus("Checking permissions…");
    let cancelled = false;
    void (async () => {
      const mic = await queryPermission("microphone");
      const cam = initialMode === "video" ? await queryPermission("camera") : "granted";
      if (cancelled || endedRef.current) return;
      if (mic === "denied") { setDeniedKind("mic"); setPermPhase("denied"); return; }
      if (cam === "denied") { setDeniedKind("camera"); setPermPhase("denied"); return; }
      if (mic === "granted" && cam === "granted") beginCall();
      else setPermPhase("ask");
    })();
    return () => {
      cancelled = true;
      endedRef.current = true;
      turnRef.current += 1;
      window.clearTimeout(restartTimerRef.current);
      window.clearTimeout(flushTimerRef.current);
      try { recRef.current?.abort(); } catch { /* noop */ }
      stopSpeaking();
      stopMeter();
      stopStream();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const switchMode = (m: LiveMode) => {
    if (m === mode) { void startMedia(m, facing, true); return; }
    setCameraOff(false);
    cameraOffRef.current = false;
    if (m === "video") cameraDeclinedRef.current = false; // explicit tap: ask again
    setMode(m);
  };
  const toggleMute = () => {
    if (micDeclinedRef.current && muted) { setPermPhase("ask"); return; }
    const next = !muted;
    setMuted(next); mutedRef.current = next;
    meterRef.current?.stream.getAudioTracks().forEach(t => { t.enabled = !next; });
    if (next) {
      window.clearTimeout(flushTimerRef.current);
      pendingRef.current = ""; interimRef.current = ""; setInterim("");
      recGenRef.current += 1;
      try { recRef.current?.abort(); } catch { /* noop */ }
      setStatus("Muted — tap the mic to talk again.");
    } else { lastUserSpeechRef.current = Date.now(); startListening(); }
  };
  const toggleSpeaker = () => {
    const next = !speakerOn;
    setSpeakerOn(next); speakerRef.current = next;
    if (!next) stopSpeaking();
  };
  const toggleCamera = () => {
    const next = !cameraOff;
    setCameraOff(next);
    cameraOffRef.current = next;
    streamRef.current?.getVideoTracks().forEach(t => { t.enabled = !next; });
  };
  const endCall = () => {
    endedRef.current = true;
    turnRef.current += 1;
    window.clearTimeout(restartTimerRef.current);
    window.clearTimeout(flushTimerRef.current);
    try { recRef.current?.abort(); } catch { /* noop */ }
    stopSpeaking();
    stopMeter();
    stopStream();
    onClose();
  };
  const askTyped = (text: string) => {
    const t = text.trim();
    if (!t) return;
    setTyped("");
    lastUserSpeechRef.current = Date.now();
    nudgedRef.current = false;
    void handleUtterance(t);
  };

  const modeLabel = mode === "voice" ? "Voice call" : mode === "video" ? "Video call" : "Screen share";
  const lastLine = lines[lines.length - 1];
  const statusText = muted && phase !== "speaking" && phase !== "thinking"
    ? "Muted — tap the mic to talk again."
    : phase === "speaking" ? `${assistantName} is speaking — just talk to interrupt`
    : phase === "thinking" ? `${assistantName} is thinking…`
    : phase === "listening" ? "Listening — just talk"
    : status;

  return (
    <div className="fixed inset-0 z-40 bg-[var(--call-bg)] text-white flex flex-col" role="dialog" aria-modal="true" aria-label={`${modeLabel} with ${assistantName}`}>
      {/* Camera / screen preview */}
      <video ref={videoRef} autoPlay playsInline muted aria-label={mode === "screen" ? "Your shared screen" : "Your camera preview"}
        className={`absolute inset-0 w-full h-full ${mode === "screen" ? "object-contain bg-black" : "object-cover"} ${mode === "voice" || cameraOff || !streamReady ? "hidden" : ""} ${mode === "video" && facing === "user" ? "-scale-x-100" : ""}`} />
      {mode === "screen" && sharedImage && (
        <img src={sharedImage.dataUrl} alt="Your shared screen screenshot"
          className="absolute inset-0 w-full h-full object-contain bg-black" />
      )}
      <input ref={screenshotInputRef} type="file" accept="image/*" className="hidden" tabIndex={-1} aria-hidden="true"
        onChange={e => { void onShareImage(e.target.files?.[0]); e.target.value = ""; }} />
      <input ref={photoInputRef} type="file" accept="image/*" capture="environment" className="hidden" tabIndex={-1} aria-hidden="true"
        onChange={e => { void onShareImage(e.target.files?.[0]); e.target.value = ""; }} />
      {mode === "screen" && !sharedImage && !streamReady ? (
        <div className="absolute inset-0 flex items-start justify-center px-5 pt-32"
          style={{ background: "radial-gradient(circle at 50% 38%, var(--call-bg2) 0%, var(--call-bg) 68%)" }}>
          <div className="w-full max-w-sm bg-white/10 backdrop-blur border border-white/20 rounded-[28px] p-4 text-center max-h-[52dvh] overflow-y-auto">
            <div className="flex justify-center"><Orb size={40} /></div>
            <h2 className="mt-2 text-xl font-extrabold">Share your screen</h2>
            <p className="mt-1.5 text-sm text-white/75 leading-relaxed">
              {displaySupported
                ? "Share live, or pick a screenshot — I'll look at it and answer. Share a new one any time your screen changes."
                : "On this phone, pick a screenshot of your screen — I'll look at it and answer. Share a new one any time your screen changes."}
            </p>
            <p className="mt-1.5 text-xs text-white/60 leading-relaxed">
              Your photos stay private: only the one screenshot or photo you pick is shared with {assistantName}, and only for this call. Nothing is shared until you pick it.
            </p>
            <button type="button" onClick={() => screenshotInputRef.current?.click()}
              className="mt-3 w-full py-3 rounded-full bg-white text-[#111113] font-extrabold inline-flex items-center justify-center gap-2 active:scale-[.98]">
              <ImagePlus size={19} /> Pick screenshot
            </button>
            <button type="button" onClick={() => photoInputRef.current?.click()}
              className="mt-2 w-full py-3 rounded-full bg-white/15 border border-white/25 font-bold inline-flex items-center justify-center gap-2 active:scale-[.98]">
              <Camera size={19} /> Take photo of screen
            </button>
            {displaySupported && (
              <button type="button" onClick={() => void startMedia("screen", facing, true)}
                className="mt-2 w-full py-3 rounded-full bg-white/15 border border-white/25 font-bold inline-flex items-center justify-center gap-2 active:scale-[.98]">
                <MonitorUp size={19} /> Share live screen
              </button>
            )}
          </div>
        </div>
      ) : (mode === "voice" || cameraOff || !streamReady) && !(mode === "screen" && sharedImage) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 px-6 text-center"
          style={{ background: "radial-gradient(circle at 50% 38%, var(--call-bg2) 0%, var(--call-bg) 68%)" }}>
          <div className="relative flex items-center justify-center">
            <span className={`absolute w-44 h-44 rounded-full border ${phase === "speaking" ? "border-emerald-300/40 animate-ping" : phase === "thinking" ? "border-white/30 animate-pulse" : "border-white/20"}`} aria-hidden />
            <span className="absolute rounded-full border border-white/25 transition-all duration-100" aria-hidden
              style={{ width: 144 + (phase === "listening" && !muted ? level * 56 : 0), height: 144 + (phase === "listening" && !muted ? level * 56 : 0), opacity: phase === "listening" && !muted ? 0.35 + level * 0.65 : 0.35 }} />
            <div className="transition-transform duration-100"
              style={{ transform: `scale(${phase === "listening" && !muted ? 1 + level * 0.22 : phase === "speaking" ? 1.06 : 1})` }}>
              <Orb size={112} />
            </div>
          </div>
          <p className="text-sm font-semibold text-white/80" aria-hidden>
            {phase === "speaking" ? `${assistantName} is speaking` : phase === "thinking" ? `${assistantName} is thinking…` : muted ? "Muted" : phase === "listening" ? "Listening…" : ""}
          </p>
          {mode !== "voice" && !streamReady && (
            <p className="text-sm text-white/70 max-w-sm">
              {mode === "screen" ? "Waiting for your screen…" : cameraOff ? "Camera is off — I can still hear you." : "Starting your camera…"}
            </p>
          )}
        </div>
      )}

      {/* Top bar */}
      <div className="relative z-10 pt-safe px-4">
        <div className="flex items-center gap-3 pt-3">
          <Orb size={36} />
          <div className="flex-1 min-w-0">
            <p className="font-extrabold leading-tight truncate">{assistantName} · {modeLabel}</p>
            <p className="text-xs text-emerald-300 font-semibold">● Live · {timer}</p>
          </div>
        </div>
        <div className="mt-3 flex bg-white/10 backdrop-blur rounded-full p-1" role="group" aria-label="Call type">
          {([
            ["voice", "Voice", Phone], ["video", "Video", Video], ["screen", "Screen", MonitorUp],
          ] as [LiveMode, string, typeof Phone][]).map(([m, label, Icon]) => (
            <button key={m} type="button" onClick={() => switchMode(m)} aria-pressed={mode === m}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-full text-sm font-bold ${mode === m ? "bg-white text-[#111113]" : "text-white/85"}`}>
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>
        {notice && (
          <div className="mt-3 bg-black/55 backdrop-blur rounded-2xl px-4 py-3 text-sm leading-relaxed" role="alert">
            {notice}
            {mode === "screen" && (
              <button type="button" onClick={() => screenshotInputRef.current?.click()}
                className="mt-2 block px-4 py-2 rounded-full bg-white text-[#111113] font-bold text-sm">Pick screenshot</button>
            )}
            {mode === "video" && (
              <button type="button" onClick={() => void startMedia("video", facing, true)}
                className="mt-2 block px-4 py-2 rounded-full bg-white text-[#111113] font-bold text-sm">Start camera</button>
            )}
          </div>
        )}
        {mode === "screen" && sharedImage && (
          <div className="mt-3 inline-flex items-center gap-2 bg-black/55 backdrop-blur rounded-full pl-3.5 pr-1.5 py-1.5 text-[13px] font-bold">
            <MonitorUp size={15} className="text-emerald-300" /> Screen shared
            <button type="button" onClick={() => screenshotInputRef.current?.click()}
              className="px-3 py-1.5 rounded-full bg-white text-[#111113] text-xs font-extrabold">Update</button>
            <button type="button" onClick={stopSharingImage} aria-label="Stop sharing screen"
              className="p-1.5 rounded-full bg-white/15"><X size={14} /></button>
          </div>
        )}
      </div>

      <div className="flex-1" />

      {/* Live captions: one subtitle line, like a call — not chat bubbles */}
      <div className="relative z-10 px-5 space-y-2.5">
        <div className={`min-h-[3.5rem] flex-col items-center justify-end text-center ${mode === "screen" && !sharedImage && !streamReady ? "hidden" : "flex"}`}>
          {interim ? (
            <p className="max-w-md text-[17px] leading-snug font-medium text-white/95">
              <span className="text-emerald-300 font-bold">You: </span>{interim}…
            </p>
          ) : lastLine ? (
            <p className="max-w-md text-[17px] leading-snug font-medium text-white/95">
              <span className={lastLine.role === "user" ? "text-emerald-300 font-bold" : "text-white/60 font-bold"}>
                {lastLine.role === "user" ? "You: " : `${assistantName}: `}
              </span>{lastLine.text}
            </p>
          ) : null}
        </div>
        <p role="status" className={`text-center text-[13px] font-semibold text-white/70 ${mode === "screen" && !sharedImage && !streamReady ? "hidden" : ""}`}>{statusText}</p>
        {mode !== "voice" && !(mode === "screen" && !sharedImage && !streamReady) && (
          <div className="flex justify-center">
            <button type="button" onClick={() => askTyped(mode === "screen" ? "What do you see on my screen?" : "What do you see?")}
              className="px-4 py-2 rounded-full bg-white/12 backdrop-blur border border-white/20 text-[13px] font-semibold inline-flex items-center gap-1.5 active:scale-[.98]">
              <Eye size={15} /> What do you see?
            </button>
          </div>
        )}
        {showTyped && (
          <form className="flex items-center gap-2 bg-white/12 backdrop-blur border border-white/20 rounded-full p-1.5"
            onSubmit={e => { e.preventDefault(); askTyped(typed); }}>
            <label className="sr-only" htmlFor="live-typed">Type instead of speaking</label>
            <input id="live-typed" value={typed} onChange={e => setTyped(e.target.value)} {...FIELDS.sendVisionMessage.text}
              placeholder={mode === "voice" ? "Type here…" : "Ask about what I see…"}
              className="flex-1 min-w-0 bg-transparent px-3.5 py-2 outline-none placeholder:text-white/55 text-[15px]" />
            <button type="submit" aria-label="Send typed message" disabled={!typed.trim()}
              className="p-2.5 rounded-full bg-white text-[#111113] disabled:opacity-40 shrink-0"><Send size={18} /></button>
          </form>
        )}
      </div>

      {/* Controls */}
      <div className="relative z-10 px-4 pt-3 pb-safe">
        <div className="flex items-center justify-center gap-2.5 pb-3">
          <button type="button" onClick={toggleMute} aria-label={muted ? "Unmute microphone" : "Mute microphone"} aria-pressed={muted}
            className={`w-12 h-12 rounded-full flex items-center justify-center backdrop-blur ${muted ? "bg-white text-[#111113]" : "bg-white/15 border border-white/25"}`}>
            {muted ? <MicOff size={24} /> : <Mic size={24} />}
          </button>
          {mode === "video" && (
            <>
              <button type="button" onClick={toggleCamera} aria-label={cameraOff ? "Turn camera on" : "Turn camera off"} aria-pressed={cameraOff}
                className={`w-12 h-12 rounded-full flex items-center justify-center backdrop-blur ${cameraOff ? "bg-white text-[#111113]" : "bg-white/15 border border-white/25"}`}>
                {cameraOff ? <VideoOff size={24} /> : <Video size={24} />}
              </button>
              <button type="button" onClick={() => setFacing(f => (f === "user" ? "environment" : "user"))}
                aria-label="Flip camera"
                className="w-12 h-12 rounded-full flex items-center justify-center bg-white/15 border border-white/25 backdrop-blur">
                <SwitchCamera size={24} />
              </button>
            </>
          )}
          {mode === "screen" && (
            <>
              <button type="button" onClick={() => screenshotInputRef.current?.click()}
                aria-label={sharedImage ? "Update shared screenshot" : "Share a screenshot of your screen"}
                className="w-12 h-12 rounded-full flex items-center justify-center bg-white text-[#111113] backdrop-blur">
                <ImagePlus size={24} />
              </button>
              {displaySupported && (
                <button type="button" onClick={() => void startMedia("screen", facing, true)}
                  aria-label="Share live screen"
                  className="w-12 h-12 rounded-full flex items-center justify-center bg-white/15 border border-white/25 backdrop-blur">
                  <MonitorUp size={24} />
                </button>
              )}
            </>
          )}
          <button type="button" onClick={() => setShowTyped(v => !v)} aria-label={showTyped ? "Hide typing box" : "Type instead of speaking"} aria-pressed={showTyped}
            className={`w-12 h-12 rounded-full flex items-center justify-center backdrop-blur ${showTyped ? "bg-white text-[#111113]" : "bg-white/15 border border-white/25"}`}>
            <Keyboard size={22} />
          </button>
          <button type="button" onClick={toggleSpeaker} aria-label={speakerOn ? "Turn voice replies off" : "Turn voice replies on"} aria-pressed={speakerOn}
            className={`w-12 h-12 rounded-full flex items-center justify-center backdrop-blur ${speakerOn ? "bg-white/15 border border-white/25" : "bg-white text-[#111113]"}`}>
            {speakerOn ? <Volume2 size={24} /> : <VolumeX size={24} />}
          </button>
          <button type="button" onClick={endCall} aria-label="End call"
            className="w-16 h-12 rounded-full flex items-center justify-center bg-[#E5484D] shadow-lg shadow-red-900/40 active:scale-95">
            <PhoneOff size={26} />
          </button>
        </div>
      </div>

      {permPhase === "ask" && (
        <PermissionSheet
          icon={mode === "video" ? <Video size={28} /> : mode === "screen" ? <MonitorUp size={28} /> : <Mic size={28} />}
          title={mode === "video" ? "Allow camera & microphone?" : mode === "screen" ? "Share your screen & talk?" : "Allow your microphone?"}
          lines={[
            `Microphone: so ${assistantName} can hear you talk during this call. It stops when you end the call or mute.`,
            ...(mode === "video" ? [`Camera: so ${assistantName} can see what you show. A frame is sent only when you ask a question — and never while the camera is off.`] : []),
            ...(mode === "screen" ? ["Screen: nothing is shared yet. Next you'll choose a screenshot from your photos, take a photo, or share live — only what you pick is seen."] : []),
            "Your browser will ask for permission next. You can say no and type instead.",
          ]}
          allowLabel="Allow & start call" declineLabel="Not now — I'll type"
          onAllow={() => { micDeclinedRef.current = false; setMuted(false); mutedRef.current = false; beginCall(); }}
          onDecline={() => {
            micDeclinedRef.current = true;
            if (mode === "video") cameraDeclinedRef.current = true;
            setMuted(true); mutedRef.current = true;
            beginCall();
          }} />
      )}
      {permPhase === "denied" && (
        <PermissionSheet
          icon={deniedKind === "camera" ? <VideoOff size={28} /> : <MicOff size={28} />}
          title={deniedKind === "camera" ? "Camera is blocked" : "Microphone is blocked"}
          lines={[
            deniedKind === "camera" ? CAMERA_DENIED_HELP : MIC_DENIED_HELP,
            deniedKind === "camera"
              ? "Meanwhile you can continue with a voice-only call."
              : "Meanwhile you can type your questions and read the replies.",
          ]}
          allowLabel={deniedKind === "camera" ? "Continue voice-only" : "Continue typing"}
          declineLabel="End call"
          onAllow={() => {
            if (deniedKind === "camera") { modeRef.current = "voice"; setMode("voice"); }
            else { micDeclinedRef.current = true; setMuted(true); mutedRef.current = true; }
            beginCall();
          }}
          onDecline={endCall} />
      )}
      {cameraAsk && permPhase === "ready" && (
        <PermissionSheet icon={<Video size={28} />} title="Allow your camera?"
          lines={[
            `So ${assistantName} can see what you show during this video call. A frame is sent only when you ask a question — and never while the camera is off.`,
            "Your browser will ask for camera permission next.",
          ]}
          allowLabel="Allow camera" declineLabel="Not now — voice only"
          onAllow={() => { setCameraAsk(false); cameraApprovedRef.current = true; void startMedia("video", facing, true); }}
          onDecline={() => { setCameraAsk(false); setNotice("Camera not allowed — this stays a voice call. Tap Video any time to allow it."); switchMode("voice"); }} />
      )}
    </div>
  );
}

/* ---------------- In-app browser ---------------- */
const QUICK_SITES = [
  { name: "Wikipedia", url: "https://en.wikipedia.org" },
  { name: "Google", url: "https://www.google.com" },
  { name: "YouTube", url: "https://www.youtube.com" },
  { name: "GitHub", url: "https://github.com" },
  { name: "LinkedIn", url: "https://www.linkedin.com" },
  { name: "BBC News", url: "https://www.bbc.com/news" },
];

function BrowserPanel({ assistantName, close }: { assistantName: string; close: () => void }) {
  const [address, setAddress] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histAt, setHistAt] = useState(-1);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{ title: string; url: string; source: string; snippet: string }[] | null>(null);
  const [summary, setSummary] = useState("");
  const [err, setErr] = useState("");
  const current = histAt >= 0 ? history[histAt] : undefined;

  // Some sites never fire iframe load (blocked) — don't spin forever.
  useEffect(() => {
    if (!loading) return;
    const t = window.setTimeout(() => setLoading(false), 15_000);
    return () => window.clearTimeout(t);
  }, [loading, current, reloadKey]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  const open = (url: string) => {
    if (!/^https?:\/\//i.test(url)) { setErr("That link can't be opened here."); return; }
    if (url === current) {
      setResults(null); setSummary(""); setErr("");
      setReloadKey(k => k + 1); setLoading(true);
      return;
    }
    const next = [...history.slice(0, histAt + 1), url];
    setHistory(next);
    setHistAt(next.length - 1);
    setAddress(url);
    setResults(null);
    setSummary("");
    setErr("");
    setLoading(true);
  };

  const search = useMutation({
    mutationFn: (query: string) => api.searchWeb({ query }),
    onSuccess: res => { setResults(res.results); setSummary(res.summary); },
    onError: e => setErr(e instanceof Error && e.message ? e.message : "Search didn't work just now. Try again."),
  });

  const go = (e?: FormEvent) => {
    e?.preventDefault();
    if (search.isPending) return;
    const text = address.trim();
    if (!text) return;
    setErr("");
    const looksLikeUrl = /^https?:\/\//i.test(text) || /^[^\s]+\.[a-z]{2,}(\/\S*)?$/i.test(text);
    if (looksLikeUrl) {
      open(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    } else {
      setResults(null); setSummary(""); setLoading(false);
      search.mutate(text.slice(0, 200));
    }
  };

  return (
    <div className="fixed inset-0 z-30 bg-[var(--bg)] text-[var(--text)] flex flex-col" role="dialog" aria-modal="true" aria-label="In-app browser">
      <div className="pt-safe px-3">
        <div className="flex items-center gap-2 pt-3 pb-2">
          <button type="button" aria-label="Back" disabled={histAt <= 0 && !results}
            onClick={() => {
              if (results) { setResults(null); setSummary(""); setAddress(current ?? ""); setLoading(!!current); return; }
              const at = histAt - 1; setHistAt(at); setAddress(history[at] ?? ""); setResults(null); setSummary(""); setLoading(true);
            }}
            className="p-2.5 rounded-full bg-[var(--surface)] border border-[var(--border)] disabled:opacity-35 shrink-0"><ArrowLeft size={18} /></button>
          <button type="button" aria-label="Forward" disabled={histAt >= history.length - 1}
            onClick={() => { const at = histAt + 1; setHistAt(at); setAddress(history[at] ?? ""); setResults(null); setSummary(""); setLoading(true); }}
            className="hidden sm:block p-2.5 rounded-full bg-[var(--surface)] border border-[var(--border)] disabled:opacity-35 shrink-0"><ArrowRight size={18} /></button>
          <button type="button" aria-label="Reload page" disabled={!current}
            onClick={() => { setReloadKey(k => k + 1); setLoading(true); }}
            className="p-2.5 rounded-full bg-[var(--surface)] border border-[var(--border)] disabled:opacity-35 shrink-0">
            <RotateCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
          <form onSubmit={go} className="flex-1 min-w-0 flex items-center gap-1 bg-[var(--surface)] border border-[var(--border)] rounded-full p-1 pl-3.5">
            <Globe size={16} className="text-[var(--dim)] shrink-0" />
            <label className="sr-only" htmlFor="browser-address">Search the web or type a website address</label>
            <input id="browser-address" value={address} maxLength={2048} onChange={e => setAddress(e.target.value)}
              placeholder="Search or type a site…"
              autoCapitalize="off" autoCorrect="off" inputMode="url"
              className="flex-1 min-w-0 bg-transparent px-1.5 py-2 outline-none text-[15px]" />
            <button type="submit" aria-label="Go or search" disabled={!address.trim() || search.isPending}
              className="p-2.5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] disabled:opacity-40 shrink-0"><Search size={17} /></button>
          </form>
          {current && (
            <a href={current} target="_blank" rel="noreferrer" aria-label="Open this page in your phone browser"
              className="p-2.5 rounded-full bg-[var(--surface)] border border-[var(--border)] shrink-0"><ExternalLink size={18} /></a>
          )}
          <button type="button" aria-label="Close browser" onClick={close}
            className="p-2.5 rounded-full bg-[var(--surface)] border border-[var(--border)] shrink-0"><X size={18} /></button>
        </div>
      </div>

      {err && <p role="alert" className="px-4 pb-2 text-sm text-[var(--coral)] font-semibold">{err}</p>}

      {search.isPending ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 px-6 text-center">
          <Orb size={64} />
          <p role="status" className="font-bold">{assistantName} is searching the web…</p>
        </div>
      ) : results ? (
        <div className="flex-1 overflow-y-auto px-4 pb-safe">
          <div className="max-w-2xl mx-auto py-3">
            {summary.length > 40 && (
              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-4 mb-3">
                <p className="text-xs font-extrabold text-[var(--accent)] mb-1">{assistantName.toUpperCase()} · WEB SUMMARY</p>
                <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{summary}</p>
              </div>
            )}
            {results.length === 0 && <p className="text-center text-[var(--dim)] font-semibold py-8">No results found. Try different words.</p>}
            <ul className="space-y-2.5">
              {results.map(r => (
                <li key={r.url} className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-4">
                  <button type="button" onClick={() => open(r.url)} className="text-left w-full">
                    <span className="block text-xs font-bold text-[var(--mint)] truncate">{r.source || r.url}</span>
                    <span className="block font-extrabold leading-snug mt-0.5">{r.title}</span>
                    {r.snippet && <span className="block text-sm text-[var(--dim)] leading-relaxed mt-1 line-clamp-3">{r.snippet}</span>}
                  </button>
                  <a href={r.url} target="_blank" rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-[13px] font-bold text-[var(--accent)]">
                    Open in phone browser <ExternalLink size={13} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : current ? (
        <div className="flex-1 flex flex-col min-h-0">
          <iframe key={`${current}-${reloadKey}`} src={current} title={`Web page: ${current}`}
            onLoad={() => setLoading(false)}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation"
            className="flex-1 w-full bg-white border-0" />
          <p className="px-4 py-2 pb-safe text-xs text-[var(--dim)] text-center">
            Blank page? Some sites (Google, YouTube, LinkedIn) block opening inside apps — tap
            <ExternalLink size={12} className="inline mx-1 -mt-0.5" />
            above to open it in your phone browser.
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-4 pb-safe">
          <div className="max-w-2xl mx-auto py-6 text-center">
            <div className="flex justify-center"><Orb size={72} /></div>
            <h2 className="text-2xl font-extrabold mt-4">Browse with {assistantName}</h2>
            <p className="text-[var(--dim)] mt-1.5 text-[15px] leading-relaxed max-w-sm mx-auto">
              Search the web or type any website above — it opens right here inside the app.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-2.5">
              {QUICK_SITES.map(site => (
                <button key={site.name} type="button" onClick={() => open(site.url)}
                  className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl py-4 px-2 font-bold text-sm inline-flex flex-col items-center gap-2 active:scale-[.98]">
                  <Globe size={22} className="text-[var(--accent)]" /> {site.name}
                </button>
              ))}
            </div>
            <p className="text-xs text-[var(--dim)] mt-6 leading-relaxed max-w-sm mx-auto">
              Honest limit: this is an in-app browser — it can't control Chrome on your phone or laptop, and some sites block being shown inside other apps. For those, use the open-in-browser button.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Install (PWA) ---------------- */
function InstallSheet({ assistantName, canPrompt, onPrompt, close }: {
  assistantName: string; canPrompt: boolean; onPrompt: () => void; close: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);
  return (
    <div className="fixed inset-0 z-30 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-6" role="dialog" aria-modal="true" aria-label="Install this app on your phone">
      <div className="bg-[var(--surface)] w-full max-w-md rounded-t-[28px] sm:rounded-[28px] p-6 pb-safe max-h-[92dvh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold inline-flex items-center gap-2"><Smartphone size={22} className="text-[var(--accent)]" /> Install on your phone</h2>
          <button type="button" aria-label="Close install help" onClick={close} className="p-2 rounded-full bg-[var(--surface2)]"><X size={18} /></button>
        </div>
        <p className="text-sm text-[var(--dim)] mt-1.5 leading-relaxed">
          Add {assistantName} to your home screen and it opens full-screen like a real app — no app store needed.
        </p>
        {canPrompt && (
          <button type="button" onClick={onPrompt}
            className="mt-4 w-full py-3.5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-extrabold inline-flex items-center justify-center gap-2">
            <Download size={18} /> Install now
          </button>
        )}
        <h3 className="font-extrabold mt-5">Android (Chrome)</h3>
        <ol className="mt-2 space-y-2 text-[15px] leading-relaxed list-none">
          {[
            "Open this app in Chrome on your phone.",
            "Tap the ⋮ menu at the top-right of Chrome.",
            "Tap “Install app” — or “Add to Home screen” if you see that instead.",
            "Tap Install / Add. The app icon appears on your home screen.",
          ].map((step, i) => (
            <li key={step} className="flex gap-3">
              <span className="w-6 h-6 rounded-full bg-[var(--surface2)] text-[var(--accent)] text-[13px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <h3 className="font-extrabold mt-5">iPhone (Safari)</h3>
        <ol className="mt-2 space-y-2 text-[15px] leading-relaxed list-none">
          {[
            "Open this app in Safari.",
            "Tap the Share button at the bottom.",
            "Tap “Add to Home Screen”, then Add.",
          ].map((step, i) => (
            <li key={step} className="flex gap-3">
              <span className="w-6 h-6 rounded-full bg-[var(--surface2)] text-[var(--accent)] text-[13px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <p className="text-xs text-[var(--dim)] mt-5 leading-relaxed">
          If you're viewing this inside another app, open it in Chrome (Android) or Safari (iPhone) first — install options live in the browser menu.
        </p>
      </div>
    </div>
  );
}

/* ---------------- Plans & tokens (demo checkout) ---------------- */
const PLANS = [
  { id: "starter" as const, name: "Starter", tokens: 500, pricePkr: 299, blurb: "For everyday chats and questions.", popular: false },
  { id: "plus" as const, name: "Plus", tokens: 2000, pricePkr: 999, blurb: "Voice, video and screen-share heavy use.", popular: true },
  { id: "pro" as const, name: "Pro", tokens: 6000, pricePkr: 2499, blurb: "Best value for power users.", popular: false },
];

function PlansTab({ home, assistantName, onChanged }: { home: Home; assistantName: string; onChanged: () => void }) {
  const [checkout, setCheckout] = useState<(typeof PLANS)[number] | null>(null);
  const [method, setMethod] = useState("Card");
  const [done, setDone] = useState<string>("");
  const [err, setErr] = useState("");
  useEffect(() => {
    if (!checkout) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setCheckout(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [checkout]);
  const buy = useMutation({
    mutationFn: (planId: (typeof PLANS)[number]["id"]) => api.buyTokens({ planId }),
    onSuccess: res => {
      setCheckout(null);
      setDone(`${res.tokensAdded.toLocaleString()} tokens added. Your balance is now ${res.tokenBalance.toLocaleString()} tokens.`);
      onChanged();
    },
    onError: () => setErr("Purchase didn't go through. Try again."),
  });

  return (
    <section className="pt-6">
      <h1 className="text-3xl font-extrabold">Plans &amp; tokens</h1>
      <p className="text-[var(--dim)] mt-1">You're the owner — everything in {assistantName} is free for you, with no token limits. The plans below are a demo for future public users.</p>
      <div className="mt-4 rounded-3xl border-2 border-amber-500/60 bg-amber-500/10 p-4 flex gap-3">
        <Crown size={22} className="text-amber-600 shrink-0 mt-0.5" />
        <p className="text-sm leading-relaxed">
          <span className="font-extrabold">Owner mode is on.</span> Chat, voice/video/screen calls, app commands, trading lessons and chart analysis
          never deduct tokens for you. Buying below only demos the public checkout — no real payment is taken.
        </p>
      </div>

      <div className="mt-5 rounded-[28px] p-5 text-white" style={{ background: "linear-gradient(135deg, var(--orb-c) 0%, var(--orb-b) 60%, var(--orb-d) 135%)" }}>
        <p className="text-sm font-bold text-white/85 inline-flex items-center gap-1.5"><Coins size={16} /> Demo token balance (public users)</p>
        <p className="text-5xl font-extrabold mt-1.5">{home.tokenBalance.toLocaleString()}</p>
        <p className="text-sm text-white/85 mt-1">tokens — not used for you, owner</p>
        <div className="mt-4 grid grid-cols-3 sm:grid-cols-5 gap-2 text-center">
          {[["Chat reply", "5"], ["Screen / video", "10"], ["Feed · Ideas · Plan", "10"], ["Web search", "5"], ["App command", "10"]].map(([label, cost]) => (
            <div key={label} className="bg-white/15 rounded-2xl px-2 py-2.5">
              <p className="font-extrabold">{cost} tokens</p>
              <p className="text-[11px] font-semibold text-white/80 leading-tight mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {done && <p role="status" className="mt-4 bg-[var(--surface)] border border-[var(--mint)] text-[var(--mint)] font-bold rounded-3xl px-4 py-3 text-sm inline-flex items-center gap-2 w-full"><Check size={17} /> {done}</p>}
      {err && <p role="alert" className="text-sm text-[var(--coral)] font-semibold mt-3">{err}</p>}

      <ul className="mt-5 space-y-3">
        {PLANS.map(plan => (
          <li key={plan.id} className={`bg-[var(--surface)] border rounded-3xl p-5 ${plan.popular ? "border-2 border-[var(--accent)]" : "border-[var(--border)]"}`}>
            <div className="flex items-start gap-3">
              <span className="p-2.5 rounded-2xl bg-[var(--surface2)] text-[var(--accent)]"><Crown size={20} /></span>
              <div className="flex-1 min-w-0">
                <p className="font-extrabold text-lg leading-tight">
                  {plan.name}
                  {plan.popular && <span className="ml-2 align-middle px-2.5 py-0.5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] text-[11px] font-extrabold">POPULAR</span>}
                </p>
                <p className="text-sm text-[var(--dim)]">{plan.blurb}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-extrabold text-lg leading-tight">Rs {plan.pricePkr.toLocaleString()}</p>
                <p className="text-xs text-[var(--dim)] font-semibold">one-time</p>
              </div>
            </div>
            <div className="flex items-center gap-3 mt-4">
              <p className="flex-1 font-bold inline-flex items-center gap-1.5"><Coins size={17} className="text-amber-500" /> {plan.tokens.toLocaleString()} tokens</p>
              <button type="button" onClick={() => { setErr(""); setDone(""); setCheckout(plan); }}
                aria-label={`Buy ${plan.name} plan, ${plan.tokens} tokens for Rs ${plan.pricePkr}`}
                className="px-6 py-3 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-extrabold active:scale-[.98]">
                Buy tokens
              </button>
            </div>
          </li>
        ))}
      </ul>

      <p className="text-xs text-[var(--dim)] mt-4 leading-relaxed">
        Demo checkout for future public users: buying adds tokens to the demo balance, but no real payment is taken and no card details are ever collected here. As owner, you never need to buy.
      </p>

      {home.purchases.length > 0 && (
        <section aria-label="Purchase history" className="mt-6">
          <h2 className="font-extrabold text-lg">Purchase history</h2>
          <ul className="mt-3 bg-[var(--surface)] border border-[var(--border)] rounded-3xl divide-y divide-[var(--border)]">
            {home.purchases.map(p => (
              <li key={p.id} className="flex items-center gap-3 px-4 py-3">
                <Coins size={18} className="text-amber-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm">{p.planName} · +{p.tokens.toLocaleString()} tokens</p>
                  <p className="text-xs text-[var(--dim)]">{new Date(p.createdAt).toLocaleString()}</p>
                </div>
                <p className="font-bold text-sm">Rs {p.pricePkr.toLocaleString()}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {checkout && (
        <div className="fixed inset-0 z-30 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-6" role="dialog" aria-modal="true" aria-label={`Checkout for ${checkout.name} plan`}>
          <div className="bg-[var(--surface)] w-full max-w-md rounded-t-[28px] sm:rounded-[28px] p-6 pb-safe">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold">Checkout</h2>
              <button type="button" aria-label="Close checkout" onClick={() => setCheckout(null)} className="p-2 rounded-full bg-[var(--surface2)]"><X size={18} /></button>
            </div>
            <div className="mt-4 rounded-3xl bg-[var(--bg)] border border-[var(--border)] p-4 space-y-1.5 text-[15px]">
              <p className="flex justify-between"><span className="text-[var(--dim)] font-semibold">Plan</span><span className="font-extrabold">{checkout.name}</span></p>
              <p className="flex justify-between"><span className="text-[var(--dim)] font-semibold">Tokens</span><span className="font-extrabold">{checkout.tokens.toLocaleString()}</span></p>
              <p className="flex justify-between"><span className="text-[var(--dim)] font-semibold">Balance after</span><span className="font-extrabold">{(home.tokenBalance + checkout.tokens).toLocaleString()}</span></p>
              <p className="flex justify-between pt-1.5 border-t border-[var(--border)]"><span className="font-bold">Total</span><span className="font-extrabold text-lg">Rs {checkout.pricePkr.toLocaleString()}</span></p>
            </div>
            <p className="font-bold text-sm mt-5 mb-2">Payment method</p>
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="Payment method">
              {["Card", "Easypaisa", "JazzCash"].map(m => (
                <button key={m} type="button" onClick={() => setMethod(m)} aria-pressed={method === m}
                  className={`py-3 rounded-2xl border font-bold text-sm ${method === m ? "border-[var(--accent)] bg-[var(--surface2)] text-[var(--accent)]" : "border-[var(--border)]"}`}>
                  {m}
                </button>
              ))}
            </div>
            <p className="text-xs text-[var(--dim)] mt-3 leading-relaxed">
              Demo checkout — tapping Pay adds the tokens to your balance in this app. No real payment is processed and no card or account details are collected.
            </p>
            <button type="button" disabled={buy.isPending} onClick={() => buy.mutate(checkout.id)}
              className="mt-5 w-full py-3.5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-extrabold disabled:opacity-50">
              {buy.isPending ? "Processing…" : `Pay Rs ${checkout.pricePkr.toLocaleString()} (demo)`}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function SettingsSheet({ home, assistantName, userName, wakeEnabled, close, onChanged, onWakeTurnedOn }: {
  home: Home; assistantName: string; userName: string; wakeEnabled: boolean; close: () => void; onChanged: () => void;
  onWakeTurnedOn?: () => void;
}) {
  const [aName, setAName] = useState(assistantName);
  const [uName, setUName] = useState(userName);
  const [err, setErr] = useState("");
  const [confirmWake, setConfirmWake] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [themeId, setThemeId] = useState(storedTheme);
  const [custom, setCustom] = useState<CustomTheme>(storedCustom);
  const pickTheme = (id: string) => { setThemeId(id); applyTheme(id, custom); };
  const pickCustom = (key: keyof CustomTheme, value: string) => {
    const next = { ...custom, [key]: value };
    setCustom(next); setThemeId("custom");
    try { localStorage.setItem("nova-custom-theme", JSON.stringify(next)); } catch { /* private mode */ }
    applyTheme("custom", next);
  };
  const save = useMutation({
    mutationFn: () => api.saveSettings({ assistantName: aName.trim(), userName: uName.trim() }),
    onSuccess: () => { onChanged(); close(); },
    onError: () => setErr("Couldn't save. Try again."),
  });
  const setWake = useMutation({
    mutationFn: (enabled: boolean) => api.setWakeWord({ enabled }),
    onSuccess: (_r, enabled) => { if (enabled) onWakeTurnedOn?.(); onChanged(); },
    onError: () => setErr("Couldn't change the wake-word setting."),
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);
  return (
    <div className="fixed inset-0 z-30 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-6" role="dialog" aria-modal="true" aria-label="Assistant settings">
      <form className="bg-[var(--surface)] text-[var(--text)] w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] p-6 pb-safe"
        onSubmit={e => { e.preventDefault(); if (save.isPending) return; if (!aName.trim() || !uName.trim()) { setErr("Both names are needed."); return; } save.mutate(); }}>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold">Make it yours</h2>
          <button type="button" aria-label="Close settings" onClick={close} className="p-2 rounded-full bg-[var(--surface2)]"><X size={18} /></button>
        </div>
        <p className="text-sm text-[var(--dim)] mt-1">Give your assistant any name you like.</p>
        <label className="block mt-5 text-sm font-bold" htmlFor="assistant-name">Assistant's name</label>
        <input id="assistant-name" value={aName} onChange={e => setAName(e.target.value)} {...FIELDS.saveSettings.assistantName}
          className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-[var(--accent)]" />
        <label className="block mt-4 text-sm font-bold" htmlFor="user-name">Your name</label>
        <input id="user-name" value={uName} onChange={e => setUName(e.target.value)} {...FIELDS.saveSettings.userName}
          className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-[var(--accent)]" />

        <div className="mt-6">
          <p className="text-sm font-bold inline-flex items-center gap-2"><Palette size={16} className="text-[var(--accent)]" /> Theme</p>
          <p className="text-[13px] text-[var(--dim)] mt-0.5">Pick a theme — it applies right away and stays saved on this device.</p>
          <div className="grid grid-cols-2 gap-2 mt-3" role="radiogroup" aria-label="Theme">
            {THEMES.map(t => (
              <button key={t.id} type="button" role="radio" aria-checked={themeId === t.id}
                aria-label={`${t.name} theme`} onClick={() => pickTheme(t.id)}
                className={`flex items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left active:scale-[.98] ${themeId === t.id ? "border-[var(--accent)] bg-[var(--surface2)]" : "border-[var(--border)] bg-[var(--bg)]"}`}>
                <span className="flex -space-x-1.5 shrink-0" aria-hidden>
                  {t.swatches.map(c => (
                    <span key={c} className="w-5 h-5 rounded-full border border-black/15" style={{ background: c }} />
                  ))}
                </span>
                <span className="flex-1 min-w-0 text-[13px] font-extrabold leading-tight">{t.name}</span>
                {themeId === t.id && <Check size={16} className="shrink-0 text-[var(--accent)]" aria-hidden />}
              </button>
            ))}
          </div>
          <div className={`mt-2 rounded-2xl border px-3.5 py-3 ${themeId === "custom" ? "border-[var(--accent)] bg-[var(--surface2)]" : "border-[var(--border)] bg-[var(--bg)]"}`}>
            <p className="text-[13px] font-extrabold inline-flex items-center gap-1.5">
              Custom theme {themeId === "custom" && <Check size={15} className="text-[var(--accent)]" aria-hidden />}
            </p>
            <p className="text-xs text-[var(--dim)] mt-0.5">Choose your own colors — background, cards, buttons and text.</p>
            <div className="grid grid-cols-2 gap-2 mt-3">
              {([
                ["bg", "Background"],
                ["surface", "Cards"],
                ["accent", "Buttons"],
                ["text", "Text"],
              ] as [keyof CustomTheme, string][]).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] px-2.5 py-2 cursor-pointer">
                  <input type="color" aria-label={`Custom ${label.toLowerCase()} color`} value={custom[key]}
                    onChange={e => pickCustom(key, e.target.value)}
                    className="w-9 h-9 shrink-0 cursor-pointer rounded-lg border border-[var(--border)] bg-transparent p-0.5" />
                  <span className="min-w-0">
                    <span className="block text-[13px] font-extrabold leading-tight">{label}</span>
                    <span className="block text-[11px] text-[var(--dim)] uppercase">{custom[key]}</span>
                  </span>
                </label>
              ))}
            </div>
            {themeId === "custom" && (
              <button type="button" onClick={() => pickTheme("mono")}
                className="mt-3 w-full py-2.5 rounded-full bg-[var(--surface)] border border-[var(--border)] font-bold text-sm active:scale-[.98]">
                Back to Grey · White · Black
              </button>
            )}
          </div>
        </div>
        <div className="mt-6 rounded-3xl border border-[var(--border)] bg-[var(--bg)] p-4">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-2xl bg-[var(--surface2)] text-[var(--accent)]"><Ear size={20} /></span>
            <div className="flex-1 min-w-0">
              <p className="font-extrabold text-sm">“Hey {assistantName}” wake word</p>
              <p className="text-[13px] text-[var(--dim)] leading-snug">Say “Hey {assistantName}” or “Listen {assistantName}” and I'll pop up and take your voice command.</p>
            </div>
            <button type="button" role="switch" aria-checked={wakeEnabled}
              aria-label={`Hey ${assistantName} wake word`}
              disabled={setWake.isPending}
              onClick={() => { if (wakeEnabled) setWake.mutate(false); else setConfirmWake(true); }}
              className={`relative w-14 h-8 rounded-full shrink-0 transition-colors ${wakeEnabled ? "bg-[var(--accent)]" : "bg-[var(--border)]"}`}>
              <span className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow transition-all ${wakeEnabled ? "left-7" : "left-1"}`} />
            </button>
          </div>
          <p className="text-xs text-[var(--dim)] mt-3 leading-relaxed">
            Honest limit: this listens only while the app is open on your screen — browsers can't listen in the background or when the phone is locked. Best in Chrome on Android; microphone permission is needed.
          </p>
          {confirmWake && !wakeEnabled && (
            <div className="mt-3 rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-3.5">
              <p className="text-sm font-bold">Allow microphone listening?</p>
              <p className="text-[13px] text-[var(--dim)] leading-relaxed mt-1">
                {assistantName} will use your microphone to listen for “Hey {assistantName}” while the app is open. Your browser will ask for permission next. Turn it off here any time.
              </p>
              <div className="flex gap-2 mt-3">
                <button type="button" disabled={setWake.isPending}
                  onClick={() => { setConfirmWake(false); setWake.mutate(true); }}
                  className="flex-1 py-2.5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-bold text-sm disabled:opacity-50">
                  Allow &amp; turn on
                </button>
                <button type="button" onClick={() => setConfirmWake(false)}
                  className="flex-1 py-2.5 rounded-full bg-[var(--surface2)] font-bold text-sm">Not now</button>
              </div>
            </div>
          )}
        </div>
        {err && <p role="alert" className="text-sm text-[var(--coral)] font-semibold mt-3">{err}</p>}
        <button type="submit" disabled={save.isPending} className="mt-6 w-full py-3.5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-bold disabled:opacity-50">
          {save.isPending ? "Saving…" : "Save"}
        </button>
        <button type="button" onClick={() => setShowPrivacy(true)}
          className="mt-3 w-full py-3.5 rounded-full bg-[var(--surface2)] font-extrabold inline-flex items-center justify-center gap-2">
          <ShieldCheck size={18} className="text-[var(--accent)]" /> Privacy &amp; data controls
        </button>
      </form>
      {showPrivacy && (
        <PrivacySheet home={home} assistantName={assistantName} onChanged={onChanged}
          close={() => setShowPrivacy(false)} closeAll={() => { setShowPrivacy(false); close(); }} />
      )}
    </div>
  );
}

/* ---------------- Privacy policy & data controls ---------------- */
function PrivacySheet({ home, assistantName, onChanged, close, closeAll }: {
  home: Home; assistantName: string; onChanged: () => void; close: () => void; closeAll: () => void;
}) {
  const qc = useQueryClient();
  const [micPerm, setMicPerm] = useState<PermState>("unknown");
  const [camPerm, setCamPerm] = useState<PermState>("unknown");
  const [confirmText, setConfirmText] = useState("");
  const [showDelete, setShowDelete] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState("");
  useEffect(() => {
    void queryPermission("microphone").then(setMicPerm);
    void queryPermission("camera").then(setCamPerm);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  const exportData = useMutation({
    mutationFn: () => api.exportMyData({}),
    onSuccess: res => {
      const url = URL.createObjectURL(new Blob([res.json], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url; a.download = res.filename;
      document.body.appendChild(a); a.click(); a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      setDone("Your data file has been downloaded.");
    },
    onError: () => setErr("Couldn't export your data. Try again."),
  });
  const deleteAll = useMutation({
    mutationFn: () => api.deleteAllData({ confirmText: confirmText.trim() }),
    onSuccess: () => {
      try {
        localStorage.removeItem("nova-watchlist");
        localStorage.removeItem("nova-mic-explained");
      } catch { /* private mode */ }
      qc.removeQueries({ queryKey: ["messages"] });
      qc.removeQueries({ queryKey: ["trading"] });
      qc.removeQueries({ queryKey: ["quotes"] });
      qc.removeQueries({ queryKey: ["quote-history"] });
      window.dispatchEvent(new Event("nova-data-deleted"));
      onChanged(); closeAll();
    },
    onError: e => setErr(e instanceof Error && e.message ? e.message : "Couldn't delete your data. Try again."),
  });
  const disconnect = useMutation({
    mutationFn: (appId: string) => api.setAppConnected({ appId, connected: false }),
    onSuccess: onChanged,
    onError: () => setErr("Couldn't disconnect that app."),
  });
  const permLabel = (p: PermState) => p === "granted" ? "Allowed" : p === "denied" ? "Blocked" : p === "prompt" ? "Not asked yet" : "Managed by your browser";
  const connectedInfos = APP_CATALOG_UI.filter(a => home.connectedApps.includes(a.id));

  return (
    <div className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center p-0 sm:p-6" role="dialog" aria-modal="true" aria-label="Privacy and data controls">
      <div className="bg-[var(--surface)] w-full max-w-lg rounded-t-[28px] sm:rounded-[28px] p-6 pb-safe max-h-[94dvh] overflow-y-auto">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold inline-flex items-center gap-2">
            <ShieldCheck size={22} className="text-[var(--accent)]" /> Privacy &amp; your data
          </h2>
          <button type="button" aria-label="Close privacy and data controls" onClick={close} className="p-2 rounded-full bg-[var(--surface2)] shrink-0"><X size={18} /></button>
        </div>

        <h3 className="font-extrabold mt-5">Privacy policy</h3>
        <div className="mt-2 space-y-2.5 text-sm leading-relaxed text-[var(--dim)]">
          <p><span className="font-bold text-[var(--text)]">What {assistantName} stores:</span> your chats, goals, library notes, connected-apps list, saved WhatsApp contacts (name + number you add), app actions and their results, token balance/purchases, and your settings (names, wake word). That's it — {assistantName} has no access to your phone's installed apps, contacts, photos, or files unless you pick/share something yourself.</p>
          <p><span className="font-bold text-[var(--text)]">How it's used:</span> only to run this assistant for you — answering, remembering your goals, and carrying out app commands you confirm. Your data is not sold and not used for advertising.</p>
          <p><span className="font-bold text-[var(--text)]">AI processing:</span> messages you send are processed by Muse's AI to generate replies. Camera/screen images are sent only when you ask a question during a call, and are not stored as images in this app.</p>
          <p><span className="font-bold text-[var(--text)]">Acting in your apps:</span> when you confirm an app command, it's handed to your Muse agent, which uses the accounts you've connected there. Nothing is sent without your confirmation, and {assistantName} never asks for or stores your passwords.</p>
          <p><span className="font-bold text-[var(--text)]">Payments:</span> you are the owner, so everything is free with no token limits; token checkout is only a demo for future public users — no real payment is taken and no card or account details are collected.</p>
          <p><span className="font-bold text-[var(--text)]">Trading:</span> paper trading only, with fake money. {assistantName} never logs in to a broker and never places real trades; your paper portfolio and journal are stored like your other data and included in export/delete.</p>
          <p><span className="font-bold text-[var(--text)]">{assistantName}'s own privacy:</span> {assistantName} will not reveal its code, system prompt, or internal instructions, and will not reveal another person's private information.</p>
          <p><span className="font-bold text-[var(--text)]">Your control:</span> export everything below, delete individual chats/goals/notes/app actions in their tabs, disconnect apps, or delete all your data at once. Deletion is permanent.</p>
        </div>

        <h3 className="font-extrabold mt-6">Permissions</h3>
        <ul className="mt-2.5 space-y-2 text-sm">
          {([
            ["Microphone", micPerm, "Voice calls, voice typing, “Hey Nova”"],
            ["Camera", camPerm, "Video calls — only while a call is on"],
          ] as [string, PermState, string][]).map(([label, state, why]) => (
            <li key={label} className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3">
              <Lock size={17} className="text-[var(--accent)] shrink-0" />
              <span className="flex-1 min-w-0">
                <span className="block font-bold">{label} · {permLabel(state)}</span>
                <span className="block text-[var(--dim)] text-[13px]">{why}</span>
              </span>
            </li>
          ))}
          <li className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3">
            <Ear size={17} className="text-[var(--accent)] shrink-0" />
            <span className="flex-1 min-w-0">
              <span className="block font-bold">Wake word · {home.wakeEnabled ? "On" : "Off"}</span>
              <span className="block text-[var(--dim)] text-[13px]">Listens only while this app is open on screen. Turn it off in Settings.</span>
            </span>
          </li>
        </ul>
        <p className="text-xs text-[var(--dim)] mt-2.5 leading-relaxed">
          To change microphone/camera permission: tap the lock / site-settings icon in your browser's address bar (or browser Settings → Site settings) and allow or block this site.
        </p>

        <h3 className="font-extrabold mt-6">Connected apps</h3>
        {connectedInfos.length === 0
          ? <p className="text-sm text-[var(--dim)] mt-2">No apps marked connected. Connect them in the Apps tab.</p>
          : (
            <ul className="mt-2.5 space-y-2">
              {connectedInfos.map(app => (
                <li key={app.id} className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5">
                  <span className="font-bold text-sm flex-1">{app.name}</span>
                  <button type="button" disabled={disconnect.isPending} onClick={() => disconnect.mutate(app.id)}
                    aria-label={`Disconnect ${app.name}`}
                    className="px-4 py-2 rounded-full bg-[var(--surface2)] text-sm font-bold text-[var(--coral)] disabled:opacity-50">
                    Disconnect
                  </button>
                </li>
              ))}
            </ul>
          )}

        <h3 className="font-extrabold mt-6">Your data</h3>
        <p className="text-sm text-[var(--dim)] mt-1.5">
          {home.chats.length} chats · {home.goals.length} goals · {home.saved.length} library items · {home.appTasks.length} app actions · {home.tokenBalance.toLocaleString()} tokens
        </p>
        <button type="button" disabled={exportData.isPending} onClick={() => { setErr(""); setDone(""); exportData.mutate(); }}
          className="mt-3.5 w-full py-3.5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-extrabold disabled:opacity-50 inline-flex items-center justify-center gap-2">
          <FileDown size={18} /> {exportData.isPending ? "Preparing…" : "Download my data"}
        </button>
        {done && <p role="status" className="text-sm text-[var(--mint)] font-bold mt-3">{done}</p>}

        {!showDelete ? (
          <button type="button" onClick={() => setShowDelete(true)}
            className="mt-3 w-full py-3.5 rounded-full bg-[var(--surface2)] font-extrabold text-[var(--coral)] inline-flex items-center justify-center gap-2">
            <Trash2 size={17} /> Delete all my data
          </button>
        ) : (
          <div className="mt-3 rounded-3xl border-2 border-[var(--coral)]/50 p-4">
            <p className="font-extrabold text-sm">Delete everything?</p>
            <p className="text-sm text-[var(--dim)] leading-relaxed mt-1">
              All chats, goals, library items, app actions, connected apps and purchases will be permanently deleted, and settings reset. This cannot be undone.
            </p>
            <label className="block text-sm font-bold mt-3.5" htmlFor="delete-confirm">Type DELETE to confirm</label>
            <input id="delete-confirm" value={confirmText} onChange={e => setConfirmText(e.target.value)}
              {...FIELDS.deleteAllData.confirmText} autoCapitalize="characters" autoCorrect="off"
              placeholder="DELETE"
              className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-[var(--coral)] font-bold tracking-widest" />
            <div className="flex gap-2 mt-3.5">
              <button type="button" disabled={deleteAll.isPending || confirmText.trim() !== "DELETE"}
                onClick={() => { setErr(""); deleteAll.mutate(); }}
                className="flex-1 py-3 rounded-full bg-[#E5484D] text-white font-extrabold disabled:opacity-40">
                {deleteAll.isPending ? "Deleting…" : "Delete everything"}
              </button>
              <button type="button" disabled={deleteAll.isPending}
                onClick={() => { setShowDelete(false); setConfirmText(""); }}
                className="flex-1 py-3 rounded-full bg-[var(--surface2)] font-bold disabled:opacity-50">
                Keep my data
              </button>
            </div>
          </div>
        )}
        {err && <p role="alert" className="text-sm text-[var(--coral)] font-semibold mt-3">{err}</p>}
      </div>
    </div>
  );
}

/* ---------------- Goals ---------------- */
// Local while dragging, saved once on release — saving on every drag step
// raced itself and made the slider fight the refetched value.
function GoalProgress({ goal, onCommit }: { goal: { id: number; title: string; progress: number }; onCommit: (progress: number) => void }) {
  const [value, setValue] = useState(goal.progress);
  const draggingRef = useRef(false);
  const focusedRef = useRef(false);
  const committedRef = useRef<number | null>(null);
  useEffect(() => { if (!draggingRef.current && !focusedRef.current) setValue(goal.progress); }, [goal.progress]);
  const commit = () => {
    draggingRef.current = false;
    // pointerUp and blur both fire for one drag; commit only once.
    if (value !== goal.progress && committedRef.current !== value) {
      committedRef.current = value;
      onCommit(value);
    }
  };
  return (
    <div className="flex items-center gap-3 mt-3">
      <label className="sr-only" htmlFor={`progress-${goal.id}`}>Progress for {goal.title}</label>
      <input id={`progress-${goal.id}`} type="range" min={0} max={100} step={5} value={value}
        onChange={e => { draggingRef.current = true; setValue(Number(e.target.value)); }}
        onFocus={() => { focusedRef.current = true; }}
        onPointerUp={commit} onBlur={() => { focusedRef.current = false; commit(); }}
        className="flex-1 accent-[var(--accent)]" />
      <span className="text-sm font-bold w-11 text-right">{value}%</span>
    </div>
  );
}
function GoalsTab({ home, assistantName, onChanged }: { home: Home; assistantName: string; onChanged: () => void }) {
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [err, setErr] = useState("");
  const [plan, setPlan] = useState<{ title: string; text: string } | null>(null);

  const add = useMutation({
    mutationFn: () => api.addGoal({ title: title.trim(), detail: detail.trim() }),
    onSuccess: () => { setTitle(""); setDetail(""); onChanged(); },
    onError: () => setErr("Couldn't add that goal."),
  });
  const update = useMutation({
    mutationFn: (v: { id: number; progress: number; done: boolean }) => api.updateGoal(v),
    onSuccess: onChanged, onError: () => setErr("Couldn't update progress."),
  });
  const del = useMutation({
    mutationFn: (id: number) => api.deleteGoal({ id }),
    onSuccess: onChanged, onError: () => setErr("Couldn't delete that goal."),
  });
  const makePlan = useMutation({
    mutationFn: (g: { title: string; detail: string }) => api.planGoal(g),
    onSuccess: (res, g) => { setPlan({ title: g.title, text: res.plan }); onChanged(); },
    onError: e => setErr(e instanceof Error && e.message ? e.message : `${assistantName} couldn't make a plan just now. Try again.`),
  });

  const active = home.goals.filter(g => !g.done);
  const done = home.goals.filter(g => g.done);

  return (
    <section className="pt-6">
      <h1 className="text-3xl font-extrabold">Goals</h1>
      <p className="text-[var(--dim)] mt-1">Tell {assistantName} what you're working toward. Track progress, get a plan.</p>

      <form className="mt-5 bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-4 space-y-3"
        onSubmit={e => { e.preventDefault(); if (add.isPending) return; if (!title.trim()) { setErr("Write your goal first."); return; } setErr(""); add.mutate(); }}>
        <label className="sr-only" htmlFor="goal-title">New goal</label>
        <input id="goal-title" value={title} onChange={e => setTitle(e.target.value)} {...FIELDS.addGoal.title}
          placeholder="e.g. Get a cybersecurity job"
          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-[var(--accent)] font-medium" />
        <label className="sr-only" htmlFor="goal-detail">Goal details (optional)</label>
        <input id="goal-detail" value={detail} onChange={e => setDetail(e.target.value)} {...FIELDS.addGoal.detail}
          placeholder="Any detail? (optional)"
          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-[var(--accent)]" />
        <button type="submit" disabled={add.isPending} className="w-full py-3 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-bold disabled:opacity-50">
          {add.isPending ? "Adding…" : "Add goal"}
        </button>
      </form>
      {err && <p role="alert" className="text-sm text-[var(--coral)] font-semibold mt-3">{err}</p>}

      {home.goals.length === 0 && (
        <div className="text-center py-12">
          <div className="flex justify-center"><Orb size={64} /></div>
          <p className="font-bold mt-4">No goals yet</p>
          <p className="text-sm text-[var(--dim)] mt-1">Add your first goal above and {assistantName} will help you plan it.</p>
        </div>
      )}

      <ul className="mt-5 space-y-3">
        {[...active, ...done].map(g => (
          <li key={g.id} className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-4">
            <div className="flex items-start gap-3">
              <button type="button" aria-label={g.done ? `Mark ${g.title} not done` : `Mark ${g.title} done`}
                onClick={() => update.mutate({ id: g.id, progress: g.done ? Math.min(g.progress, 90) : g.progress, done: !g.done })}
                className={`mt-0.5 w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 ${g.done ? "bg-[var(--mint)] border-[var(--mint)] text-white" : "border-[var(--border)] text-transparent"}`}>
                <Check size={16} />
              </button>
              <div className="flex-1 min-w-0">
                <p className={`font-bold ${g.done ? "line-through text-[var(--dim)]" : ""}`}>{g.title}</p>
                {g.detail && <p className="text-sm text-[var(--dim)]">{g.detail}</p>}
              </div>
              <button type="button" aria-label={`Delete goal ${g.title}`} onClick={() => del.mutate(g.id)} className="p-2 text-[var(--dim)]"><Trash2 size={17} /></button>
            </div>
            {!g.done && (
              <>
                <GoalProgress goal={g} onCommit={progress => update.mutate({ id: g.id, progress, done: false })} />
                <button type="button" disabled={makePlan.isPending}
                  onClick={() => makePlan.mutate({ title: g.title, detail: g.detail })}
                  className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--surface2)] text-[var(--accent)] text-sm font-bold disabled:opacity-50">
                  <Wand2 size={16} /> {makePlan.isPending ? "Planning…" : `Ask ${assistantName} for a plan`}
                </button>
              </>
            )}
          </li>
        ))}
      </ul>

      {plan && (
        <article className="mt-5 bg-[var(--surface)] border-2 border-[var(--accent)]/30 rounded-3xl p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-extrabold">Plan: {plan.title}</h2>
            <button type="button" aria-label="Close plan" onClick={() => setPlan(null)} className="p-2 rounded-full bg-[var(--surface2)]"><X size={16} /></button>
          </div>
          <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed">{plan.text}</p>
          <p className="mt-3 text-xs text-[var(--dim)] font-semibold">Saved to your Library.</p>
        </article>
      )}
    </section>
  );
}

/* ---------------- Feed & Ideas ---------------- */
function CardList({ cards, kind, onChanged }: { cards: Card[]; kind: string; onChanged: () => void }) {
  const [savedKeys, setSavedKeys] = useState<Set<string>>(new Set());
  // A fresh batch of cards starts unsaved, even if a title repeats.
  useEffect(() => { setSavedKeys(new Set()); }, [cards]);
  const [err, setErr] = useState("");
  const save = useMutation({
    mutationFn: (v: { card: Card; key: string }) => api.saveItem({ kind, title: v.card.title, body: v.card.body }),
    onSuccess: (_r, v) => { setSavedKeys(prev => new Set(prev).add(v.key)); onChanged(); },
    onError: () => setErr("Couldn't save that card."),
  });
  return (
    <>
      {err && <p role="alert" className="text-sm text-[var(--coral)] font-semibold mt-3">{err}</p>}
      <ul className="mt-5 space-y-3">
        {cards.map((c, i) => { const cardKey = `${i}-${c.title}`; return (
          <li key={cardKey} className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-5">
            <span className="inline-block px-3 py-1 rounded-full bg-[var(--surface2)] text-[var(--accent)] text-xs font-extrabold">{c.tag}</span>
            <h2 className="font-extrabold text-lg mt-2.5 leading-snug">{c.title}</h2>
            <p className="text-[15px] text-[var(--dim)] leading-relaxed mt-1.5">{c.body}</p>
            <button type="button" disabled={savedKeys.has(cardKey) || save.isPending}
              aria-label={savedKeys.has(cardKey) ? `Saved ${c.title}` : `Save ${c.title} to library`}
              onClick={() => save.mutate({ card: c, key: cardKey })}
              className="mt-3.5 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--surface2)] text-sm font-bold disabled:opacity-60">
              {savedKeys.has(cardKey) ? <><BookmarkCheck size={16} className="text-[var(--mint)]" /> Saved</> : <><Bookmark size={16} /> Save to Library</>}
            </button>
          </li>
        ); })}
      </ul>
    </>
  );
}

function FeedTab({ assistantName, onChanged }: { assistantName: string; onChanged: () => void }) {
  const [topic, setTopic] = useState("");
  const [cards, setCards] = useState<Card[]>([]);
  const [err, setErr] = useState("");
  const gen = useMutation({
    mutationFn: () => api.generateFeed({ topic: topic.trim() }),
    onSuccess: res => { setCards(res.cards); onChanged(); },
    onError: e => setErr(e instanceof Error && e.message ? e.message : `${assistantName} couldn't build your feed just now. Try again.`),
  });
  return (
    <section className="pt-6">
      <h1 className="text-3xl font-extrabold">Your feed</h1>
      <p className="text-[var(--dim)] mt-1">Fresh tips, ideas and things to learn — made for you by {assistantName}.</p>
      <form className="mt-5 flex gap-2" onSubmit={e => { e.preventDefault(); if (gen.isPending) return; setErr(""); gen.mutate(); }}>
        <label className="sr-only" htmlFor="feed-topic">Feed topic (optional)</label>
        <input id="feed-topic" value={topic} onChange={e => setTopic(e.target.value)} {...FIELDS.generateFeed.topic}
          placeholder="Topic? e.g. cybersecurity (optional)"
          className="flex-1 min-w-0 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-3 outline-none focus:border-[var(--accent)]" />
        <button type="submit" disabled={gen.isPending}
          className="px-5 py-3 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-bold inline-flex items-center gap-2 disabled:opacity-50 shrink-0">
          <RefreshCw size={17} className={gen.isPending ? "animate-spin" : ""} />
          {gen.isPending ? "Making…" : cards.length ? "Refresh" : "Make my feed"}
        </button>
      </form>
      {err && <p role="alert" className="text-sm text-[var(--coral)] font-semibold mt-3">{err}</p>}
      {cards.length === 0 && !gen.isPending && (
        <div className="text-center py-12">
          <div className="flex justify-center"><Orb size={64} /></div>
          <p className="font-bold mt-4">Nothing here yet</p>
          <p className="text-sm text-[var(--dim)] mt-1">Tap “Make my feed” and {assistantName} will put together cards for you.</p>
        </div>
      )}
      {gen.isPending && <p role="status" className="text-center text-[var(--dim)] font-semibold py-10">{assistantName} is preparing your feed…</p>}
      <CardList cards={cards} kind="feed" onChanged={onChanged} />
    </section>
  );
}

function IdeasTab({ assistantName, onChanged }: { assistantName: string; onChanged: () => void }) {
  const [topic, setTopic] = useState("");
  const [cards, setCards] = useState<Card[]>([]);
  const [err, setErr] = useState("");
  const gen = useMutation({
    mutationFn: () => api.generateIdeas({ topic: topic.trim() }),
    onSuccess: res => { setCards(res.cards); onChanged(); },
    onError: e => setErr(e instanceof Error && e.message ? e.message : `${assistantName} couldn't brainstorm just now. Try again.`),
  });
  const starters = ["Ways to earn online", "Content ideas for Vesproux", "A final-year project idea", "How to grow on LinkedIn"];
  return (
    <section className="pt-6">
      <h1 className="text-3xl font-extrabold">Ideas</h1>
      <p className="text-[var(--dim)] mt-1">Give {assistantName} a topic, get fresh ideas back.</p>
      <form className="mt-5 flex gap-2" onSubmit={e => {
        e.preventDefault();
        if (gen.isPending) return;
        if (!topic.trim()) { setErr("Write a topic first."); return; }
        setErr(""); gen.mutate();
      }}>
        <label className="sr-only" htmlFor="idea-topic">Idea topic</label>
        <input id="idea-topic" value={topic} onChange={e => setTopic(e.target.value)} {...FIELDS.generateIdeas.topic}
          placeholder="e.g. ways to earn online"
          className="flex-1 min-w-0 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-3 outline-none focus:border-[var(--accent)]" />
        <button type="submit" disabled={gen.isPending}
          className="px-5 py-3 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-bold inline-flex items-center gap-2 disabled:opacity-50 shrink-0">
          <Lightbulb size={17} /> {gen.isPending ? "Thinking…" : "Brainstorm"}
        </button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2">
        {starters.map(s => (
          <button key={s} type="button" onClick={() => { setTopic(s); setErr(""); }}
            className="px-3.5 py-2 rounded-full bg-[var(--surface)] border border-[var(--border)] text-sm font-semibold">{s}</button>
        ))}
      </div>
      {err && <p role="alert" className="text-sm text-[var(--coral)] font-semibold mt-3">{err}</p>}
      {cards.length === 0 && !gen.isPending && (
        <div className="text-center py-12">
          <div className="flex justify-center"><Orb size={64} /></div>
          <p className="font-bold mt-4">What shall we brainstorm?</p>
          <p className="text-sm text-[var(--dim)] mt-1">Type a topic above or tap a starter.</p>
        </div>
      )}
      {gen.isPending && <p role="status" className="text-center text-[var(--dim)] font-semibold py-10">{assistantName} is brainstorming…</p>}
      <CardList cards={cards} kind="idea" onChanged={onChanged} />
    </section>
  );
}

/* ---------------- Connected apps hub ---------------- */
type AppInfo = {
  id: string; name: string; desc: string; url: string; color: string;
  icon: typeof MessageCircle; category: string; quick?: string;
};
// Official open links: if the app is installed, the phone opens the app;
// otherwise the official website opens. A web app cannot scan the phone for
// installed apps — browsers block that — so this hub is the honest version.
const APP_CATALOG_UI: AppInfo[] = [
  { id: "whatsapp", name: "WhatsApp", desc: "Message your contacts", url: "https://wa.me/", color: "#1FA855", icon: MessageCircle, category: "Messaging", quick: "WhatsApp par Ali ko message karo: " },
  { id: "telegram", name: "Telegram", desc: "Chats and channels", url: "https://t.me/", color: "#229ED9", icon: SendIcon, category: "Messaging", quick: "Telegram par message bhejo: " },
  { id: "messages", name: "Messages", desc: "SMS on your phone", url: "sms:", color: "#3B82F6", icon: MessageSquare, category: "Messaging", quick: "SMS bhejo: " },
  { id: "phone", name: "Phone", desc: "Call someone", url: "tel:", color: "#0E9F7A", icon: Phone, category: "Messaging" },
  { id: "gmail", name: "Gmail", desc: "Your email inbox", url: "https://mail.google.com", color: "#EA4335", icon: Mail, category: "Work", quick: "Gmail me meri latest emails check karo" },
  { id: "calendar", name: "Calendar", desc: "Schedule and events", url: "https://calendar.google.com", color: "#4285F4", icon: CalendarDays, category: "Work", quick: "Calendar me aaj ka schedule batao" },
  { id: "drive", name: "Google Drive", desc: "Your files", url: "https://drive.google.com", color: "#F9AB00", icon: FolderOpen, category: "Work", quick: "Google Drive me meri recent files batao" },
  { id: "github", name: "GitHub", desc: "Repos and code", url: "https://github.com", color: "#24292F", icon: Github, category: "Work", quick: "GitHub par meri notifications check karo" },
  { id: "linkedin", name: "LinkedIn", desc: "Jobs and network", url: "https://www.linkedin.com", color: "#0A66C2", icon: Linkedin, category: "Social", quick: "LinkedIn par meri notifications check karo" },
  { id: "instagram", name: "Instagram", desc: "Photos and reels", url: "https://www.instagram.com", color: "#C13584", icon: Instagram, category: "Social", quick: "Instagram par meri notifications check karo" },
  { id: "facebook", name: "Facebook", desc: "Friends and pages", url: "https://www.facebook.com", color: "#1877F2", icon: Facebook, category: "Social", quick: "Facebook par meri notifications check karo" },
  { id: "x", name: "X (Twitter)", desc: "Posts and trends", url: "https://x.com", color: "#111111", icon: Twitter, category: "Social", quick: "X par trending topics batao" },
  { id: "youtube", name: "YouTube", desc: "Videos", url: "https://www.youtube.com", color: "#FF0000", icon: Youtube, category: "Media", quick: "YouTube par cybersecurity ki best videos dhundo" },
  { id: "spotify", name: "Spotify", desc: "Music and podcasts", url: "https://open.spotify.com", color: "#1DB954", icon: Music2, category: "Media", quick: "Spotify par focus music dhundo" },
  { id: "maps", name: "Google Maps", desc: "Places and directions", url: "https://maps.google.com", color: "#34A853", icon: MapPin, category: "Media", quick: "Google Maps par qareebi achi chai ki jagah dhundo" },
  { id: "browser", name: "Web browser", desc: "Search and open sites", url: "", color: "#3A3A40", icon: Globe, category: "Media", quick: "Web par search karo: " },
];
const APP_EXAMPLES = [
  "WhatsApp par Ali ko message karo: kal 5 baje milte hain",
  "GitHub par meri notifications check karo",
  "Gmail me latest emails batao",
  "Calendar me aaj kya hai?",
];
type AppPlan = ApiResponse<typeof api, "planAppCommand">;

function AppsTab({ home, assistantName, onChanged }: { home: Home; assistantName: string; onChanged: () => void }) {
  const [command, setCommand] = useState("");
  const [plan, setPlan] = useState<(AppPlan & { plannedCommand: string }) | null>(null);
  const [connectApp, setConnectApp] = useState<AppInfo | null>(null);
  const [showBrowser, setShowBrowser] = useState(false);
  const [filter, setFilter] = useState("");
  const [err, setErr] = useState("");
  const [notice, setNotice] = useState("");
  const [dictating, setDictating] = useState(false);
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const commandRef = useRef<HTMLTextAreaElement>(null);
  const dictateRef = useRef<RecognitionLike | null>(null);
  const connected = new Set(home.connectedApps);
  const running = home.appTasks.some(t => t.status === "running");

  // While Nova is working in an app, keep checking for the result.
  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(onChanged, 8000);
    return () => window.clearInterval(t);
  }, [running, onChanged]);

  const planCmd = useMutation({
    mutationFn: (cmd: string) => api.planAppCommand({ command: cmd }),
    onSuccess: (res, cmd) => { setPlan({ ...res, plannedCommand: cmd }); onChanged(); },
    onError: e => setErr(e instanceof Error && e.message ? e.message : "Couldn't understand that command. Try again."),
  });
  const runCmd = useMutation({
    mutationFn: (p: AppPlan & { plannedCommand: string }) => api.executeAppCommand({
      command: p.plannedCommand, appId: p.appId, appName: p.appName, summary: p.summary,
    }),
    onSuccess: res => {
      setPlan(null);
      if (res.status === "running") {
        setCommand("");
        setNotice(`${assistantName} is on it — working in the app now. The result will appear under Recent app actions below.`);
      } else {
        setErr(res.error || "Nova couldn't start this just now. Please try again.");
      }
      onChanged();
    },
    onError: e => setErr(e instanceof Error && e.message ? e.message : "Couldn't start that. Try again."),
  });
  const setConnected = useMutation({
    mutationFn: (v: { appId: string; connected: boolean }) => api.setAppConnected(v),
    onSuccess: onChanged,
    onError: () => setErr("Couldn't save that. Try again."),
  });
  const addContact = useMutation({
    mutationFn: () => api.addContact({ name: contactName.trim(), phone: contactPhone.trim() }),
    onSuccess: () => { setContactName(""); setContactPhone(""); setErr(""); onChanged(); },
    onError: e => setErr(e instanceof Error && e.message ? e.message : "Couldn't save that contact."),
  });
  const delContact = useMutation({
    mutationFn: (id: number) => api.deleteContact({ id }),
    onSuccess: onChanged,
    onError: () => setErr("Couldn't delete that contact."),
  });
  const delTask = useMutation({
    mutationFn: (id: number) => api.deleteAppTask({ id }),
    onSuccess: onChanged,
    onError: () => setErr("Couldn't remove that entry."),
  });

  const submitCommand = (e?: FormEvent) => {
    e?.preventDefault();
    const cmd = command.trim();
    if (cmd.length < 3) { setErr("Tell Nova what to do first — e.g. “WhatsApp par Ali ko message karo: kal milte hain”."); return; }
    setErr(""); setNotice("");
    planCmd.mutate(cmd);
  };
  const dictate = () => {
    if (dictating) { try { dictateRef.current?.stop(); } catch { /* noop */ } setDictating(false); return; }
    const Ctor = recognitionCtor();
    if (!Ctor) { setErr("Voice typing isn't supported in this browser. Try Chrome, or type the command."); return; }
    const rec = new Ctor();
    rec.lang = "en-IN"; rec.interimResults = true; rec.continuous = false;
    rec.onresult = ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => {
      let text = "";
      for (let i = 0; i < e.results.length; i++) text += e.results[i]?.[0]?.transcript ?? "";
      if (text) setCommand(text);
    }) as never;
    rec.onend = () => setDictating(false);
    rec.onerror = ((e: { error?: string }) => {
      setDictating(false);
      setErr(e.error === "not-allowed" || e.error === "service-not-allowed" ? MIC_DENIED_HELP : "Couldn't hear that. Please try again.");
    }) as never;
    dictateRef.current = rec;
    try { rec.start(); setDictating(true); } catch { setErr("Couldn't start the microphone. Try again."); }
  };
  const useQuick = (quick: string) => {
    setCommand(quick); setErr(""); setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.setTimeout(() => commandRef.current?.focus(), 350);
  };

  const visible = APP_CATALOG_UI.filter(a =>
    `${a.name} ${a.desc} ${a.category}`.toLowerCase().includes(filter.trim().toLowerCase()));
  const categories = [...new Set(visible.map(a => a.category))];

  return (
    <section className="pt-6">
      <h1 className="text-3xl font-extrabold">Connected apps</h1>
      <p className="text-[var(--dim)] mt-1">
        Tell {assistantName} what to do in your apps — “WhatsApp par Ali ko message karo” — and {assistantName} will do it in that app for you.
      </p>

      <form onSubmit={submitCommand} className="mt-5 bg-[var(--surface)] border-2 border-[var(--accent)]/40 rounded-[28px] p-4">
        <label className="font-extrabold text-sm inline-flex items-center gap-2" htmlFor="app-command">
          <Sparkles size={16} className="text-[var(--accent)]" /> Command {assistantName}
        </label>
        <div className="flex items-end gap-2 mt-2.5">
          <textarea ref={commandRef} id="app-command" value={command} onChange={e => setCommand(e.target.value)}
            {...FIELDS.planAppCommand.command} rows={2}
            placeholder="e.g. WhatsApp par Ali ko message karo: kal 5 baje milte hain"
            className="flex-1 min-w-0 resize-none rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-[var(--accent)] text-[15px]" />
          <button type="button" onClick={dictate} aria-label="Say the command" aria-pressed={dictating}
            className={`p-3.5 rounded-full shrink-0 ${dictating ? "bg-[var(--coral)] text-white animate-pulse" : "bg-[var(--surface2)] text-[var(--accent)]"}`}>
            <Mic size={20} />
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {APP_EXAMPLES.map(ex => (
            <button key={ex} type="button" onClick={() => { setCommand(ex); setErr(""); }}
              className="px-3 py-1.5 rounded-full bg-[var(--surface2)] text-[12.5px] font-semibold text-left">
              {ex}
            </button>
          ))}
        </div>
        <button type="submit" disabled={planCmd.isPending}
          className="mt-4 w-full py-3.5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-extrabold disabled:opacity-50 inline-flex items-center justify-center gap-2">
          {planCmd.isPending
            ? <><LoaderCircle size={18} className="animate-spin" /> {assistantName} is understanding…</>
            : <>Review &amp; do it · free for you</>}
        </button>
        <p className="text-xs text-[var(--dim)] mt-2.5 leading-relaxed">
          Nothing is sent straight away: {assistantName} first shows you exactly what will happen, and only does it after you tap “Yes, do it”.
        </p>
      </form>

      {notice && <p role="status" className="mt-4 bg-[var(--surface)] border border-[var(--mint)] text-[var(--mint)] font-bold rounded-3xl px-4 py-3 text-sm flex items-start gap-2"><CircleCheck size={17} className="shrink-0 mt-0.5" /> {notice}</p>}
      {err && <p role="alert" className="text-sm text-[var(--coral)] font-semibold mt-3">{err}</p>}


      <section aria-label="WhatsApp contacts" className="mt-6 bg-[var(--surface)] border border-[var(--border)] rounded-[28px] p-4">
        <h2 className="font-extrabold inline-flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl flex items-center justify-center text-white" style={{ background: "#1FA855" }}>
            <MessageCircle size={17} />
          </span>
          WhatsApp contacts
        </h2>
        <p className="text-sm text-[var(--dim)] mt-1.5 leading-relaxed">
          Save anyone — not just Ali. Tap a contact and {assistantName} opens their WhatsApp chat with your message already written; you just tap Send in WhatsApp.
          Honest limit: a web app can't auto-send WhatsApp messages by itself, so the final Send tap is yours. (Or use the command box above and {assistantName} will try through your connected WhatsApp.)
        </p>
        <form className="mt-3.5 space-y-2.5" onSubmit={e => {
          e.preventDefault();
          if (!contactName.trim()) { setErr("Write the contact's name first."); return; }
          if (!contactPhone.trim()) { setErr("Write their number with country code, e.g. +92 3XX XXXXXXX."); return; }
          setErr(""); addContact.mutate();
        }}>
          <div className="flex gap-2">
            <label className="sr-only" htmlFor="contact-name">Contact name</label>
            <input id="contact-name" value={contactName} onChange={e => setContactName(e.target.value)} {...FIELDS.addContact.name}
              placeholder="Name, e.g. Ali"
              className="flex-1 min-w-0 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-[var(--accent)]" />
            <label className="sr-only" htmlFor="contact-phone">Contact WhatsApp number with country code</label>
            <input id="contact-phone" value={contactPhone} onChange={e => setContactPhone(e.target.value)} {...FIELDS.addContact.phone}
              placeholder="+92 3XX XXXXXXX" inputMode="tel" autoComplete="tel"
              className="flex-1 min-w-0 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-[var(--accent)]" />
          </div>
          <button type="submit" disabled={addContact.isPending}
            className="w-full py-3 rounded-full bg-[#1FA855] text-white font-extrabold disabled:opacity-50">
            {addContact.isPending ? "Saving…" : "Save contact"}
          </button>
        </form>
        <label className="block text-sm font-bold mt-4" htmlFor="contact-message">Message to pre-fill</label>
        <input id="contact-message" value={contactMessage} onChange={e => setContactMessage(e.target.value)}
          placeholder="e.g. Assalamualaikum, kal 5 baje milte hain"
          className="mt-1.5 w-full rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-[var(--accent)]" />
        {home.contacts.length === 0 ? (
          <p className="text-sm text-[var(--dim)] mt-4 text-center py-2">No contacts saved yet. Add your first one above.</p>
        ) : (
          <ul className="mt-4 space-y-2.5">
            {home.contacts.map(c => (
              <li key={c.id} className="rounded-3xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-full bg-[var(--surface2)] text-[var(--accent)] font-extrabold flex items-center justify-center shrink-0" aria-hidden>
                    {c.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-extrabold truncate">{c.name}</span>
                    <span className="block text-[13px] text-[var(--dim)]">+{c.phone}</span>
                  </span>
                  <button type="button" aria-label={`Delete contact ${c.name}`} onClick={() => delContact.mutate(c.id)}
                    className="p-2 text-[var(--dim)] shrink-0"><Trash2 size={16} /></button>
                </div>
                <div className="flex gap-2 mt-3">
                  <a href={`https://wa.me/${c.phone}${contactMessage.trim() ? `?text=${encodeURIComponent(contactMessage.trim())}` : ""}`}
                    target="_blank" rel="noreferrer"
                    aria-label={`Open WhatsApp chat with ${c.name}${contactMessage.trim() ? " with message ready" : ""}`}
                    className="flex-1 py-2.5 rounded-full bg-[#1FA855] text-white text-sm font-extrabold inline-flex items-center justify-center gap-1.5">
                    <MessageCircle size={15} /> WhatsApp {c.name}
                  </a>
                  <button type="button"
                    onClick={() => useQuick(`WhatsApp par ${c.name} ko message karo: ${contactMessage.trim()}`)}
                    aria-label={`Ask ${assistantName} to message ${c.name} on WhatsApp`}
                    className="flex-1 py-2.5 rounded-full bg-[var(--surface2)] text-sm font-extrabold text-[var(--accent)]">
                    Ask {assistantName}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {home.appTasks.length > 0 && (
        <section aria-label="Recent app actions" className="mt-6">
          <div className="flex items-center gap-2">
            <h2 className="font-extrabold text-lg flex-1">Recent app actions</h2>
            <button type="button" onClick={onChanged} aria-label="Refresh app action results"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[13px] font-bold">
              <RefreshCw size={14} className={running ? "animate-spin" : ""} /> Refresh
            </button>
          </div>
          <ul className="mt-3 space-y-2.5">
            {home.appTasks.map(t => (
              <li key={t.id} className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-4">
                <div className="flex items-start gap-2.5">
                  <span className={`mt-0.5 shrink-0 ${t.status === "done" ? "text-[var(--mint)]" : t.status === "failed" ? "text-[var(--coral)]" : "text-[var(--accent)]"}`}>
                    {t.status === "done" ? <CircleCheck size={19} /> : t.status === "failed" ? <CircleAlert size={19} /> : <LoaderCircle size={19} className="animate-spin" />}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm leading-snug">{t.summary}</p>
                    <p className="text-xs text-[var(--dim)] mt-0.5">
                      {t.appName} · {t.status === "running" ? `${assistantName} is working on it…` : t.status === "done" ? "Done" : "Couldn't do it"}
                      {" · "}{new Date(t.createdAt).toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
                    </p>
                    {t.result && <p className="text-sm leading-relaxed mt-2 whitespace-pre-wrap">{t.result}</p>}
                  </div>
                  <button type="button" aria-label={`Remove this app action: ${t.summary}`} onClick={() => delTask.mutate(t.id)}
                    className="p-2 text-[var(--dim)] shrink-0"><Trash2 size={16} /></button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-6 rounded-3xl bg-[var(--surface2)] p-4 flex gap-3">
        <Smartphone size={22} className="text-[var(--accent)] shrink-0 mt-0.5" />
        <p className="text-sm leading-relaxed">
          <span className="font-extrabold">About your installed apps:</span> a web app can't scan your phone to see which apps are installed — browsers block that for your privacy.
          So here are the common apps: tap <span className="font-bold">Open</span> and your phone opens the installed app (or its website if it isn't installed).
          Mark the ones you use as <span className="font-bold">Connected</span> and {assistantName} will remember them.
        </p>
      </div>

      <div className="mt-5 flex items-center gap-2 bg-[var(--surface)] border border-[var(--border)] rounded-full px-4 py-1">
        <Search size={17} className="text-[var(--dim)] shrink-0" />
        <label className="sr-only" htmlFor="app-filter">Search apps</label>
        <input id="app-filter" value={filter} onChange={e => setFilter(e.target.value)} placeholder="Search apps…"
          className="flex-1 min-w-0 bg-transparent py-2.5 outline-none text-[15px]" />
        <span className="text-xs font-extrabold text-[var(--mint)] shrink-0">{connected.size} connected</span>
      </div>

      {visible.length === 0 && <p className="text-center text-[var(--dim)] font-semibold py-10">No app matches “{filter}”.</p>}
      {categories.map(cat => (
        <section key={cat} aria-label={`${cat} apps`} className="mt-6">
          <h2 className="font-extrabold text-lg">{cat}</h2>
          <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {visible.filter(a => a.category === cat).map(app => {
              const Icon = app.icon;
              const isConnected = connected.has(app.id);
              return (
                <li key={app.id} className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-4">
                  <div className="flex items-center gap-3">
                    <span className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shrink-0" style={{ background: app.color }}>
                      <Icon size={22} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-extrabold leading-tight flex items-center gap-1.5">
                        {app.name}
                        {isConnected && <BadgeCheck size={16} className="text-[var(--mint)] shrink-0" aria-label="Connected" />}
                      </p>
                      <p className="text-[13px] text-[var(--dim)] truncate">{isConnected ? "Connected" : app.desc}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3.5">
                    {app.id === "browser" ? (
                      <button type="button" onClick={() => setShowBrowser(true)} aria-label="Open the in-app web browser"
                        className="flex-1 py-2.5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] text-sm font-extrabold inline-flex items-center justify-center gap-1.5">
                        Open <ExternalLink size={14} />
                      </button>
                    ) : (
                      <a href={app.url} {...(app.url.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                        aria-label={`Open ${app.name}`}
                        className="flex-1 py-2.5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] text-sm font-extrabold inline-flex items-center justify-center gap-1.5">
                        Open <ExternalLink size={14} />
                      </a>
                    )}
                    <button type="button" onClick={() => setConnectApp(app)}
                      aria-label={isConnected ? `Manage ${app.name} connection` : `Connect ${app.name}`}
                      className={`flex-1 py-2.5 rounded-full text-sm font-extrabold inline-flex items-center justify-center gap-1.5 ${isConnected ? "bg-[var(--surface2)] text-[var(--mint)]" : "bg-[var(--surface2)] text-[var(--accent)]"}`}>
                      <Plug size={14} /> {isConnected ? "Connected" : "Connect"}
                    </button>
                  </div>
                  {app.quick && (
                    <button type="button" onClick={() => useQuick(app.quick ?? "")}
                      aria-label={`Ask ${assistantName} to use ${app.name}: ${app.quick}`}
                      className="mt-2 w-full py-2 rounded-full border border-dashed border-[var(--border)] text-[13px] font-semibold text-[var(--dim)] px-3 truncate">
                      Ask {assistantName}: “{app.quick.trim()}”
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <p className="text-xs text-[var(--dim)] mt-6 leading-relaxed">
        How acting in apps works: when you confirm a command, {assistantName} hands it to your Muse agent, which uses the accounts you've connected there
        (like WhatsApp, GitHub and Gmail) to actually do it, then reports back here. If an account isn't connected, or a name matches more than one person,
        nothing is sent — {assistantName} will tell you what to connect or clarify instead of guessing. {assistantName} never asks for your passwords.
      </p>

      {plan && (
        <div className="fixed inset-0 z-40 bg-black/55 flex items-end sm:items-center justify-center p-0 sm:p-6" role="dialog" aria-modal="true" aria-label="Confirm app action">
          <div className="bg-[var(--surface)] w-full max-w-md rounded-t-[28px] sm:rounded-[28px] p-6 pb-safe max-h-[92dvh] overflow-y-auto">
            <div className="flex justify-center"><Orb size={52} /></div>
            <h2 className="text-xl font-extrabold text-center mt-3">{plan.missing ? "One thing first" : `${assistantName} will do this`}</h2>
            <div className="mt-4 rounded-3xl bg-[var(--bg)] border border-[var(--border)] p-4 space-y-2 text-[15px]">
              <p><span className="text-[var(--dim)] font-semibold">App: </span><span className="font-extrabold">{plan.appName}</span></p>
              {plan.target && <p><span className="text-[var(--dim)] font-semibold">To / about: </span><span className="font-bold">{plan.target}</span></p>}
              <p className="leading-relaxed">{plan.summary}</p>
              {plan.message && (
                <p className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] px-3.5 py-2.5 whitespace-pre-wrap">“{plan.message}”</p>
              )}
            </div>
            {plan.missing ? (
              <>
                <p role="alert" className="mt-4 text-sm font-semibold text-[var(--coral)] leading-relaxed">{plan.missing}</p>
                <button type="button" onClick={() => { setPlan(null); window.setTimeout(() => commandRef.current?.focus(), 100); }}
                  className="mt-5 w-full py-3.5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-extrabold">
                  Edit my command
                </button>
              </>
            ) : (
              <button type="button" disabled={runCmd.isPending} onClick={() => runCmd.mutate(plan)}
                className="mt-5 w-full py-3.5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-extrabold disabled:opacity-50 inline-flex items-center justify-center gap-2">
                {runCmd.isPending ? <><LoaderCircle size={18} className="animate-spin" /> Starting…</> : <>Yes, do it</>}
              </button>
            )}
            <button type="button" disabled={runCmd.isPending} onClick={() => setPlan(null)}
              className="mt-2 w-full py-3.5 rounded-full bg-[var(--surface2)] font-bold disabled:opacity-50">
              Cancel — don't do anything
            </button>
          </div>
        </div>
      )}

      {connectApp && (
        <ConnectSheet app={connectApp} assistantName={assistantName}
          isConnected={connected.has(connectApp.id)}
          busy={setConnected.isPending}
          onToggle={next => setConnected.mutate({ appId: connectApp.id, connected: next })}
          onOpenBrowser={() => { setConnectApp(null); setShowBrowser(true); }}
          close={() => setConnectApp(null)} />
      )}
      {showBrowser && <BrowserPanel assistantName={assistantName} close={() => { setShowBrowser(false); onChanged(); }} />}
    </section>
  );
}

function ConnectSheet({ app, assistantName, isConnected, busy, onToggle, onOpenBrowser, close }: {
  app: AppInfo; assistantName: string; isConnected: boolean; busy: boolean;
  onToggle: (next: boolean) => void; onOpenBrowser: () => void; close: () => void;
}) {
  const Icon = app.icon;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);
  return (
    <div className="fixed inset-0 z-40 bg-black/55 flex items-end sm:items-center justify-center p-0 sm:p-6" role="dialog" aria-modal="true" aria-label={`Connect ${app.name}`}>
      <div className="bg-[var(--surface)] w-full max-w-md rounded-t-[28px] sm:rounded-[28px] p-6 pb-safe max-h-[92dvh] overflow-y-auto">
        <div className="flex items-center gap-3">
          <span className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0" style={{ background: app.color }}>
            <Icon size={24} />
          </span>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-extrabold leading-tight">{isConnected ? `${app.name} is connected` : `Connect ${app.name}`}</h2>
            <p className="text-sm text-[var(--dim)]">{app.desc}</p>
          </div>
          <button type="button" aria-label="Close" onClick={close} className="p-2 rounded-full bg-[var(--surface2)] shrink-0"><X size={18} /></button>
        </div>
        <ol className="mt-5 space-y-3 text-[15px] leading-relaxed list-none">
          {[
            `Open ${app.name} and make sure you're signed in there. If the app is installed, your phone opens it; otherwise its official website opens.`,
            `For ${assistantName} to act inside ${app.name} for you (like sending a message), the account also needs to be connected with Muse. If it isn't, ${assistantName} will say so when you give a command — nothing gets sent by guessing.`,
            `Tap “I've connected it” below and ${assistantName} will remember ${app.name} as connected.`,
          ].map((step, i) => (
            <li key={step} className="flex gap-3">
              <span className="w-6 h-6 rounded-full bg-[var(--surface2)] text-[var(--accent)] text-[13px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <p className="text-xs text-[var(--dim)] mt-4 leading-relaxed">
          {assistantName} never asks for or stores your {app.name} password. Sign-in always happens in {app.name} itself.
        </p>
        {app.id === "browser" ? (
          <button type="button" onClick={onOpenBrowser}
            className="mt-5 w-full py-3.5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-extrabold inline-flex items-center justify-center gap-2">
            Open browser <ExternalLink size={16} />
          </button>
        ) : (
          <a href={app.url} {...(app.url.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
            aria-label={`Open ${app.name} to sign in`}
            className="mt-5 w-full py-3.5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-extrabold inline-flex items-center justify-center gap-2">
            Open {app.name} <ExternalLink size={16} />
          </a>
        )}
        {isConnected ? (
          <button type="button" disabled={busy} onClick={() => onToggle(false)}
            className="mt-2 w-full py-3.5 rounded-full bg-[var(--surface2)] font-bold text-[var(--coral)] disabled:opacity-50">
            Disconnect {app.name}
          </button>
        ) : (
          <button type="button" disabled={busy} onClick={() => onToggle(true)}
            className="mt-2 w-full py-3.5 rounded-full bg-[var(--surface2)] font-extrabold text-[var(--mint)] disabled:opacity-50 inline-flex items-center justify-center gap-2">
            <Check size={17} /> I've connected it
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------------- Trading: learning + paper trading only ---------------- */
const DEFAULT_WATCHLIST = ["AAPL", "MSFT", "NVDA", "TSLA", "META", "SPY", "QQQ", "AMZN"];
const STRATEGIES = [
  {
    name: "Trend following", level: "Beginner",
    body: "Trade in the direction the price is already moving instead of guessing tops and bottoms. A simple practice version: only paper-buy when the price is above its recent average, and paper-sell when it falls below. Trends can reverse suddenly, so always decide your exit before entering.",
  },
  {
    name: "Swing trading", level: "Beginner",
    body: "Hold a position for days to weeks to catch one 'swing' up or down, instead of watching charts all day. Plan the entry, target, and stop-loss in advance, then let the plan work. Overnight news can gap the price past your stop, which is a real risk with real money.",
  },
  {
    name: "Dollar-cost averaging (DCA)", level: "Beginner",
    body: "Invest a fixed amount on a regular schedule (e.g. every month) instead of trying to time the perfect moment. You buy more when prices are low and less when high, smoothing your average cost. It reduces timing stress but does not remove market risk.",
  },
  {
    name: "Risk management: the 1% rule", level: "Essential",
    body: "Never risk more than about 1% of your account on a single trade. If your account is $10,000, one trade should lose at most ~$100 if your stop-loss hits. Use the position-size calculator below to work out how many shares that allows. Protecting capital matters more than any single win.",
  },
  {
    name: "Stop-loss & take-profit", level: "Essential",
    body: "A stop-loss is a pre-decided price where you exit if the trade goes wrong; take-profit is where you lock in gains. Deciding both before entering removes emotion from the exit. In fast markets the actual exit price can differ from your stop price.",
  },
  {
    name: "Diversification", level: "Essential",
    body: "Don't put everything into one stock or coin. Spreading across different companies/sectors means one bad result doesn't wipe you out. Diversification lowers single-company risk, but the whole market can still fall together.",
  },
];
const money = (n: number) => `$${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function TradingPanel({ assistantName, onChanged, close }: { assistantName: string; onChanged: () => void; close: () => void }) {
  const [watchlist, setWatchlist] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("nova-watchlist") ?? "[]") as unknown;
      const clean = Array.isArray(saved)
        ? [...new Set(saved.filter((v): v is string => typeof v === "string" && /^[A-Z0-9.\-^=]{1,15}$/.test(v)))].slice(0, 12)
        : [];
      return clean.length ? clean : DEFAULT_WATCHLIST;
    } catch { return DEFAULT_WATCHLIST; }
  });
  const [newSymbol, setNewSymbol] = useState("");
  const [selected, setSelected] = useState("AAPL");
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [qty, setQty] = useState("10");
  const [err, setErr] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [openStrategy, setOpenStrategy] = useState<string | null>(null);
  const [lessonTopic, setLessonTopic] = useState("");
  const [lesson, setLesson] = useState("");
  const [calc, setCalc] = useState({ account: "10000", riskPct: "1", entry: "100", stop: "95" });
  const [chartImage, setChartImage] = useState<{ dataUrl: string; base64: string } | null>(null);
  const [chartQuestion, setChartQuestion] = useState("");
  const [chartAnalysis, setChartAnalysis] = useState("");
  const [chartSaved, setChartSaved] = useState(false);
  const chartInputRef = useRef<HTMLInputElement>(null);
  const chartPhotoRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try { localStorage.setItem("nova-watchlist", JSON.stringify(watchlist)); } catch { /* private mode */ }
  }, [watchlist]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  const trading = useQuery({ queryKey: ["trading"], queryFn: () => api.getTrading({}) });
  const holdingSymbols = (trading.data?.holdings ?? []).map(h => h.symbol);
  const quoteSymbols = [...new Set([...watchlist, ...holdingSymbols])].slice(0, 24);
  const quotes = useQuery({
    queryKey: ["quotes", quoteSymbols.join(",")],
    queryFn: () => api.getQuotes({ symbols: quoteSymbols }),
    enabled: quoteSymbols.length > 0,
    staleTime: 60_000,
  });
  const history = useQuery({
    queryKey: ["quote-history", selected],
    queryFn: () => api.getQuoteHistory({ symbol: selected }),
    staleTime: 300_000,
  });
  const priceOf = (symbol: string) => quotes.data?.quotes.find(q => q.symbol === symbol)?.price ?? null;

  const trade = useMutation({
    mutationFn: (v: { symbol: string; side: "buy" | "sell"; qty: number }) => api.paperTrade(v),
    onSuccess: (res, v) => {
      setErr("");
      setNotice(`Paper ${v.side} done: ${v.qty} × ${v.symbol} at ${money(res.price)} (total ${money(res.total)} fake money). Cash left: ${money(res.cash)}.`);
      void trading.refetch();
      onChanged();
    },
    onError: e => setErr(e instanceof Error && e.message ? e.message : "Paper trade didn't go through."),
  });
  const reset = useMutation({
    mutationFn: () => api.resetPaperAccount({}),
    onSuccess: () => { setConfirmReset(false); setNotice("Paper account reset to $100,000 fake dollars."); void trading.refetch(); onChanged(); },
    onError: () => setErr("Couldn't reset the paper account."),
  });
  const analyze = useMutation({
    mutationFn: () => api.analyzeChart({
      imageDataBase64: chartImage?.base64 ?? "", mimeType: "image/jpeg" as const,
      question: chartQuestion.trim(),
    }),
    onSuccess: res => { setChartAnalysis(res.analysis); setChartSaved(false); onChanged(); },
    onError: e => setErr(e instanceof Error && e.message ? e.message : "Couldn't analyze that chart. Try a clearer screenshot."),
  });
  const saveAnalysis = useMutation({
    mutationFn: () => api.saveItem({ kind: "chart", title: `Chart analysis ${new Date().toLocaleDateString()}`, body: chartAnalysis }),
    onSuccess: () => { setChartSaved(true); onChanged(); },
    onError: () => setErr("Couldn't save the analysis to your Library."),
  });
  const onChartImage = async (file: File | undefined) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("bad-image"));
        img.src = url;
      });
      const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx2d = canvas.getContext("2d");
      if (!ctx2d) throw new Error("no-canvas");
      ctx2d.drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.88);
      setChartImage({ dataUrl, base64: dataUrl.split(",")[1] ?? "" });
      setChartAnalysis("");
      setErr("");
    } catch {
      setErr("That image couldn't be opened. Try another chart screenshot.");
    } finally {
      URL.revokeObjectURL(url);
    }
  };
  const teach = useMutation({
    mutationFn: (topic: string) => api.explainTrading({ topic }),
    onSuccess: res => { setLesson(res.lesson); onChanged(); },
    onError: e => setErr(e instanceof Error && e.message ? e.message : "Couldn't prepare that lesson."),
  });

  const cash = trading.data?.cash ?? 100000;
  const holdings = trading.data?.holdings ?? [];
  const holdingsValue = holdings.reduce((sum, h) => sum + h.qty * (priceOf(h.symbol) ?? h.avgCost), 0);
  const portfolioValue = cash + holdingsValue;
  const portfolioPL = portfolioValue - 100000;

  const points = history.data?.points ?? [];
  const closes = points.map(p => p.close);
  const minClose = closes.length ? Math.min(...closes) : 0;
  const maxClose = closes.length ? Math.max(...closes) : 0;
  const chartPath = points.length > 1
    ? points.map((p, i) => {
        const x = (i / (points.length - 1)) * 320;
        const y = maxClose === minClose ? 60 : 112 - ((p.close - minClose) / (maxClose - minClose)) * 104;
        return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(" ")
    : "";

  // Indicators computed from the real price history above (educational only).
  const sma = (n: number) => closes.length >= n
    ? closes.slice(-n).reduce((a, b) => a + b, 0) / n : null;
  const smaShort = sma(10);
  const smaLong = sma(30);
  const rsi = (() => {
    if (closes.length < 15) return null;
    let gains = 0; let losses = 0;
    for (let i = closes.length - 14; i < closes.length; i++) {
      const diff = (closes[i] ?? 0) - (closes[i - 1] ?? 0);
      if (diff >= 0) gains += diff; else losses -= diff;
    }
    if (losses === 0) return gains === 0 ? 50 : 100;
    return 100 - 100 / (1 + gains / losses);
  })();

  const calcAccount = Math.max(0, Number(calc.account) || 0);
  const calcRiskPct = Math.min(100, Math.max(0, Number(calc.riskPct) || 0));
  const calcRisk = calcAccount * (calcRiskPct / 100);
  const calcPerShare = Math.abs((Number(calc.entry) || 0) - (Number(calc.stop) || 0));
  const calcQty = calcPerShare > 0 ? Math.floor(calcRisk / calcPerShare) : 0;

  return (
    <div className="fixed inset-0 z-30 bg-[var(--bg)] text-[var(--text)] overflow-y-auto" role="dialog" aria-modal="true" aria-label="Trading learning and paper trading">
      <div className="max-w-2xl mx-auto px-4 pt-safe pb-safe">
        <div className="flex items-center gap-3 pt-4 pb-2 sticky top-0 bg-[var(--bg)]/95 backdrop-blur z-10">
          <span className="p-2.5 rounded-2xl bg-[var(--surface2)] text-[var(--mint)]"><TrendingUp size={22} /></span>
          <div className="flex-1 min-w-0">
            <h1 className="font-extrabold text-xl leading-tight">Trading</h1>
            <p className="text-xs text-[var(--dim)] font-semibold">Learn &amp; paper-trade with fake money</p>
          </div>
          <button type="button" aria-label="Close trading" onClick={close} className="p-2.5 rounded-full bg-[var(--surface)] border border-[var(--border)]"><X size={19} /></button>
        </div>

        <div className="mt-2 rounded-3xl border-2 border-amber-500/60 bg-amber-500/10 p-4 flex gap-3" role="note">
          <TriangleAlert size={22} className="text-amber-600 shrink-0 mt-0.5" />
          <p className="text-sm leading-relaxed">
            <span className="font-extrabold">Paper trading only — no real money.</span> {assistantName} does not log in to any broker,
            does not place real trades, and cannot trade for you automatically. Prices below are real market data for learning;
            your $100,000 here is fake. Real trading is risky and most beginners lose money — this is education, not financial advice.
          </p>
        </div>

        {notice && <p role="status" className="mt-4 bg-[var(--surface)] border border-[var(--mint)] text-[var(--mint)] font-bold rounded-3xl px-4 py-3 text-sm flex items-start gap-2"><CircleCheck size={17} className="shrink-0 mt-0.5" /> {notice}</p>}
        {err && <p role="alert" className="text-sm text-[var(--coral)] font-semibold mt-3">{err}</p>}

        {/* Paper portfolio */}
        <section aria-label="Paper portfolio" className="mt-5 rounded-[28px] p-5 text-white" style={{ background: "linear-gradient(135deg, var(--call-bg) 0%, var(--orb-c) 65%, var(--orb-b) 135%)" }}>
          <p className="text-sm font-bold text-white/85 inline-flex items-center gap-1.5"><Wallet size={16} /> Paper portfolio (fake money)</p>
          <p className="text-4xl font-extrabold mt-1.5">{money(portfolioValue)}</p>
          <p className="text-sm font-bold mt-1">
            {portfolioPL >= 0 ? "+" : "−"}{money(Math.abs(portfolioPL)).slice(0)} ({portfolioPL >= 0 ? "+" : ""}{(portfolioPL / 1000).toFixed(2)}% vs $100,000 start)
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2 text-center">
            <div className="bg-white/15 rounded-2xl px-2 py-2.5">
              <p className="font-extrabold">{money(cash)}</p>
              <p className="text-[11px] font-semibold text-white/80">Paper cash</p>
            </div>
            <div className="bg-white/15 rounded-2xl px-2 py-2.5">
              <p className="font-extrabold">{money(holdingsValue)}</p>
              <p className="text-[11px] font-semibold text-white/80">Holdings value</p>
            </div>
          </div>
          {holdings.length > 0 && (
            <ul className="mt-3 space-y-1.5">
              {holdings.map(h => {
                const price = priceOf(h.symbol);
                const pl = price != null ? (price - h.avgCost) * h.qty : null;
                return (
                  <li key={h.symbol}>
                    <button type="button" onClick={() => setSelected(h.symbol)} aria-label={`Select ${h.symbol}`}
                      className="w-full flex items-center gap-2 bg-white/10 rounded-2xl px-3.5 py-2.5 text-left text-sm">
                      <span className="font-extrabold">{h.symbol}</span>
                      <span className="text-white/80">{Number(h.qty.toFixed(4))} shares · avg {money(h.avgCost)}</span>
                      <span className="flex-1" />
                      <span className="font-bold">{price != null ? money(price * h.qty) : "—"}</span>
                      {pl != null && <span className={`font-bold ${pl >= 0 ? "text-emerald-200" : "text-red-200"}`}>{pl >= 0 ? "+" : "−"}{money(Math.abs(pl))}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {!confirmReset ? (
            <button type="button" onClick={() => setConfirmReset(true)}
              className="mt-4 px-4 py-2 rounded-full bg-white/15 text-sm font-bold inline-flex items-center gap-1.5">
              <RotateCw size={14} /> Reset paper account
            </button>
          ) : (
            <span className="mt-4 flex flex-wrap gap-2">
              <button type="button" disabled={reset.isPending} onClick={() => reset.mutate()}
                className="px-4 py-2 rounded-full bg-white text-[#111113] text-sm font-extrabold disabled:opacity-50">
                Yes, reset to $100,000 fake
              </button>
              <button type="button" onClick={() => setConfirmReset(false)} className="px-4 py-2 rounded-full bg-white/15 text-sm font-bold">Keep my portfolio</button>
            </span>
          )}
        </section>

        {/* Market watch */}
        <section aria-label="Market watch" className="mt-6">
          <div className="flex items-center gap-2">
            <h2 className="font-extrabold text-lg flex-1">Market watch</h2>
            <button type="button" onClick={() => { void quotes.refetch(); void history.refetch(); }} aria-label="Refresh market prices"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[13px] font-bold">
              <RefreshCw size={14} className={quotes.isFetching ? "animate-spin" : ""} /> Refresh
            </button>
          </div>
          <form className="mt-3 flex gap-2" onSubmit={e => {
            e.preventDefault();
            const sym = newSymbol.trim().toUpperCase();
            if (!/^[A-Z0-9.\-^=]{1,15}$/.test(sym)) { setErr("Type a symbol like AAPL, NVDA or SPY."); return; }
            setErr("");
            setWatchlist(prev => [...new Set([sym, ...prev])].slice(0, 12));
            setSelected(sym);
            setNewSymbol("");
          }}>
            <label className="sr-only" htmlFor="watch-symbol">Add a symbol to watch</label>
            <input id="watch-symbol" value={newSymbol} onChange={e => setNewSymbol(e.target.value.toUpperCase())} {...FIELDS.getQuoteHistory.symbol}
              placeholder="Add symbol, e.g. GOOGL" autoCapitalize="characters" autoCorrect="off"
              className="flex-1 min-w-0 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-3 outline-none focus:border-[var(--accent)] font-bold" />
            <button type="submit" className="px-5 py-3 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-bold shrink-0">Add</button>
          </form>

          {quotes.isPending && <p role="status" className="text-center text-[var(--dim)] font-semibold py-8">Loading market prices…</p>}
          {quotes.error && (
            <p className="text-center text-sm text-[var(--coral)] font-semibold py-6">
              Couldn't load prices just now.{" "}
              <button type="button" onClick={() => void quotes.refetch()} className="underline font-bold">Try again</button>
            </p>
          )}
          <ul className="mt-3 bg-[var(--surface)] border border-[var(--border)] rounded-3xl divide-y divide-[var(--border)]">
            {(quotes.data?.quotes ?? []).filter(q => watchlist.includes(q.symbol)).map(q => (
              <li key={q.symbol} className="flex items-center gap-2 pr-2">
                <button type="button" onClick={() => setSelected(q.symbol)} aria-pressed={selected === q.symbol}
                  aria-label={`Select ${q.symbol} ${q.name}`}
                  className={`flex-1 flex items-center gap-3 px-4 py-3 text-left min-w-0 ${selected === q.symbol ? "text-[var(--accent)]" : ""}`}>
                  <span className="min-w-0 flex-1">
                    <span className="block font-extrabold leading-tight">{q.symbol}</span>
                    <span className="block text-xs text-[var(--dim)] truncate">{q.name}{q.marketStatus ? ` · ${q.marketStatus}` : ""}</span>
                  </span>
                  <span className="text-right shrink-0">
                    <span className="block font-extrabold">{q.price != null ? money(q.price) : "—"}</span>
                    {q.changePercent != null && (
                      <span className={`inline-flex items-center gap-0.5 text-xs font-bold ${q.changePercent >= 0 ? "text-[var(--mint)]" : "text-[var(--coral)]"}`}>
                        {q.changePercent >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                        {q.changePercent >= 0 ? "+" : ""}{q.changePercent.toFixed(2)}%
                      </span>
                    )}
                  </span>
                </button>
                <button type="button" aria-label={`Remove ${q.symbol} from watchlist`}
                  onClick={() => {
                    setWatchlist(prev => {
                      const next = prev.filter(s => s !== q.symbol);
                      if (selected === q.symbol) setSelected(next[0] ?? "AAPL");
                      return next;
                    });
                  }}
                  className="p-2 text-[var(--dim)] shrink-0"><X size={16} /></button>
              </li>
            ))}
          </ul>
          {(quotes.data?.quotes ?? []).some(q => q.asOf) && (
            <p className="text-xs text-[var(--dim)] mt-2">
              Prices as of {(quotes.data?.quotes ?? []).find(q => q.asOf)?.asOf} · real market data via Muse finance search; may be delayed.
            </p>
          )}
        </section>

        {/* Chart + paper trade */}
        <section aria-label={`Trade ${selected} on paper`} className="mt-6 bg-[var(--surface)] border border-[var(--border)] rounded-[28px] p-5">
          <div className="flex items-baseline gap-2 flex-wrap">
            <h2 className="font-extrabold text-lg">{selected}</h2>
            <span className="text-sm text-[var(--dim)] font-semibold">{history.data?.name ?? ""}</span>
            <span className="flex-1" />
            <span className="font-extrabold text-lg">{priceOf(selected) != null ? money(priceOf(selected) ?? 0) : ""}</span>
          </div>
          {history.isPending && <p role="status" className="text-sm text-[var(--dim)] font-semibold py-6 text-center">Loading chart…</p>}
          {history.error && <p className="text-sm text-[var(--coral)] font-semibold py-4 text-center">Couldn't load the chart for {selected}.</p>}
          {points.length > 1 && (
            <figure className="mt-3">
              <svg viewBox="0 0 320 120" className="w-full h-32" role="img"
                aria-label={`${selected} daily closing price chart, from ${money(closes[0] ?? 0)} to ${money(closes[closes.length - 1] ?? 0)}`}>
                <path d={chartPath} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
              </svg>
              <figcaption className="flex justify-between text-xs text-[var(--dim)] font-semibold mt-1">
                <span>{points[0]?.date} · {money(closes[0] ?? 0)}</span>
                <span>Low {money(minClose)} · High {money(maxClose)}</span>
                <span>{points[points.length - 1]?.date} · {money(closes[closes.length - 1] ?? 0)}</span>
              </figcaption>
            </figure>
          )}
          {(smaShort != null || rsi != null) && (
            <div className="mt-3 grid grid-cols-3 gap-2 text-center" aria-label={`${selected} indicators`}>
              <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl px-2 py-2.5">
                <p className="font-extrabold text-sm">{smaShort != null ? money(smaShort) : "—"}</p>
                <p className="text-[11px] font-semibold text-[var(--dim)]">SMA 10 (avg price)</p>
              </div>
              <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl px-2 py-2.5">
                <p className="font-extrabold text-sm">{smaLong != null ? money(smaLong) : "—"}</p>
                <p className="text-[11px] font-semibold text-[var(--dim)]">SMA 30 (avg price)</p>
              </div>
              <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl px-2 py-2.5">
                <p className="font-extrabold text-sm">{rsi != null ? rsi.toFixed(0) : "—"}</p>
                <p className="text-[11px] font-semibold text-[var(--dim)]">RSI 14 (momentum)</p>
              </div>
              <p className="col-span-3 text-xs text-[var(--dim)] leading-relaxed text-left">
                {smaShort != null && smaLong != null
                  ? <>Short-term average is {smaShort >= smaLong ? "above" : "below"} the long-term average — learners read that as recent prices being {smaShort >= smaLong ? "stronger" : "weaker"} than the longer trend. </>
                  : null}
                {rsi != null
                  ? <>RSI near 70+ is often called "overbought", near 30 or below "oversold" — descriptions of recent momentum, not predictions.</>
                  : null}
              </p>
            </div>
          )}

          <div className="mt-5 grid grid-cols-2 gap-2" role="group" aria-label="Paper trade side">
            {(["buy", "sell"] as const).map(s => (
              <button key={s} type="button" onClick={() => setSide(s)} aria-pressed={side === s}
                className={`py-3 rounded-full font-extrabold capitalize ${side === s ? (s === "buy" ? "bg-[var(--mint)] text-white" : "bg-[#E5484D] text-white") : "bg-[var(--surface2)]"}`}>
                Paper {s}
              </button>
            ))}
          </div>
          <div className="flex gap-2 mt-3">
            <label className="sr-only" htmlFor="paper-qty">Number of shares (paper)</label>
            <input id="paper-qty" inputMode="decimal" value={qty} {...FIELDS.paperTrade.qty}
              onChange={e => setQty(e.target.value)} placeholder="Shares"
              className="flex-1 min-w-0 rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 py-3 outline-none focus:border-[var(--accent)] font-bold" />
            <button type="button" disabled={trade.isPending || !(Number(qty) > 0)}
              onClick={() => { setErr(""); setNotice(""); trade.mutate({ symbol: selected, side, qty: Number(qty) }); }}
              className="px-6 py-3 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-extrabold disabled:opacity-40 shrink-0">
              {trade.isPending ? "Placing…" : `Paper ${side} ${selected}`}
            </button>
          </div>
          <p className="text-xs text-[var(--dim)] mt-2.5 leading-relaxed">
            Executes at the latest market price using fake money only. No broker, no real order, no real money — ever, from this app.
          </p>
        </section>

        {/* Journal */}
        {(trading.data?.trades ?? []).length > 0 && (
          <section aria-label="Paper trade journal" className="mt-6">
            <h2 className="font-extrabold text-lg">Trade journal (paper)</h2>
            <ul className="mt-3 bg-[var(--surface)] border border-[var(--border)] rounded-3xl divide-y divide-[var(--border)]">
              {(trading.data?.trades ?? []).map(t => (
                <li key={t.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold shrink-0 ${t.side === "buy" ? "bg-emerald-500/15 text-[var(--mint)]" : "bg-red-500/15 text-[var(--coral)]"}`}>
                    {t.side.toUpperCase()}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-bold">{t.qty} × {t.symbol} @ {money(t.price)}</span>
                    <span className="block text-xs text-[var(--dim)]">{new Date(t.createdAt).toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</span>
                  </span>
                  <span className="font-bold shrink-0">{money(t.total)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Chart analysis */}
        <section aria-label="Chart analysis" className="mt-6 bg-[var(--surface)] border border-[var(--border)] rounded-[28px] p-5">
          <h2 className="font-extrabold text-lg inline-flex items-center gap-2"><Eye size={19} className="text-[var(--accent)]" /> Chart analysis</h2>
          <p className="text-sm text-[var(--dim)] mt-1 leading-relaxed">
            Upload a chart screenshot and {assistantName} will explain the trend, support &amp; resistance, patterns and risks — so you learn to read charts yourself.
          </p>
          <input ref={chartInputRef} type="file" accept="image/*" className="hidden" tabIndex={-1} aria-hidden="true"
            onChange={e => { void onChartImage(e.target.files?.[0]); e.target.value = ""; }} />
          <input ref={chartPhotoRef} type="file" accept="image/*" capture="environment" className="hidden" tabIndex={-1} aria-hidden="true"
            onChange={e => { void onChartImage(e.target.files?.[0]); e.target.value = ""; }} />
          {chartImage ? (
            <div className="mt-4">
              <img src={chartImage.dataUrl} alt="Your uploaded trading chart" className="w-full rounded-3xl border border-[var(--border)]" />
              <div className="flex gap-2 mt-3">
                <button type="button" onClick={() => chartInputRef.current?.click()}
                  className="flex-1 py-2.5 rounded-full bg-[var(--surface2)] text-sm font-bold">Change chart</button>
                <button type="button" onClick={() => { setChartImage(null); setChartAnalysis(""); }}
                  className="flex-1 py-2.5 rounded-full bg-[var(--surface2)] text-sm font-bold text-[var(--coral)]">Remove</button>
              </div>
            </div>
          ) : (
            <div className="flex gap-2 mt-4">
              <button type="button" onClick={() => chartInputRef.current?.click()}
                className="flex-1 py-3.5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-extrabold inline-flex items-center justify-center gap-2">
                <ImagePlus size={18} /> Upload chart
              </button>
              <button type="button" onClick={() => chartPhotoRef.current?.click()}
                className="flex-1 py-3.5 rounded-full bg-[var(--surface2)] font-bold inline-flex items-center justify-center gap-2">
                <Camera size={18} /> Take photo
              </button>
            </div>
          )}
          <label className="sr-only" htmlFor="chart-question">Question about this chart (optional)</label>
          <input id="chart-question" value={chartQuestion} onChange={e => setChartQuestion(e.target.value)}
            {...FIELDS.analyzeChart.question} placeholder="Ask about this chart (optional)"
            className="mt-3 w-full rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 py-3 outline-none focus:border-[var(--accent)]" />
          <button type="button" disabled={!chartImage || analyze.isPending}
            onClick={() => { setErr(""); analyze.mutate(); }}
            className="mt-3 w-full py-3.5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-extrabold disabled:opacity-40 inline-flex items-center justify-center gap-2">
            {analyze.isPending
              ? <><LoaderCircle size={18} className="animate-spin" /> {assistantName} is reading your chart…</>
              : <>Analyze chart · free for you</>}
          </button>
          {chartAnalysis && (
            <article className="mt-4 rounded-3xl bg-[var(--bg)] border border-[var(--border)] p-4">
              <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{chartAnalysis}</p>
              <button type="button" disabled={chartSaved || saveAnalysis.isPending} onClick={() => saveAnalysis.mutate()}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--surface2)] text-sm font-bold disabled:opacity-60">
                {chartSaved ? <><BookmarkCheck size={16} className="text-[var(--mint)]" /> Saved to Library</> : <><Bookmark size={16} /> Save to Library</>}
              </button>
            </article>
          )}
          <p className="text-xs text-[var(--dim)] mt-3 leading-relaxed">
            Educational only: {assistantName} explains what the chart shows — never a guaranteed buy/sell/stop signal, price prediction, or financial advice.
            Your screenshot is sent for analysis only when you tap Analyze, and is not stored as an image in this app.
          </p>
        </section>

        {/* Strategies + lessons */}
        <section aria-label="Trading strategies to learn" className="mt-6">
          <h2 className="font-extrabold text-lg inline-flex items-center gap-2"><BookOpen size={19} className="text-[var(--accent)]" /> Strategies to learn</h2>
          <ul className="mt-3 space-y-2.5">
            {STRATEGIES.map(s => (
              <li key={s.name} className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl">
                <button type="button" onClick={() => setOpenStrategy(openStrategy === s.name ? null : s.name)}
                  aria-expanded={openStrategy === s.name} className="w-full flex items-center gap-2 px-4 py-3.5 text-left">
                  <span className="font-extrabold flex-1">{s.name}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[var(--surface2)] text-[var(--accent)] text-[11px] font-extrabold">{s.level}</span>
                  <ChevronRight size={17} className={`text-[var(--dim)] transition-transform ${openStrategy === s.name ? "rotate-90" : ""}`} />
                </button>
                {openStrategy === s.name && <p className="px-4 pb-4 text-sm leading-relaxed text-[var(--dim)]">{s.body}</p>}
              </li>
            ))}
          </ul>

          <form className="mt-4 bg-[var(--surface)] border border-[var(--border)] rounded-[28px] p-4"
            onSubmit={e => {
              e.preventDefault();
              if (lessonTopic.trim().length < 2) { setErr("Write a topic first — e.g. “stop loss” or “candlestick basics”."); return; }
              setErr(""); teach.mutate(lessonTopic.trim());
            }}>
            <label className="font-extrabold text-sm inline-flex items-center gap-2" htmlFor="lesson-topic">
              <GraduationCap size={17} className="text-[var(--accent)]" /> Ask {assistantName} to teach you
            </label>
            <div className="flex gap-2 mt-2.5">
              <input id="lesson-topic" value={lessonTopic} onChange={e => setLessonTopic(e.target.value)}
                {...FIELDS.explainTrading.topic} placeholder="e.g. stop loss, RSI, support & resistance"
                className="flex-1 min-w-0 rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 py-3 outline-none focus:border-[var(--accent)]" />
              <button type="submit" disabled={teach.isPending}
                className="px-5 py-3 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-bold disabled:opacity-50 shrink-0">
                {teach.isPending ? "Teaching…" : "Teach me"}
              </button>
            </div>
            {lesson && <p className="mt-4 whitespace-pre-wrap text-[15px] leading-relaxed">{lesson}</p>}
          </form>
        </section>

        {/* Position size calculator */}
        <section aria-label="Position size calculator" className="mt-6 bg-[var(--surface)] border border-[var(--border)] rounded-[28px] p-5 mb-8">
          <h2 className="font-extrabold text-lg inline-flex items-center gap-2"><Calculator size={19} className="text-[var(--accent)]" /> Position-size calculator</h2>
          <p className="text-sm text-[var(--dim)] mt-1">How many shares can you buy while risking only a small % if your stop-loss hits?</p>
          <div className="grid grid-cols-2 gap-3 mt-4">
            {([
              ["account", "Account size ($)"],
              ["riskPct", "Risk per trade (%)"],
              ["entry", "Entry price ($)"],
              ["stop", "Stop-loss price ($)"],
            ] as [keyof typeof calc, string][]).map(([key, label]) => (
              <span key={key}>
                <label className="block text-[13px] font-bold mb-1" htmlFor={`calc-${key}`}>{label}</label>
                <input id={`calc-${key}`} type="number" inputMode="decimal" value={calc[key]}
                  onChange={e => setCalc(prev => ({ ...prev, [key]: e.target.value }))}
                  className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-[var(--accent)] font-bold" />
              </span>
            ))}
          </div>
          <div className="mt-4 rounded-2xl bg-[var(--surface2)] px-4 py-3.5 text-sm leading-relaxed" role="status">
            {calcQty > 0 ? (
              <>Risking <span className="font-extrabold">{money(calcRisk)}</span> ({calcRiskPct}% of {money(calcAccount)}),
              with {money(calcPerShare)} risk per share → buy at most <span className="font-extrabold">{calcQty} shares</span> ({money(calcQty * Math.max(0, Number(calc.entry) || 0))} position).</>
            ) : (
              <>Enter an entry and a different stop-loss price to see the safe position size.</>
            )}
          </div>
          <p className="text-xs text-[var(--dim)] mt-3 leading-relaxed">
            Learning tool only. Real markets can gap past stop-losses, and fees/taxes/slippage are not included. Never trade real money you cannot afford to lose.
          </p>
        </section>
      </div>
    </div>
  );
}

/* ---------------- Library ---------------- */
function LibraryTab({ home, onChanged }: { home: Home; onChanged: () => void }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [err, setErr] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);
  const add = useMutation({
    mutationFn: () => api.saveItem({ kind: "note", title: title.trim(), body: body.trim() }),
    onSuccess: () => { setTitle(""); setBody(""); onChanged(); },
    onError: () => setErr("Couldn't save that note."),
  });
  const del = useMutation({
    mutationFn: (id: number) => api.deleteSaved({ id }),
    onSuccess: onChanged, onError: () => setErr("Couldn't delete that item."),
  });
  return (
    <section className="pt-6">
      <h1 className="text-3xl font-extrabold">Library</h1>
      <p className="text-[var(--dim)] mt-1">Your saved plans, ideas, feed cards and notes.</p>

      <form className="mt-5 bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-4 space-y-3"
        onSubmit={e => { e.preventDefault(); if (add.isPending) return; if (!title.trim()) { setErr("Give your note a title."); return; } setErr(""); add.mutate(); }}>
        <label className="sr-only" htmlFor="note-title">Note title</label>
        <input id="note-title" value={title} onChange={e => setTitle(e.target.value)} {...FIELDS.saveItem.title}
          placeholder="New note title"
          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-[var(--accent)] font-medium" />
        <label className="sr-only" htmlFor="note-body">Note text</label>
        <textarea id="note-body" value={body} onChange={e => setBody(e.target.value)} {...FIELDS.saveItem.body} rows={3}
          placeholder="Write it down…"
          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-[var(--accent)] resize-none" />
        <button type="submit" disabled={add.isPending} className="w-full py-3 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-bold disabled:opacity-50">
          {add.isPending ? "Saving…" : "Save note"}
        </button>
      </form>
      {err && <p role="alert" className="text-sm text-[var(--coral)] font-semibold mt-3">{err}</p>}

      {home.saved.length === 0 && (
        <p className="text-center text-[var(--dim)] py-12 font-medium">Nothing saved yet.<br />Save a card from Feed or Ideas, or write a note above.</p>
      )}
      <ul className="mt-5 space-y-3">
        {home.saved.map(item => (
          <li key={item.id} className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-4">
            <div className="flex items-start gap-3">
              <button type="button" onClick={() => setOpenId(openId === item.id ? null : item.id)}
                aria-expanded={openId === item.id} className="flex-1 text-left min-w-0">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[var(--surface2)] text-[var(--accent)] text-[11px] font-extrabold uppercase tracking-wide">{item.kind}</span>
                <span className="block font-bold mt-1.5 leading-snug">{item.title}</span>
                <span className="block text-xs text-[var(--dim)] mt-0.5">{new Date(item.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</span>
              </button>
              <button type="button" aria-label={`Delete ${item.title}`} onClick={() => del.mutate(item.id)} className="p-2 text-[var(--dim)]"><Trash2 size={17} /></button>
            </div>
            {openId === item.id && item.body && (
              <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed text-[var(--dim)]">{item.body}</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
