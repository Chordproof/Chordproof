import { supabase } from "@/lib/supabase";
import { SITE_URL } from "@/lib/seo";

// O Supabase devolve no máximo 1000 linhas por request, e o catálogo já passou
// de 1166 cifras: paginamos até esgotar. A tabela `tabs` NÃO tem updated_at
// (a versão anterior selecionava essa coluna, a query falhava e o sitemap
// saía com apenas as 2 URLs fixas).
export const revalidate = 3600;

const PAGE = 1000;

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
   */
  const genreNames = Array.from(
    new Set(tabs.map((t) => (t.genre || "").trim()).filter(Boolean))
  ).sort();
  const genreUrls = genreNames.map((g) => ({
    url: `${SITE_URL}/genre/${encodeURIComponent(g.replace(/\//g, "~"))}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  /**
   * PÁGINAS DE ACORDE: 183+ destinos que respondem à dúvida mais elementar
   * ("como tocar G") e que o site não tinha. Fora do sitemap dependeriam só de
   * link interno — e o Google levou meses para descobrir as cifras quando
   * elas não estavam declaradas.
   */
  const chordSet = new Set<string>();
  for (let from = 0; from < 3000; from += PAGE) {
    const { data } = await supabase
      .from("tabs")
      .select("chords_used")
      .not("chords_used", "is", null)
      .order("id", { ascending: true })
      .range(from, from + PAGE - 1);
    if (!data || data.length === 0) break;
    for (const r of data as { chords_used: string[] | null }[]) {
      for (const c of r.chords_used ?? []) chordSet.add(c);
    }
    if (data.length < PAGE) break;
  }
  const chordUrls = Array.from(chordSet)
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
