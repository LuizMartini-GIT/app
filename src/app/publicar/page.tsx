"use client";
import React, { useState } from "react";
import { Upload, CheckCircle, ArrowLeft, Sparkles } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function PublicarMusica() {
  const [titulo, setTitulo] = useState("");
  const [genero, setGenero] = useState("Sertanejo IA");
  const [ferramenta, setFerramenta] = useState("Suno v4");
  const [prompt, setPrompt] = useState("");
  const [promptPublico, setPromptPublico] = useState(true);
  const [adulto, setAdulto] = useState(false);
  const [aceiteTermos, setAceiteTermos] = useState(false);
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [sucesso, setSucesso] = useState(false);

  const enviarMusica = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!arquivo || !aceiteTermos) return;
    if (arquivo.size > 10 * 1024 * 1024) {
      alert("O arquivo deve ter no maximo 10 MB.");
      return;
    }

    setEnviando(true);
    try {
      const nomeArquivo = `${Date.now()}-${arquivo.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
      const { error: uploadError } = await supabase.storage.from("audios").upload(nomeArquivo, arquivo);
      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from("audios").getPublicUrl(nomeArquivo);

      const { error: dbError } = await supabase.from("musicas").insert({
        titulo,
        genero,
        ferramenta_ia: ferramenta,
        prompt_texto: prompt,
        prompt_publico: promptPublico,
        conteudo_adulto: adulto,
        audio_url: urlData.publicUrl,
        status: "ativa"
      });

      if (dbError) throw dbError;
      setSucesso(true);
    } catch (err: any) {
      alert("Erro ao publicar: " + err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-white flex flex-col items-center p-6">
      <div className="w-full max-w-md">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white mb-6">
          <ArrowLeft className="w-4 h-4" /> Voltar para o Player
        </Link>

        <h1 className="text-2xl font-bold flex items-center gap-2 mb-6">
          <Sparkles className="text-violet-500" /> Publicar Musica de IA
        </h1>

        {sucesso ? (
          <div className="bg-emerald-950/50 border border-emerald-700 p-6 rounded-3xl text-center">
            <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
            <h2 className="text-xl font-bold mb-2">Musica Publicada!</h2>
            <p className="text-sm text-zinc-300 mb-4">Sua faixa ja esta disponivel na fila de avaliacao.</p>
            <Link href="/" className="inline-block bg-emerald-600 px-5 py-2.5 rounded-full font-bold text-sm">
              Ouvir no Player
            </Link>
          </div>
        ) : (
          <form onSubmit={enviarMusica} className="bg-zinc-900 p-6 rounded-3xl border border-zinc-800 space-y-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Titulo da Musica *</label>
              <input required value={titulo} onChange={(e) => setTitulo(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-sm" placeholder="Ex: Horizonte Sintetico" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Genero *</label>
                <select value={genero} onChange={(e) => setGenero(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-sm">
                  <option>Sertanejo IA</option>
                  <option>Eletronica</option>
                  <option>Pop IA</option>
                  <option>Trap / Funk IA</option>
                  <option>Rock IA</option>
                  <option>Lo-Fi</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Ferramenta IA *</label>
                <select value={ferramenta} onChange={(e) => setFerramenta(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-sm">
                  <option>Suno v4</option>
                  <option>Udio</option>
                  <option>Stable Audio</option>
                  <option>Riffusion</option>
                  <option>Outra IA</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Prompt Utilizado (Opcional)</label>
              <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={2} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-sm" placeholder="Cole o estilo/prompt usado..." />
              <label className="flex items-center gap-2 text-xs text-zinc-400 mt-1">
                <input type="checkbox" checked={promptPublico} onChange={(e) => setPromptPublico(e.target.checked)} /> Exibir prompt publicamente
              </label>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Arquivo de Audio (MP3 ou M4A, max 10MB) *</label>
              <input required type="file" accept="audio/mp3,audio/mpeg,audio/mp4,audio/x-m4a" onChange={(e) => setArquivo(e.target.files?.item(0) || null)} className="w-full text-xs text-zinc-400 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-violet-600 file:text-white" />
            </div>

            <label className="flex items-center gap-2 text-xs text-amber-300 bg-amber-950/30 p-3 rounded-xl border border-amber-800/40">
              <input type="checkbox" checked={adulto} onChange={(e) => setAdulto(e.target.checked)} />
              <span>Esta faixa contem conteudo adulto / letra explicita (+18)</span>
            </label>

            <label className="flex items-start gap-2 text-xs text-zinc-400">
              <input required type="checkbox" checked={aceiteTermos} onChange={(e) => setAceiteTermos(e.target.checked)} className="mt-0.5" />
              <span>Declaro que gerei esta faixa com licenca comercial valida e que ela nao clona vozes de artistas reais nem viola direitos autorais.</span>
            </label>

            <button disabled={enviando} type="submit" className="w-full bg-violet-600 hover:bg-violet-500 disabled:bg-zinc-800 py-3.5 rounded-full font-bold text-sm flex items-center justify-center gap-2">
              <Upload className="w-4 h-4" />
              <span>{enviando ? "Enviando musica..." : "Publicar Musica"}</span>
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
