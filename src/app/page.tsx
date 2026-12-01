"use client";
import React, { useState, useRef, useEffect } from "react";
import { Play, Pause, SkipForward, Star, Sparkles, Upload, Trophy } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

const EXEMPLO = Array.of(
  { id: "demo-1", titulo: "Horizonte Sintetico (Demo)", genero: "Sertanejo IA", ferramenta_ia: "Suno v4", conteudo_adulto: false, media_estrelas: 4.8, total_votos: 12, audio_url: "/teste.wav" }
);

export default function Home() {
  const [musicas, setMusicas] = useState<any[]>(EXEMPLO);
  const [idx, setIdx] = useState(0);
  const [play, setPlay] = useState(false);
  const [sec, setSec] = useState(0);
  const [voto, setVoto] = useState(0);
  const [adulto, setAdulto] = useState(false);
  const [genero, setGenero] = useState("Todos");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const carregar = async () => {
    const { data } = await supabase
      .from("musicas")
      .select("*")
      .eq("status", "ativa")
      .order("media_estrelas", { ascending: false });
    if (data && data.length > 0) setMusicas(data);
  };

  useEffect(() => { carregar(); }, []);

  const lista = musicas.filter((m) => (genero === "Todos" || m.genero === genero) && (adulto || !m.conteudo_adulto));
  const atual = lista.at(idx) || lista.at(0);

  const toggle = () => {
    if (!audioRef.current) return;
    if (play) { audioRef.current.pause(); setPlay(false); }
    else { audioRef.current.play(); setPlay(true); }
  };

  const votar = async (estrelas: number) => {
    if (sec < 15 || !atual) return;
    setVoto(estrelas);
    if (!String(atual.id).startsWith("demo-")) {
      await supabase.rpc("registrar_voto", { p_musica_id: atual.id, p_estrelas: estrelas });
      carregar();
    }
  };

  const avancar = () => {
    if (voto === 0 || lista.length === 0) return;
    setVoto(0); setSec(0);
    setIdx((p) => (p + 1) % lista.length);
    setTimeout(() => { audioRef.current?.play(); setPlay(true); }, 100);
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-white flex flex-col items-center p-6">
      <div className="w-full max-w-md flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Sparkles className="text-violet-500" /> IAm Streaming
        </h1>
        <div className="flex items-center gap-2">
          <label className="text-xs flex items-center gap-1 bg-zinc-900 border border-zinc-800 px-2.5 py-1.5 rounded-full cursor-pointer">
            <input type="checkbox" checked={adulto} onChange={(e) => { setAdulto(e.target.checked); setIdx(0); }} /> +18
          </label>
          <Link href="/publicar" className="bg-violet-600 hover:bg-violet-500 text-xs font-bold px-3.5 py-1.5 rounded-full flex items-center gap-1">
            <Upload className="w-3.5 h-3.5" /> Publicar
          </Link>
        </div>
      </div>

      <div className="w-full max-w-md flex gap-2 overflow-x-auto pb-4">
        {Array.of("Todos", "Sertanejo IA", "Eletronica", "Pop IA", "Trap / Funk IA", "Rock IA", "Lo-Fi").map((g) => (
          <button key={g} onClick={() => { setGenero(g); setIdx(0); }} className={`px-3 py-1 rounded-full text-xs whitespace-nowrap ${genero === g ? "bg-violet-600 font-bold" : "bg-zinc-900 text-zinc-400"}`}>
            {g}
          </button>
        ))}
      </div>

      {atual ? (
        <div className="w-full max-w-md bg-zinc-900 p-6 rounded-3xl border border-zinc-800 mb-6">
          <span className="text-xs bg-violet-600/30 text-violet-300 px-3 py-1 rounded-full">{atual.ferramenta_ia} • {atual.genero}</span>
          <h2 className="text-2xl font-bold mt-3">{atual.titulo}</h2>
          <p className="text-zinc-400 text-sm mb-4">⭐ {atual.media_estrelas} ({atual.total_votos || 0} votos)</p>

          <audio ref={audioRef} src={atual.audio_url} onTimeUpdate={() => setSec(Math.floor(audioRef.current?.currentTime || 0))} onEnded={() => setPlay(false)} />

          <div className="flex justify-center gap-4 my-6">
            <button onClick={toggle} className="w-14 h-14 rounded-full bg-violet-600 hover:bg-violet-500 flex items-center justify-center">
              {play ? <Pause /> : <Play className="ml-0.5" />}
            </button>
            <button onClick={avancar} disabled={voto === 0} className="px-5 py-3 rounded-full bg-emerald-600 disabled:bg-zinc-800 disabled:text-zinc-500 flex items-center gap-2 font-bold">
              Proxima <SkipForward className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-zinc-950 p-4 rounded-2xl text-center">
            <p className="text-xs text-zinc-400 mb-2">{sec < 15 ? `Ouca 15s para votar (${15 - sec}s)` : "Avalie para liberar a proxima:"}</p>
            <div className="flex justify-center gap-2">
              {Array.of(1, 2, 3, 4, 5).map((n) => (
                <button key={n} disabled={sec < 15} onClick={() => votar(n)} className="disabled:opacity-30">
                  <Star className={n <= voto ? "text-amber-400 fill-amber-400" : "text-zinc-600"} />
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <p className="text-zinc-500 text-sm my-8">Nenhuma musica encontrada neste genero.</p>
      )}

      <div className="w-full max-w-md bg-zinc-900/60 border border-zinc-800 rounded-3xl p-5">
        <h3 className="text-sm font-bold flex items-center gap-2 mb-3 text-amber-400">
          <Trophy className="w-4 h-4" /> Ranking Mais Bem Avaliadas
        </h3>
        <div className="space-y-2">
          {lista.slice(0, 10).map((m, i) => (
            <div key={m.id} onClick={() => { setIdx(i); setVoto(0); setSec(0); }} className="flex items-center justify-between text-xs bg-zinc-950 p-3 rounded-xl cursor-pointer hover:border-violet-500/50 border border-transparent">
              <span className="truncate pr-2"><strong>#{i + 1}</strong> {m.titulo} <span className="text-zinc-500">({m.ferramenta_ia})</span></span>
              <span className="text-amber-400 font-bold shrink-0">⭐ {m.media_estrelas}</span>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
