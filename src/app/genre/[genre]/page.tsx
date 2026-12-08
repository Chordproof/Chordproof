// src/app/genre/[genre]/page.tsx
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { Music } from "lucide-react";
import ArtistAvatar from "@/components/ArtistAvatar";

export const dynamic = "force-dynamic";

/**
 * BUG QUE ISTO CORRIGE (medido em 03/12): gênero com ESPAÇO listava ZERO tabs.
 *
 * O link da home era `/genre/${encodeURIComponent("Alternative Rock")}`, ou seja
 * `/genre/Alternative%20Rock`. O Next entrega o segmento AINDA CODIFICADO em
 * `params.genre`, e a página fazia `.eq("genre", params.genre)` com o valor
 * cru: comparava "Alternative%20Rock" com o banco, onde está "Alternative Rock"
 * — nenhuma linha batia, e a página respondia 200 com lista vazia.
 *
 * CONSEQUÊNCIA MEDIDA NO BANCO: 117 tabs em 16 gêneros ficavam INALCANÇÁVEIS
 * por página de gênero — incluindo Indie Rock (24), Garage Rock (18),
 * Southern Rock (17), Grunge (14), R&B (13), Alternative Rock (12),
 * Metal (10), Indie Folk (9), Folk Rock (9), Jazz Pop (8), Latin Rock (7).
 *
 * A CORREÇÃO, em duas partes:
 *  1. `decodificar()` seguro em TODA comparação. Aceita "+" (formato de query)
 *     e sobrevive a `%` solto, que faz `decodeURIComponent` lançar.
 *  2. `generoCanonico()` traduz o slug da URL para o nome exato do banco.
 */

/**
 * BARRA NA URL: virou HÍFEN (07/12; era `~` desde 03/12).
 * O banco tem "Rock/Blues Rock" e "Rock/Pop". Barra crua parte o caminho e
 * dava 404; `~` resolvia mas produzia endereço ilegível. Com o slug em hífen,
 * `rock-blues-rock` é legível e casa com busca. A página aceita as três
 * grafias antigas via `generoCanonico`, então nenhum link existente quebra.
 */

/** Decodifica sem quebrar com "%" solto ou "+" (formato de query). */
function decodificar(s: string): string {
  let v = s;
  try {
    v = decodeURIComponent(s);
  } catch {
    v = s; // "%" solto: fica como veio
  }
  return v.replace(/\+/g, " ").replace(/~/g, "/");
}

/**
 * SLUG DE GÊNERO — minúsculas e hífen, igual ao sitemap (07/12).
 *
 * Antes: `encodeURIComponent` produzia `/genre/Alternative%20Rock`, com espaço
 * codificado. Medido: as três grafias respondiam 200, ou seja, três URLs do
 * mesmo conteúdo competindo entre si.
 *
 * Agora a canônica é `alternative-rock`. A barra do nome ("Rock/Pop") também
 * vira hífen, o que elimina de vez a necessidade do `~`.
 */
function slug(g: string): string {
  return g
    .toLowerCase()
    .replace(/\s*\/\s*/g, "-")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

type LinhaTab = {
  song: string;
  artist: string;
  slug_artist: string;
  slug_song: string;
  is_verified: boolean;
  views: number | null;
  artist_image_url: string | null;
  genre?: string | null;
};

/**
 * CHAVE DE COMPARAÇÃO — SÓ letras e números, nada mais.
 *
 * CILADA QUE CUSTOU UM DEPLOY (07/12): a primeira versão tirava espaço, hífen,
 * `_` e `/`, mas NÃO o `&`. Resultado medido em produção: `/genre/r-b` respondia
 * 200 com a lista VAZIA — o slug de "R&B" é "rb", e a chave do nome ficava
 * "r&b", então nunca casavam. Eram 13 cifras de R&B sem página, com a URL
 * errada publicada no sitemap.
 *
 * Agora a regra é a mesma do slug: `[^a-z0-9]` fora. Assim "R&B" -> "rb",
 * "Rock/Blues Rock" -> "rockbluesrock" e o slug correspondente chegam iguais.
 */
function chave(x: string): string {
  return x.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/**
 * SLUG -> NOME REAL DO GÊNERO (07/12).
 *
 * A URL virou `alternative-rock`. O banco guarda `Alternative Rock`. Sem esta
 * tradução, a busca exata falharia e a página cairia na reserva do `ilike`,
 * que mistura "Rock" com "Hard Rock".
 *
 * Assim `alternative-rock`, `Alternative%20Rock` e `Alternative-Rock` chegam
 * todas ao mesmo registro — e a URL limpa é a única que o sitemap publica e a
 * única que o canonical declara.
 *
 * A lista vem do próprio catálogo (os que têm cifra), então não há risco de
 * inventar gênero: se não estiver no banco, devolve o texto como veio.
 *
 * A leitura é PAGINADA porque o PostgREST corta em 1.000 linhas em silêncio —
 * com 1.166 cifras, uma leitura única já perdeu 166 em outra tela.
 */
async function generoCanonico(pedido: string): Promise<string> {
  const alvo = chave(pedido);
  const nomes = new Set<string>();
  for (let from = 0; from < 5000; from += 1000) {
    const { data } = await supabase
      .from("tabs")
      .select("genre")
      .order("id", { ascending: true })
      .range(from, from + 999);
    if (!data || data.length === 0) break;
    for (const r of data as { genre: string | null }[]) {
      const g = (r.genre || "").trim();
      if (g) nomes.add(g);
    }
    if (data.length < 1000) break;
  }
  return Array.from(nomes).find((n) => chave(n) === alvo) ?? pedido;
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
  const g = await generoCanonico(decodificar(params.genre));
  const canonic = `/genre/${slug(g)}`;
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
  const pedido = decodificar(params.genre);
  const genero = await generoCanonico(pedido);

  const CAMPOS = "song, artist, slug_artist, slug_song, is_verified, views, artist_image_url";

  // Tipo explícito: sem ele o TS infere `GenericStringError[]` no caminho de
  // erro do PostgREST e o BUILD DA VERCEL FALHA. Isso custou DOIS deploys ERROR
  // em 03/12 — e a produção continuou no commit antigo enquanto eu media o
  // site convencido de que a correção estava no ar.
  let tabs: LinhaTab[] | null = null;
  {
    const { data } = await supabase
      .from("tabs")
      .select(CAMPOS)
      .eq("genre", genero)
      .order("views", { ascending: false })
      .order("id", { ascending: true });
    tabs = (data as LinhaTab[] | null) ?? null;
  }

  // Reserva para gênero composto. Só roda quando a busca exata volta vazia,
  // para não misturar "Rock" com "Hard Rock".
  if (!tabs || tabs.length === 0) {
    const { data: todos } = await supabase
      .from("tabs")
      .select(CAMPOS + ", genre")
      .ilike("genre", `%${genero}%`)
      .order("views", { ascending: false })
      .order("id", { ascending: true })
      .range(0, 999);
    const alvo = genero.toLowerCase();
    tabs = ((todos as LinhaTab[] | null) ?? []).filter((t) =>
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
