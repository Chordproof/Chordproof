import { supabase } from "@/lib/supabase";
import { SITE_URL } from "@/lib/seo";

// O Supabase devolve no máximo 1000 linhas por request, e o catálogo já passou
// de 1166 cifras: paginamos até esgotar. A tabela `tabs` NÃO tem updated_at
// (a versão anterior selecionava essa coluna, a query falhava e o sitemap
// saía com apenas as 2 URLs fixas).
export const revalidate = 3600;

const PAGE = 1000;

/**
 * CORTES DE QUALIDADE DO SITEMAP (03/12).
 *
 * Estes números são a única alavanca que decide o que o Google é convidado a
 * rastrear. Mexer neles muda a fila, não o site.
 *
 *  - MINIMO_POR_ACORDE = 5: um acorde citado em menos de 5 cifras não sustenta
 *    uma página; ela teria 1 a 4 links. 208 acordes passam, 686 não.
 *  - MINIMO_POR_GENERO = 3: gênero com 1 ou 2 cifras é página vazia na
 *    prática. 22 passam, 12 não.
 */
const MINIMO_POR_ACORDE = 5;
const MINIMO_POR_GENERO = 3;

/** Lixo de preenchimento e duplicata por caixa — nunca viram página. */
const GENERO_INVALIDO = /^(other|none|n\/a|-|folk)$/i;

export default async function sitemap() {
  type TabRow = {
    slug_artist: string;
    slug_song: string;
    created_at: string | null;
    genre: string | null;
  };
  const tabs: TabRow[] = [];

  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("tabs")
      .select("slug_artist, slug_song, created_at, genre")
      .order("slug_artist", { ascending: true })
      .range(from, from + PAGE - 1);

    if (error || !data || data.length === 0) break;
    tabs.push(...(data as TabRow[]));
    if (data.length < PAGE) break;
  }

  const tabUrls = tabs
    .filter((t) => t.slug_artist && t.slug_song)
    .map((t) => ({
      url: `${SITE_URL}/tab/${t.slug_artist}/${t.slug_song}`,
      ...(t.created_at ? { lastModified: new Date(t.created_at) } : {}),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

  /**
   * PÁGINAS DE ARTISTA — adicionadas em 02/12.
   *
   * Elas existiam desde o começo e NÃO estavam aqui. Pior: herdavam o canonical
   * da home (corrigido no mesmo dia), então o Google tinha dois motivos para
   * ignorá-las. São a busca de cauda longa mais valiosa do site
   * ("bruno mars guitar tabs"): cada uma reúne as cifras daquele artista.
   */
  const artistSlugs = Array.from(
    new Set(tabs.map((t) => t.slug_artist).filter(Boolean))
  ).sort();
  const artistUrls = artistSlugs.map((slug) => ({
    url: `${SITE_URL}/artist/${slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  /**
   * PÁGINAS DE GÊNERO — "rock guitar tabs", "country guitar tabs".
   * Também não estavam no sitemap e também herdavam o canonical errado.
   *
   * CODIFICAR UMA VEZ SÓ. O banco guarda "Alternative Rock" (com espaço); a URL
   * precisa ser `/genre/Alternative%20Rock`. Codificar de novo o que já está
   * codificado gera `Alternative%2520Rock`: o Google rastreia uma URL que
   * responde 200 com a lista VAZIA.
   *
   * A barra do nome ("Rock/Pop", "Rock/Blues Rock") vira `~`: uma barra num
   * segmento de URL é separador de caminho, e `/genre/Rock/Pop` respondia 404
   * (medido em 03/12). A página desfaz a troca em `decodificar()`.
   *
   * SÓ ENTRA GÊNERO QUE SUSTENTA UMA PÁGINA (>= 3 cifras). Medido: dos 34, três
   * tinham UMA cifra ("Rock/Pop", "Rock/Blues Rock", "Britpop"), dois eram
   * preenchimento ("Other", "None") e "folk" duplicava "Folk" por caixa.
   */
  const contagemGenero = new Map<string, number>();
  for (const t of tabs) {
    const g = (t.genre || "").trim();
    if (g) contagemGenero.set(g, (contagemGenero.get(g) ?? 0) + 1);
  }
  const genreNames = Array.from(contagemGenero.entries())
    .filter(([g, n]) => n >= MINIMO_POR_GENERO && !GENERO_INVALIDO.test(g))
    .map(([g]) => g)
    .sort();
  const genreUrls = genreNames.map((g) => ({
    url: `${SITE_URL}/genre/${encodeURIComponent(g.replace(/\//g, "~"))}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  /**
   * PÁGINAS DE ACORDE — "how to play G".
   *
   * POR QUE AGORA SE CONTA, E NÃO SÓ SE COLETA (03/12)
   *
   * A versão anterior colocava no sitemap TODO acorde citado em qualquer cifra:
   * 894 URLs. Medido no banco, a distribuição é esta:
   *   >= 100 cifras:   25 acordes (7.792 usos)
   *    30-99:          42        (2.232)
   *    10-29:          64        (1.029)
   *     5-9:           77          (501)
   *     2-4:          230          (600)
   *       1:          456          (456)
   *
   * 686 dos 894 acordes aparecem em 1 a 4 músicas. A página deles lista 1 a 4
   * links e mais nada — ~283 palavras de conteúdo real. Pedir ao Google que
   * rastreie e indexe 686 páginas assim compete, na fila de rastreamento, com
   * as 1.166 cifras que trazem os cliques.
   *
   * O Search Console do dono em 03/12 mostrava 677 indexadas e 567 "detectadas,
   * mas não indexadas": o gargalo é a FILA, não a rejeição. Enxugar o sitemap
   * não apaga página nenhuma (todas seguem no ar e linkadas); só para de pedir
   * prioridade para o que não tem o que oferecer.
   */
  const usosDeAcorde = new Map<string, number>();
  for (let from = 0; from < 3000; from += PAGE) {
    const { data } = await supabase
      .from("tabs")
      .select("chords_used")
      .not("chords_used", "is", null)
      .order("id", { ascending: true })
      .range(from, from + PAGE - 1);
    if (!data || data.length === 0) break;
    for (const r of data as { chords_used: string[] | null }[]) {
      for (const c of r.chords_used ?? []) {
        usosDeAcorde.set(c, (usosDeAcorde.get(c) ?? 0) + 1);
      }
    }
    if (data.length < PAGE) break;
  }
  const chordUrls = Array.from(usosDeAcorde.entries())
    .filter(([, n]) => n >= MINIMO_POR_ACORDE)
    .map(([c]) => c)
    .sort()
    .map((c) => ({
      url: `${SITE_URL}/chord/${encodeURIComponent(c.toLowerCase().replace(/#/g, "-"))}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));

  return [
    { url: SITE_URL, changeFrequency: "daily" as const, priority: 1 },
    { url: `${SITE_URL}/browse`, changeFrequency: "daily" as const, priority: 0.9 },
    { url: `${SITE_URL}/learn`, changeFrequency: "weekly" as const, priority: 0.9 },
    // /tuner é ferramenta, não conteúdo: existe desde 27/11 e nunca foi
    // declarado em lugar nenhum. Estático, entra aqui.
    { url: `${SITE_URL}/tuner`, changeFrequency: "monthly" as const, priority: 0.6 },
    ...genreUrls,
    ...artistUrls,
    ...chordUrls,
    ...tabUrls,
  ];
}
