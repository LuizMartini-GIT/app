"use client";
import React, { useState } from "react";
import { Upload, CheckCircle, ArrowLeft, Sparkles, Plus } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function PublicarMusica() {
  const [titulo, setTitulo] = useState("");
  const [artista, setArtista] = useState("");
  const [genero, setGenero] = useState("Sertanejo IA");
  const [ferramenta, setFerramenta] = useState("Suno v4");
  const [prompt, setPrompt] = useState("");
  const [promptPublico, setPromptPublico] = useState(true);
  const [adulto, setAdulto] = useState(false);
  const [aceiteTermos, setAceiteTermos] = useState(false);
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [capa, setCapa] = useState<File | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [sucesso, setSucesso] = useState(false);

  const limparParaNova = () => {
    setTitulo(""); setArtista(""); setPrompt(""); setArquivo(null); setCapa(null); setAdulto(false); setSucesso(false);
  };

  const enviarMusica = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!arquivo || !aceiteTermos) return;
    setEnviando(true);
    try {
      const ext = arquivo.name.split(".").pop() || "mp3";
      const nome = `${Date.now()}-${Math.floor(Math.random() * 9999)}.${ext}`;
      const { error: upErr } = await supabase.storage.from("audios").upload(nome, arquivo);
      if (upErr) throw upErr;
      const { data: urlData } = supabase.storage.from("audios").getPublicUrl(nome);

      let capaPublicUrl = null;
      if (capa) {
        const extCapa = capa.name.split(".").pop() || "jpg";
        const nomeCapa = `capa-${Date.now()}-${Math.floor(Math.random() * 9999)}.${extCapa}`;
        const { error: capaErr } = await supabase.storage.from("capas").upload(nomeCapa, capa);
        if (capaErr) throw capaErr;
        capaPublicUrl = supabase.storage.from("capas").getPublicUrl(nomeCapa).data.publicUrl;
      }

      const { error: dbErr } = await supabase.from("musicas").insert({
        titulo, nome_artista: artista || "Artista IA", genero, ferramenta_ia: ferramenta,
        prompt_texto: prompt, prompt_publico: promptPublico, conteudo_adulto: adulto,
        audio_url: urlData.publicUrl, capa_url: capaPublicUrl, status: "ativa"
      });
      if (dbErr) throw dbErr;
      setSucesso(true);
    } catch (err: any) {
      alert("Erro ao publicar: " + (err?.message || "Tente novamente"));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-white flex flex-col items-center p-6">
      <div className="w-full max-w-md">
        <button onClick={() => (window.location.href = "/")} className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white mb-6">
          <ArrowLeft className="w-4 h-4" /> Voltar para o Player
        </button>
        <h1 className="text-2xl font-bold flex items-center gap-2 mb-6">
          <Sparkles className="text-violet-500" /> Publicar Música de IA
        </h1>
        {sucesso ? (
          <div className="bg-emerald-950/50 border border-emerald-700 p-6 rounded-3xl text-center space-y-3">
            <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto" />
            <h2 className="text-xl font-bold">Música Publicada!</h2>
            <p className="text-sm text-zinc-300">Sua faixa já está disponível no catálogo.</p>
            <div className="flex flex-col gap-2 pt-2">
              <button onClick={() => (window.location.href = "/")} className="bg-emerald-600 px-5 py-3 rounded-full font-bold text-sm">Ouvir no Player</button>
              <button onClick={limparParaNova} className="bg-zinc-800 px-5 py-3 rounded-full font-bold text-sm flex items-center justify-center gap-2">
                <Plus className="w-4 h-4" /> Cadastrar Outra Música
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={enviarMusica} className="bg-zinc-900 p-6 rounded-3xl border border-zinc-800 space-y-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Título da Música (MAIÚSCULAS, sem emojis) *</label>
              <input required value={titulo} onChange={(e) => setTitulo(e.target.value.replace(/[^\p{L}\p{N}\s.,!?&()\-:/'"+]/gu, "").toUpperCase())} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-sm" placeholder="EX: HORIZONTE SINTÉTICO" />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Nome do Artista / Projeto *</label>
              <input required value={artista} onChange={(e) => setArtista(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-sm" placeholder="Ex: CyberVioleiro" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Gênero *</label>
                <select value={genero} onChange={(e) => setGenero(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-sm">
                  <option>Sertanejo IA</option>
                  <option>Eletrônica</option>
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
              <label className="block text-xs text-zinc-400 mb-1">Capa do Single (JPG ou PNG - Opcional)</label>
              <input type="file" accept="image/*" onChange={(e) => setCapa(e.target.files?.item(0) || null)} className="w-full text-xs text-zinc-400 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-zinc-800 file:text-white" />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Arquivo MP3 *</label>
              <input required type="file" accept="audio/*" onChange={(e) => setArquivo(e.target.files?.item(0) || null)} className="w-full text-xs text-zinc-400 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-violet-600 file:text-white" />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Prompt (Opcional)</label>
              <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={2} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-sm" />
              <label className="flex items-center gap-2 text-xs text-zinc-400 mt-1">
                <input type="checkbox" checked={promptPublico} onChange={(e) => setPromptPublico(e.target.checked)} /> Exibir prompt
              </label>
            </div>
            <label className="flex items-center gap-2 text-xs text-amber-300 bg-amber-950/30 p-3 rounded-xl border border-amber-800/40">
              <input type="checkbox" checked={adulto} onChange={(e) => setAdulto(e.target.checked)} />
              <span>Conteúdo adulto (+18)</span>
            </label>
            <label className="flex items-start gap-2 text-xs text-zinc-400">
              <input required type="checkbox" checked={aceiteTermos} onChange={(e) => setAceiteTermos(e.target.checked)} className="mt-0.5" />
              <span>Declaro que gerei esta faixa com licença comercial válida e sem clonagem de voz.</span>
            </label>
            <button disabled={enviando} type="submit" className="w-full bg-violet-600 hover:bg-violet-500 disabled:bg-zinc-800 py-3.5 rounded-full font-bold text-sm flex items-center justify-center gap-2">
              <Upload className="w-4 h-4" />
              <span>{enviando ? "Enviando..." : "Publicar Música"}</span>
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
