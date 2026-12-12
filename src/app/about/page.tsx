import { supabase } from "@/lib/supabase";
import type { Metadata } from "next";
import { BadgeCheck, Shield, Music, Globe, Heart, ListChecks, Wrench, Lock } from "lucide-react";
import Link from "next/link";

/**
 * /about — reescrita em 09/12 porque a versão anterior AFIRMAVA COISAS FALSAS.
 *
 * O QUE ESTAVA ERRADO (medido antes de mexer):
 *
 *   a página dizia                     o banco tem
 *   ─────────────────────────────────  ──────────────────────────────
 *   "294 Verified Tabs"                1.166
 *   "294 Songs Covered"                1.166
 *   "8 Genres"                         34
 *   "community grows by thousands      632 no melhor mês (11/2026);
 *    of tabs every month"              hoje o catálogo está em 1.166
 *   "Musicians from around the world   não existe submissão: a tabela
 *    submit tabs"                      `tabs` não tem autor, e `requests`
 *                                      tem 0 registros
 *   "reviewed by our team of           a revisão é feita pelo próprio
 *    professional musicians"           responsável, não por um time
 *
 * Por que isso importa mais do que parece: /about é uma das primeiras páginas
 * que o revisor do AdSense e o do Google OAuth abrem. Um número que contradiz
 * o resto do site, num site que se vende como "verified", é o pior argumento
 * possível — e a promessa de "community" é justamente a que não se sustenta.
 *
 * A REGRA QUE ESTA PÁGINA PASSA A SEGUIR: todo número é contado no banco ao
 * vivo, e toda afirmação descreve o que o site realmente faz. Se a operação
 * mudar, o texto tem de mudar junto — não há número escrito à mão aqui.
 */

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About ChordProof — how the tabs are checked",
  description:
    "How ChordProof builds its catalogue: every tab played against the recording, scored by real difficulty from the chart itself, and free to read without an account.",
  alternates: { canonical: "/about" },
};

const formatNumber = (n: number) => n.toLocaleString("en-US");

