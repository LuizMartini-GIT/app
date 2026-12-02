"use client";
import React, { useState, useRef, useEffect } from "react";
import { Play, Pause, SkipForward, Star, Sparkles, Upload, Trophy, RefreshCw } from "lucide-react";
import { supabase } from "@/lib/supabase";

const fmt = (s: number) => (!s || isNaN(s) ? "0:00" : `${Math.floor(s / 60)}:${Math.floor(s % 60) < 10 ? "0" : ""}${Math.floor(s % 60)}`);

export default function Home() {
  const [musicas, setMusicas] = useState<any[]>([]);
  const [load, setLoad] = useState(true);
  const [idx, setIdx] = useState(0);
  const [play, setPlay] = useState(false);
  const [sec, setSec] = useState(0);
  const [dur, setDur] = useState(0);
  const [voto, setVoto] = useState(0);
  const [adulto, setAdulto] = useState(true);
  const [genero, setGenero] = useState("Todos");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const carregar = async () => {
    setLoad(true);
    const { data } = await supabase.from("musicas").select("*").order("criado_em", { ascending: false });
    if (data) setMusicas(data);
    setLoad(false);
  };

  useEffect(() => { carregar(); }, []);

  const lista = musicas.filter((m) => (genero === "Todos" || m.genero === genero) && (adulto || !m.conteudo_adulto));
  const atual = lista.at(idx) || lista.at(0);

  const toggle = () => {
    if (!audioRef.current) return;
    if (play) { audioRef.current.pause(); setPlay(false); }
    else { audioRef.current.play(); setPlay(true); }
  };

  const votar = async (n: number) => {
    if (sec < 15 || !atual) return;
    setVoto(n);
    const soma = Number(atual.soma_estrelas || 0) + n;
    const total = Number(atual.total_votos || 0) + 1;
    const media = Number((soma / total).toFixed(2));
    setMusicas((p) => p.map((m) => (m.id === atual.id ? { ...m, soma_estrelas: soma, total_votos: total, media_estrelas: media } : m)));
    await supabase.from("musicas").update({ soma_estrelas: soma, total_votos: total, media_estrelas: media }).eq("id", atual.id);
  };

  const avancar = () => {
    if (voto === 0 || lista.length === 0) return;
    setVoto(0); setSec(0); setDur(0);
    setIdx((p) => (p + 1) % lista.length);
    setTimeout(() => { audioRef.current?.play(); setPlay(true); }, 100);
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-white flex flex-col items-center p-6">
      <div className="w-full max-w-md flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold flex items-center gap-2"><Sparkles className="text-violet-500" /> IAm Streaming</h1>
        <div className="flex items-center gap-2">
          <button onClick={carregar} className="p-2 bg-zinc-900 border border-zinc-800 rounded-full"><RefreshCw className={`w-3.5 h-3.5 ${load ? "animate-spin" : ""}`} /></button>
          <label className="text-xs flex items-center gap-1 bg-zinc-900 border border-zinc-800 px-2.5 py-1.5 rounded-full">
            <input type="checkbox" checked={adulto} onChange={(e) => { setAdulto(e.target.checked); setIdx(0); }} /> +18
          </label>
          <button onClick={() => (window.location.href = "/publicar")} className="bg-violet-600 text-xs font-bold px-3.5 py-1.5 rounded-full flex items-center gap-1">
            <Upload className="w-3.5 h-3.5" /> Publicar
          </button>
        </div>
      </div>

      <div className="w-full max-w-md flex gap-2 overflow-x-auto pb-4">
        {Array.of("Todos", "Sertanejo IA", "Eletrônica", "Pop IA", "Trap / Funk IA", "Rock IA", "Lo-Fi").map((g) => (
          <button key={g} onClick={() => { setGenero(g); setIdx(0); }} className={`px-3 py-1 rounded-full text-xs whitespace-nowrap ${genero === g ? "bg-violet-600 font-bold" : "bg-zinc-900 text-zinc-400"}`}>{g}</button>
        ))}
      </div>

      {atual ? (
        <div className="w-full max-w-md bg-zinc-900 p-6 rounded-3xl border border-zinc-800 mb-6">
          <div className="flex items-start gap-4 mb-5">
            <div className="w-24 h-24 shrink-0 rounded-2xl overflow-hidden bg-zinc-800 border border-zinc-700 flex items-center justify-center">
              {atual.capa_url ? <img src={atual.capa_url} alt="" className="w-full h-full object-cover" /> : <span className="text-[10px] text-violet-300 font-bold">SINGLE IA</span>}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-2">
                <h2 className="text-lg font-bold truncate">{String(atual.titulo || "").toUpperCase()}</h2>
                <span className="text-[11px] text-zinc-500">{idx + 1}/{lista.length}</span>
              </div>
              <p className="text-sm text-zinc-300 truncate">{atual.nome_artista || "Artista IA"}</p>
              <p className="text-amber-400 text-xs font-semibold mt-1">⭐ {Number(atual.media_estrelas || 0).toFixed(1)} ({atual.total_votos || 0} votos)</p>
              <span className="inline-block mt-1.5 text-[11px] bg-violet-600/30 text-violet-300 px-2.5 py-0.5 rounded-full">{atual.ferramenta_ia} • {atual.genero}</span>
            </div>
          </div>

          <audio ref={audioRef} src={atual.audio_url} onTimeUpdate={() => { setSec(audioRef.current?.currentTime || 0); setDur(audioRef.current?.duration || 0); }} onEnded={() => setPlay(false)} />

          <div className="mb-5">
            <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
              <div className="h-full bg-violet-500" style={{ width: `${dur > 0 ? Math.min(100, (sec / dur) * 100) : 0}%` }} />
            </div>
            <div className="flex justify-between text-[11px] text-zinc-400 mt-1 font-mono">
              <span>{fmt(sec)}</span>
              <span>{fmt(dur)}</span>
            </div>
          </div>

          <div className="flex justify-center gap-4 mb-5">
            <button onClick={toggle} className="w-11 h-11 rounded-full bg-violet-600 flex items-center justify-center">{play ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}</button>
            <button onClick={avancar} disabled={voto === 0} className="px-4 py-2.5 rounded-full bg-emerald-600 disabled:bg-zinc-800 disabled:text-zinc-500 flex items-center gap-1.5 font-bold text-xs">Próxima <SkipForward className="w-4 h-4" /></button>
          </div>

          <div className="bg-zinc-950 p-4 rounded-2xl text-center">
            <p className="text-xs text-zinc-400 mb-2">{sec < 15 ? `Ouça 15s para votar (${Math.max(0, 15 - Math.floor(sec))}s)` : "Avalie para liberar a próxima:"}</p>
            <div className="flex justify-center gap-2">
              {Array.of(1, 2, 3, 4, 5).map((n) => (
                <button key={n} disabled={sec < 15} onClick={() => votar(n)} className="disabled:opacity-30"><Star className={n <= voto ? "text-amber-400 fill-amber-400" : "text-zinc-600"} /></button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <p className="text-zinc-500 text-sm my-8">{load ? "Carregando..." : "Nenhuma música encontrada."}</p>
      )}

      <div className="w-full max-w-md bg-zinc-900/60 border border-zinc-800 rounded-3xl p-5">
        <h3 className="text-sm font-bold flex items-center gap-2 mb-3 text-amber-400"><Trophy className="w-4 h-4" /> Catálogo ({lista.length})</h3>
        <div className="space-y-2">
          {lista.map((m, i) => (
            <div key={m.id} onClick={() => { setIdx(i); setVoto(0); setSec(0); setDur(0); setPlay(false); }} className={`flex justify-between text-xs p-2.5 rounded-xl cursor-pointer border ${i === idx ? "bg-violet-950/40 border-violet-500" : "bg-zinc-950 border-transparent"}`}>
              <span className="truncate pr-2"><strong>#{i + 1}</strong> {String(m.titulo || "").toUpperCase()}</span>
              <span className="text-amber-400 font-bold">⭐ {Number(m.media_estrelas || 0).toFixed(1)} ({m.total_votos || 0})</span>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
