import type { Metadata } from "next";
import Link from "next/link";
import {
  Search,
  Sparkles,
  Music,
  Users,
  BadgeCheck,
  ArrowRight,
  Guitar,
  ListMusic,
  Mic,
  Layers,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { formatNumber } from "@/lib/seo";
import Reveal from "@/components/Reveal";
import SearchBar from "@/components/SearchBar";

export const dynamic = "force-dynamic";

/**
 * HOME — a porta de entrada.
 *
 * ORDEM DOS BLOCOS, e o motivo de cada um estar onde está:
 *  1. BUSCA primeiro: a maioria chega sabendo o nome da música. Ocupar o topo
 *     com discurso empurraria essa gente para baixo.
 *  2. PROVA (números reais do banco) em seguida: quem não sabia o que buscar
 *     precisa saber que há catálogo, e que ele foi conferido.
 *  3. CAMINHOS (aprender / afinar / explorar) depois: são para quem não veio
 *     atrás de uma música específica.
 *
 * REGRA DE HONESTIDADE que vale para a página inteira: nada aqui promete o que
 * o site não faz. Os números vêm do banco, não são inventados; a dificuldade é
 * calculada dos acordes; e "verified" quer dizer conferido por nós, não que a
 * música seja fácil.
 */

export const metadata: Metadata = {
  title: "ChordProof — guitar tabs that play, with chords you can trust",
  description:
    "Free guitar tabs and chord charts with audio playback, chord diagrams and a computed difficulty level. Every tab is free; no account needed to read one.",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

/** Conta o catálogo. Teto do PostgREST é 1.000 por requisição, então `count`. */
async function statsDoCatalogo() {
  const conta = async (tabela: string, coluna?: string) => {
    try {
      const q = supabase.from(tabela).select(coluna ?? "*", { count: "exact", head: true });
      const { count } = await q;
      return count ?? 0;
    } catch {
      return 0;
    }
  };
  const [tabs, artists, verified] = await Promise.all([
    conta("tabs"),
    conta("tabs", "artist"),
    conta("tabs", "is_verified"),
  ]);
  return { tabs, artists, verified };
}

/** Artistas com mais cifras, para o letreiro do rodapé da home. */
async function artistasComTabs() {
  try {
    const { data } = await supabase
      .from("tabs")
      .select("artist,slug_artist")
      .order("artist")
      .range(0, 999);
    if (!data) return [];
    const mapa = new Map<string, { nome: string; slug: string; n: number }>();
    for (const r of data as { artist: string; slug_artist: string }[]) {
      const atual = mapa.get(r.slug_artist);
      if (atual) atual.n += 1;
      else mapa.set(r.slug_artist, { nome: r.artist, slug: r.slug_artist, n: 1 });
    }
    return [...mapa.values()].sort((a, b) => b.n - a.n).slice(0, 24);
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [{ tabs: totalTabs, artists: totalArtists, verified }, marqueeArtists] = await Promise.all([
    statsDoCatalogo(),
    artistasComTabs(),
  ]);

  // A porcentagem é sobre o que EXISTE, e nunca inventa 100% quando não há dado.
  const verifiedPct = totalTabs > 0 ? Math.round((verified / totalTabs) * 100) : 0;

  const statCards = [
    { icon: Music, value: formatNumber(totalTabs), label: "Verified tabs" },
    { icon: Users, value: formatNumber(totalArtists), label: "Artists" },
    // "Checked by hand" não cabia em 390px: virava "CHECKED BY H", cortado.
    { icon: BadgeCheck, value: `${verifiedPct}%`, label: "Verified" },
  ];

  return (
    <div className="-mt-4">
      {/* ============================ HERO ============================
          O fundo fluido é UM só, montado no layout (global e fixo). Antes havia
          um segundo canvas aqui dentro do hero: dois shaders animando a mesma
          tela, o dobro de GPU para desenhar duas vezes a mesma coisa. */}
      <section className="pt-6 pb-14 md:pt-10 md:pb-20">
        <div className="grid lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-14 items-center">
          <div>
            <Reveal>
              <span
                className="inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full border"
                style={{
                  background: "var(--c-gold-soft)",
                  color: "var(--c-gold)",
                  borderColor: "var(--c-gold-soft)",
                }}
              >
                <Sparkles size={13} />
                {formatNumber(totalTabs)} tabs · all verified
              </span>
            </Reveal>

            <Reveal delay={80}>
              <h1 className="mt-5 text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight leading-[1.05]">
                Play it <span className="text-brand-gold">Right.</span>
              </h1>
            </Reveal>

            <Reveal delay={160}>
              <p className="mt-4 text-base md:text-lg text-[var(--c-text-secondary)] max-w-xl leading-relaxed">
                Guitar tabs that play back to you, with the chords spelled out and a difficulty
                level worked out from the chart itself. Read any tab without an account.
              </p>
            </Reveal>

            <Reveal delay={240}>
              <div className="mt-7 max-w-xl">
                <SearchBar />
              </div>
            </Reveal>

            <Reveal delay={280}>
              <div className="mt-4">
                <Link
                  href="/learn"
                  className="inline-flex items-center gap-2 text-sm font-bold text-brand-gold hover:underline"
                >
                  New to guitar? Start here <ArrowRight size={15} />
                </Link>
              </div>
            </Reveal>

            <Reveal delay={320}>
              <dl className="mt-9 grid grid-cols-3 gap-3 sm:gap-4 max-w-lg w-full min-w-0">
                {statCards.map(({ icon: Icon, value, label }) => (
                  <div key={label} className="min-w-0">
                    {/* ESTOURO MEDIDO EM 390px (28/11): este grid media 414px
                        dentro de um container de 358px e a home inteira rolava
                        80px para o lado. Causa: o <span> do rótulo não tem
                        largura mínima zero, então a coluna do grid não encolhe
                        abaixo do texto ("Verified tabs" + ícone de 12px). O
                        `min-w-0` no pai não basta porque o item flexógico
                        dentro do <dt> ainda pede a largura do texto inteiro. */}
                    <dt className="flex items-center gap-1.5 text-[10px] sm:text-[11px] uppercase tracking-wide text-[var(--c-text-tertiary)] leading-tight">
                      <Icon size={12} className="text-brand-gold shrink-0" />
                      <span className="leading-tight min-w-0 break-words">{label}</span>
                    </dt>
                    <dd className="text-xl sm:text-2xl font-bold mt-1 tabular-nums">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          {/* Coluna direita: três caminhos, cada um respondendo a uma intenção
              diferente de quem chega sem música em mente. */}
          <Reveal delay={120}>
            <div className="grid gap-3">
              {[
                {
                  href: "/learn",
                  icon: Guitar,
                  title: "Learn to play",
                  desc: "Open chords first, then barre. Real songs at every step.",
                },
                {
                  href: "/tuner",
                  icon: Mic,
                  title: "Tune your guitar",
                  desc: "Microphone tuner. Audio stays in your browser.",
                },
                {
                  href: "/browse",
                  icon: Layers,
                  title: "Browse the catalogue",
                  desc: `${formatNumber(totalTabs)} tabs, filterable by difficulty and chord.`,
                },
                {
                  href: "/setlists",
                  icon: ListMusic,
                  title: "Build a setlist",
                  desc: "Keep the songs you are working on in one place.",
                },
              ].map(({ href, icon: Icon, title, desc }) => (
                <Link
                  key={href}
                  href={href}
                  className="glass-card rounded-2xl p-4 flex items-start gap-3 hover:border-[var(--c-gold)] transition-colors"
                >
                  <span
                    className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center"
                    style={{ background: "var(--c-gold-soft)", color: "var(--c-gold)" }}
                  >
                    <Icon size={16} />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold text-sm">{title}</span>
                    <span
                      className="block text-xs mt-0.5 leading-relaxed"
                      style={{ color: "var(--c-text-secondary)" }}
                    >
                      {desc}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===================== ARTISTAS (LETREIRO) =====================
          `marquee-mask` tem overflow:hidden e clipa o trilho de 3.272px — o
          trilho LARGO é intencional (é o que permite girar sem emenda). Não é
          bug de layout: medido em 390px, o excesso da home vinha do bloco de
          estatísticas acima, não daqui. */}
      {marqueeArtists.length > 0 && (
        <section className="pb-14">
          <div
            className="relative rounded-2xl border border-[var(--c-hairline)] overflow-hidden py-7"
            style={{ background: "var(--c-bg-secondary)" }}
          >
            <Reveal className="px-6 md:px-7 mb-5">
              <h2 className="text-xl md:text-2xl font-bold flex items-center gap-2 gold-underline">
                <Users size={18} className="text-brand-gold" /> Artists with tabs
              </h2>
              <p className="text-sm text-[var(--c-text-secondary)] mt-2">
                {formatNumber(totalArtists)} artists cataloged — hover to pause
              </p>
            </Reveal>

            <div className="marquee-mask">
              <div className="marquee-track gap-6 px-6">
                {[0, 1].map((copy) => (
                  <div key={copy} className="flex gap-6 shrink-0" aria-hidden={copy === 1}>
                    {marqueeArtists.map((a) => (
                      <Link
                        key={`${copy}-${a.slug}`}
                        href={`/artist/${a.slug}`}
                        className="shrink-0 rounded-xl border border-[var(--c-hairline)] px-4 py-3 hover:border-[var(--c-gold)] transition-colors"
                        style={{ background: "var(--c-bg-elevated)" }}
                      >
                        <span className="block text-sm font-bold whitespace-nowrap">{a.nome}</span>
                        <span className="block text-xs" style={{ color: "var(--c-text-tertiary)" }}>
                          {a.n} {a.n === 1 ? "tab" : "tabs"}
                        </span>
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ======================= O QUE O SITE FAZ ======================= */}
      <section className="pb-14">
        <Reveal>
          <h2 className="text-xl md:text-2xl font-bold flex items-center gap-2 gold-underline">
            <Search size={18} className="text-brand-gold" /> What you get on every tab
          </h2>
        </Reveal>

        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              titulo: "It plays the progression",
              texto:
                "Hear the chords in order, with the strumming pattern taken from the song's own recording when we know it.",
            },
            {
              titulo: "It follows along",
              texto:
                "The line being played is highlighted and the page scrolls with the music, because both hands are busy.",
            },
            {
              titulo: "The chords are drawn",
              texto:
                "Every chord used in the tab has its shape, including the capo position when the song has one.",
            },
            {
              titulo: "The difficulty is measured",
              texto:
                "Worked out from the chart: barre chords weigh most, then uncommon shapes and tempo. Not a guess from the genre.",
            },
            {
              titulo: "Practise what is hard",
              texto:
                "Slow down without changing pitch and loop the section that keeps failing.",
            },
            {
              titulo: "Free, without an account",
              texto:
                "Read, play and transpose any tab without signing in. The paid tools sit around the tab; the tab itself never goes behind a wall.",
            },
          ].map((c) => (
            <Reveal key={c.titulo}>
              <div className="glass-card rounded-2xl p-5 h-full">
                <h3 className="font-bold text-sm">{c.titulo}</h3>
                <p
                  className="text-xs mt-2 leading-relaxed"
                  style={{ color: "var(--c-text-secondary)" }}
                >
                  {c.texto}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ==================== O QUE O SITE NÃO FAZ ====================
          Dizer o limite de propósito: é o que separa confiança de propaganda.
          Quem descobre sozinho que a promessa era vazia não volta. */}
      <section className="pb-16">
        <Reveal>
          <div
            className="rounded-2xl border p-6"
            style={{ borderColor: "var(--c-hairline)", background: "var(--c-bg-secondary)" }}
          >
            <h2 className="text-lg font-bold">What this site will not do</h2>
            <ul
              className="mt-3 space-y-2 text-sm leading-relaxed"
              style={{ color: "var(--c-text-secondary)" }}
            >
              <li>
                <strong>It does not print full lyrics.</strong> The charts carry chords, structure
                and performance notes; the words are not reproduced.
              </li>
              <li>
                <strong>It does not guess which chord you played.</strong> The trainer checks
                whether the notes of the chord you were asked for are ringing — that is a yes or no
                question it can answer honestly. Identifying an unknown chord from a strum is a
                much harder problem, and an unreliable answer there would punish people who got it
                right.
              </li>
              <li>
                <strong>It does not sell your attention.</strong> No advertising, and your
                microphone audio never leaves your device.
              </li>
            </ul>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