export default async function About() {
  /**
   * NÚMEROS AO VIVO. Se a leitura falhar, a página mostra menos — nunca um
   * número inventado. Um `??` com valor fixo é como esta página nasceu errada.
   *
   * TODA leitura é PAGINADA com `.range()`. Medido aqui: sem paginar, a
   * contagem de gêneros saía 32; com paginação, 34 — dois gêneros vivem nas
   * linhas 1.001+, e o PostgREST corta em 1.000 sem avisar.
   */
  let totalTabs: number | null = null;
  let totalArtists: number | null = null;
  let totalGenres: number | null = null;
  let totalChords: number | null = null;

  try {
    const { count } = await supabase
      .from("tabs")
      .select("id", { count: "exact", head: true });
    totalTabs = count ?? null;

    const artistas = new Set<string>();
    const generos = new Set<string>();
    for (let from = 0; from < 5000; from += 1000) {
      const { data } = await supabase
        .from("tabs")
        .select("slug_artist, genre")
        .order("id", { ascending: true })
        .range(from, from + 999);
      if (!data || data.length === 0) break;
      for (const r of data as { slug_artist: string | null; genre: string | null }[]) {
        if (r.slug_artist) artistas.add(r.slug_artist);
        const g = (r.genre || "").trim();
        if (g) generos.add(g);
      }
      if (data.length < 1000) break;
    }
    totalArtists = artistas.size;
    totalGenres = generos.size;

    // acordes: lê a coluna pronta em vez de varrer 1.166 conteúdos.
    const usados = new Set<string>();
    for (let from = 0; from < 5000; from += 1000) {
      const { data } = await supabase
        .from("tabs")
        .select("chords_used")
        .not("chords_used", "is", null)
        .order("id", { ascending: true })
        .range(from, from + 999);
      if (!data || data.length === 0) break;
      for (const r of data as { chords_used: string[] | null }[]) {
        for (const c of r.chords_used ?? []) usados.add(c);
      }
      if (data.length < 1000) break;
    }
    totalChords = usados.size;
  } catch {
    // silêncio: a página mostra o que conseguiu medir
  }

  const stats = [
    { value: totalTabs ? formatNumber(totalTabs) : "—", label: "Tabs", icon: Music },
    { value: totalArtists ? formatNumber(totalArtists) : "—", label: "Artists", icon: Globe },
    { value: totalGenres ? formatNumber(totalGenres) : "—", label: "Genres", icon: ListChecks },
    { value: totalChords ? formatNumber(totalChords) : "—", label: "Chords charted", icon: BadgeCheck },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-16">
      {/* Hero */}
      <div className="text-center space-y-6">
        <h1 className="text-5xl font-bold">About ChordProof</h1>
        <p className="text-xl text-brand-muted max-w-2xl mx-auto">
          Guitar tabs you can trust at sight — every one played against the
          recording before it went up, and free to read.
        </p>
      </div>

      {/* Mission */}
      <div className="bg-brand-card rounded-3xl p-10 border border-[var(--c-hairline)] text-center space-y-4">
        <Music size={40} className="text-brand-gold mx-auto" />
        <h2 className="text-3xl font-bold">Why it exists</h2>
        <p className="text-brand-muted max-w-2xl mx-auto leading-relaxed">
          Every musician knows the frustration: the tab looks fine, you learn it,
          and the chord is wrong. Most tabs online were copied from another tab,
          which was copied from another tab — and nobody went back to the record
          to check. ChordProof exists to break that chain: each chart is compared
          with the recording before it is published, and the difficulty is worked
          out from the chart itself instead of being typed by hand.
        </p>
      </div>

      {/* Stats — ao vivo */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {stats.map((s) => (
          <div
            key={s.label}
            className="bg-brand-card rounded-2xl p-6 border border-[var(--c-hairline)] text-center space-y-2"
          >
            <s.icon className="text-brand-gold mx-auto" size={28} />
            <p className="text-3xl font-bold tabular-nums">{s.value}</p>
            <p className="text-sm text-brand-muted">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Como funciona — descrevendo o que ACONTECE, não o que soaria bem */}
      <div className="space-y-8">
        <h2 className="text-3xl font-bold text-center">How a tab gets here</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              step: "01",
              title: "Compared with the record",
              desc: "The chords, the key, the capo position and the song structure are checked against the recording — not against another tab. A wrong chord is the one thing this site cannot afford.",
            },
            {
              step: "02",
              title: "Scored from the chart",
              desc: "Difficulty is calculated from what the tab actually asks of your hands: how many different chords, how many barres, the tempo, the capo and whether picking is written out. The label is not typed by hand.",
            },
            {
              step: "03",
              title: "Published, free",
              desc: "Every tab is readable without an account: chords, diagrams, playback and the songs it is usually played with. Paying adds tools around the tab; it never unlocks the tab.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-brand-card rounded-2xl p-6 border border-[var(--c-hairline)] space-y-4"
            >
              <span className="text-brand-gold text-5xl font-black opacity-30">{item.step}</span>
              <h3 className="text-xl font-bold">{item.title}</h3>
              <p className="text-brand-muted text-sm leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* O que existe e o que não existe — a parte que a versão anterior omitia */}
      <div className="bg-brand-card rounded-3xl p-10 border border-[var(--c-hairline)] space-y-8">
        <h2 className="text-3xl font-bold text-center">What this site does and does not do</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {[
            {
              icon: BadgeCheck,
              title: "What it does",
              lines: [
                "Checks each chart against the recording before publishing.",
                "Works out difficulty from the chart, not from a label.",
                "Tells you the exact capo position and key for every song.",
                "Lets you read the whole tab with no account and no paywall.",
                "Plays the chords and the progression back to you.",
              ],
              cor: "var(--c-gold)",
            },
            {
              icon: Lock,
              title: "What it does not do",
              lines: [
                "It is not a community platform: there is no submission queue, and the catalogue is curated by one person, not a crowd.",
                "There is no review team — the checking is done by the person who runs the site.",
                "There is no automatic tab generator: nothing here is scraped and republished.",
                "Paying never unlocks a tab. If a tab ever sits behind a login, that is a bug, not the business model.",
              ],
              cor: "var(--c-text-secondary)",
            },
          ].map((b) => (
            <div key={b.title} className="space-y-3">
              <div className="flex items-center gap-2">
                <b.icon size={20} style={{ color: b.cor }} />
                <h3 className="font-bold">{b.title}</h3>
              </div>
              <ul className="space-y-2">
                {b.lines.map((l) => (
                  <li key={l} className="flex gap-2 text-sm text-brand-muted leading-relaxed">
                    <span style={{ color: b.cor }}>·</span>
                    <span>{l}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Valores */}
      <div className="bg-brand-card rounded-3xl p-10 border border-[var(--c-hairline)] space-y-8">
        <h2 className="text-3xl font-bold text-center">What it stands for</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {[
            {
              icon: BadgeCheck,
              title: "Accuracy first",
              desc: "A tab that is wrong is worse than no tab. If a chart is contested, it gets fixed or it comes down — it does not stay up because it has views.",
            },
            {
              icon: Shield,
              title: "No paywalls on the tab",
              desc: "The whole catalogue is readable without an account. ChordProof+ sells tools around the tab — trainer, setlists, offline — never the tab itself.",
            },
            {
              icon: Wrench,
              title: "The tool and the page are the same",
              desc: "The difficulty shown here comes from the same calculation the player uses. There is no second, prettier number written for the marketing page.",
            },
            {
              icon: Heart,
              title: "Wrong is admitted",
              desc: "When a chart is wrong, it is changed and the reason is written down. A site that sells verification has to survive being checked.",
            },
          ].map((v) => (
            <div key={v.title} className="flex gap-4">
              <v.icon className="text-brand-gold shrink-0 mt-1" size={24} />
              <div>
                <h3 className="font-bold">{v.title}</h3>
                <p className="text-brand-muted text-sm leading-relaxed">{v.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="text-center space-y-6 pb-8">
        <h2 className="text-3xl font-bold">Start playing</h2>
        <p className="text-brand-muted">No account, no card — pick a song and read it.</p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Link
            href="/browse"
            className="bg-[var(--c-cta-bg)] text-[var(--c-cta-text)] px-8 py-4 rounded-full font-bold hover:scale-105 transition"
          >
            Browse Tabs
          </Link>
          <Link
            href="/learn"
            className="bg-[var(--c-overlay-soft)] border border-[var(--c-hairline)] px-8 py-4 rounded-full font-bold hover:bg-[var(--c-overlay)] transition"
          >
            Start at level 1
          </Link>
          <Link
            href="/contact"
            className="bg-[var(--c-overlay-soft)] border border-[var(--c-hairline)] px-8 py-4 rounded-full font-bold hover:bg-[var(--c-overlay)] transition"
          >
            Talk to us
          </Link>
        </div>
      </div>
    </div>
  );
}
