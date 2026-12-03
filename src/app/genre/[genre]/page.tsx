// src/app/genre/[genre]/page.tsx
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { Music } from "lucide-react";
import ArtistAvatar from "@/components/ArtistAvatar";

export const dynamic = "force-dynamic";

/**
 * BUG QUE ISTO CORRIGE (medido em 03/12): gênero com ESPAÇO listava ZERO tabs.
 *
 * O link da home é `/genre/${encodeURIComponent("Alternative Rock")}`, ou seja
 * `/genre/Alternative%20Rock`. O Next entrega o segmento AINDA CODIFICADO em
 * `params.genre`, e a página fazia `.eq("genre", params.genre)` com o valor
 * cru: comparava "Alternative%20Rock" com o banco, onde está "Alternative Rock"
 * — nenhuma linha batia, e a página respondia 200 com lista vazia.
 *
 * O canal do sitemap piorava: `encodeURIComponent` codifica o espaço de novo,
 * então o sitemap anunciava `Alternative%2520Rock` (200 com 0 tabs).
 *
 * CONSEQUÊNCIA MEDIDA NO BANCO: 117 tabs em 16 gêneros ficavam INALCANÇÁVEIS
 * por página de gênero — incluindo Alternative Rock (12), Indie Rock (24),
 * Garage Rock (18), Southern Rock (17), Grunge (14), R&B (13), Metal (10).
 *
 * A CORREÇÃO TEM DUAS PARTES:
 *  1. `decodificar()` e `codificar()` com segurança, usadas em TODA comparação
 *     e em TODO link/canonical. Também aceita "+" (o formato de query) e
 *     sobrevive a `%` solto, que faz `decodeURIComponent` lançar.
 *  2. Tolerância a barra: o banco tem gêneros como "Rock/Blues Rock" e
 *     "Rock/Pop". Se a busca exata volta vazia, aceita os gêneros que CONTÉM o
 *     nome pedido como um dos termos separados por "/". Assim a página não
 *     nasce vazia e a contagem é a real.
 */

/** Decodifica sem quebrar com "%" solto ou "+" (formato de query). */
function decodificar(s: string): string {
  let v = s;
  try {
    v = decodeURIComponent(s);
  } catch {
    v = s; // "%" solto: fica como veio
  }
  return v.replace(/\+/g, " ");
}

/** Codifica preservando barra: o banco tem "Rock/Pop", que é um gênero só. */
function codificar(g: string): string {
  return encodeURIComponent(g).replace(/%2F/gi, "/");
}

/**
 * TÍTULO E CANONICAL PRÓPRIOS.
 *
 * Esta página não tinha metadata nenhuma, então herdava a do layout raiz — que
 * apontava o canonical para a HOME. O Google era instruído a não indexar
 * /genre/<gênero>, embora seja exatamente a busca de cauda longa
 * ("rock guitar tabs").
 *
 * O texto da página também estava em PORTUGUÊS ("N cifra(s) de X", "Nenhuma
 * cifra encontrada") num site que é inteiro em inglês — corrigido junto.
 */
export async function generateMetadata({ params }: { params: { genre: string } }) {
  const g = decodificar(params.genre);
  const canonic = `/genre/${codificar(g)}`;
  return {
    title: `${g} guitar tabs — free, verified | ChordProof`,
    description: `Free verified ${g.toLowerCase()} guitar tabs and chords. Read the whole tab without an account, with playback, chord diagrams and a difficulty worked out from the chart.`,
    alternates: { canonical: canonic },
    openGraph: {
      title: `${g} guitar tabs — free, verified | ChordProof`,
      description: `Free verified ${g.toLowerCase()} guitar tabs and chords.`,
      url: `https://chordproof.com${canonic}`,
      type: "website",
    },
  };
}

export default async function GenrePage({ params }: { params: { genre: string } }) {
  const genero = decodificar(params.genre);

  const CAMPOS = "song, artist, slug_artist, slug_song, is_verified, views, artist_image_url";

  let { data: tabs } = await supabase
    .from("tabs")
    .select(CAMPOS)
    .eq("genre", genero)
    .order("views", { ascending: false })
    .order("id", { ascending: true });

  // Reserva: gêneros compostos ("Rock/Blues Rock", "Rock/Pop"). Só roda quando
  // a busca exata não acha nada, para não misturar "Rock" com "Hard Rock".
  if (!tabs || tabs.length === 0) {
    const { data: todos } = await supabase
      .from("tabs")
      .select(CAMPOS + ", genre")
      .ilike("genre", `%${genero}%`)
      .order("views", { ascending: false })
      .order("id", { ascending: true })
      .range(0, 999);
    const alvo = genero.toLowerCase();
    tabs = (todos ?? []).filter((t: { genre: string | null }) =>
      (t.genre ?? "")
        .split("/")
        .map((p) => p.trim().toLowerCase())
        .includes(alvo)
    );
  }

  const allTabs = tabs || [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="text-center py-6">
        <h1 className="text-4xl font-bold">{genero} Tabs</h1>
        <p className="text-brand-muted mt-2">
          {allTabs.length} {genero.toLowerCase()} tab{allTabs.length === 1 ? "" : "s"} — free to read
        </p>
      </div>

      {allTabs.length === 0 ? (
        <p className="text-brand-muted text-center py-16">
          No tabs found for &quot;{genero}&quot; yet.
        </p>
      ) : (
        <div className="columns-1 md:columns-2 xl:columns-3 gap-4">
          {allTabs.map((tab, idx) => (
            <div
              key={`${tab.slug_artist}-${tab.slug_song}`}
              className="break-inside-avoid flex items-center gap-3 px-4 py-3 mb-3 bg-brand-card rounded-xl border border-[var(--c-hairline)] hover:border-brand-gold/30 hover:bg-[var(--c-overlay-soft)] transition group"
            >
              <span className={`text-xl font-bold w-8 text-center flex-shrink-0 ${idx < 3 ? "text-brand-gold" : "text-brand-muted"}`}>
                {idx + 1}
              </span>
              {/* Foto do artista */}
              <ArtistAvatar
                name={tab.artist}
                slug={tab.slug_artist}
                imageUrl={tab.artist_image_url}
                size="xs"
              />
              <div className="min-w-0 flex-1">
                <Link
                  href={`/tab/${tab.slug_artist}/${tab.slug_song}`}
                  className="font-semibold truncate group-hover:text-brand-gold transition block"
                >
                  {tab.song}
                </Link>
                <Link
                  href={`/artist/${tab.slug_artist}`}
                  className="text-sm text-brand-muted truncate block hover:text-brand-gold hover:underline transition-colors"
                >
                  {tab.artist}
                </Link>
              </div>
              <Music size={16} className="text-brand-muted flex-shrink-0" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
