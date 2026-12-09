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

/**
 * SLUG DE GÊNERO — minúsculas e hífen. `Rock/Pop` vira `rock-pop`.
 *
 * ATENÇÃO: esta função tem de produzir EXATAMENTE o mesmo resultado que a que
 * existe em `src/app/genre/[genre]/page.tsx`. Se uma mudar e a outra não, o
 * sitemap passa a publicar URL que a página não reconhece — e o sintoma é uma
 * página de gênero VAZIA respondendo 200, que foi o que aconteceu com /genre/r-b.
 *
 * Regra: `[^a-z0-9]` fora. É o que faz "R&B" virar `rb`, igual dos dois lados.
 */
function slugDeGenero(nome: string): string {
  return nome
    .toLowerCase()
    .replace(/\s*\/\s*/g, "-") // "rock/blues rock" -> "rock-blues-rock"
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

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

  /**
   * SLUG LIMPO, SEM %20 (corrigido 07/12).
   *
   * O que estava errado: `/genre/Alternative%20Rock`. URL com espaço
   * codificado é feia, quebra ao ser compartilhada e o Google precisa
   * decodificar para casar com "alternative rock guitar tabs".
   *
   * Medido antes de mudar: as TRÊS formas respondiam 200 — com %20, com hífen
   * minúsculo e com hífen maiúsculo. Isso é conteúdo duplicado indexável, e é
   * o pior tipo: nenhuma delas é a canônica e cada uma divide os sinais.
   *
   * Regra nova: tudo minúsculo, hífen no lugar do espaço. A página de gênero
   * compara em minúsculas e tolera as três grafias, então não quebra nada.
   * As formas antigas passam a apontar canonical para cá.
   */
  const genreUrls = genreNames.map((g) => ({
    url: `${SITE_URL}/genre/${slugDeGenero(g)}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  /**
   * PÁGINAS DE ACORDE — "how to play G".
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
      // BARRA VIRA `~` TAMBÉM AQUI (corrigido 07/12).
      // O que estava errado: `/chord/a%2Fb`. A regra do `~` existe desde 03/12 e
      // a página de acorde já a aplica — mas o SITEMAP ficou para trás e
      // publicava %2F em 54 acordes. O canonical daquelas páginas já aponta
      // para `~`, então o sitemap pedia ao Google um endereço que ele mesmo
      // declarava não-canônico.
      url: `${SITE_URL}/chord/${encodeURIComponent(
        c.toLowerCase().replace(/#/g, "-").replace(/\//g, "~")
      )}`,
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

    /**
     * PÁGINAS INSTITUCIONAIS (adicionado 07/12).
     *
     * /privacy e /terms existiam desde 16/11 com conteúdo real (477 e 414
     * palavras), mas eram ÓRFÃS: nenhuma página do site linkava para elas e
     * nenhuma estava aqui. Medido: procurei o link na home, em /legal e em
     * /about — zero ocorrências.
     *
     * Por que isso importa mais do que parece: o revisor do AdSense e o do
     * Google OAuth procuram justamente essas páginas. Existir sem link é o
     * mesmo que não existir para quem chega pelo Googlebot.
     *
     * /legal continua fora do sitemap de propósito: é a página que reúne os
     * dois documentos, e duplicaria o conteúdo de /privacy + /terms. Ela fica
     * linkada no rodapé como leitura única, mas não pede indexação.
     */
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly" as const, priority: 0.4 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly" as const, priority: 0.4 },
    // /contact e /dmca existem desde 07/12 (antes: 404). Contact é a página
    // que o AdSense e o OAuth procuram; DMCA é o procedimento do §512 para um
    // site que publica cifra. Não são conteúdo que traz visita, mas precisam
    // ser rastreáveis — o revisor chega por aqui, não pela URL digitada.
    { url: `${SITE_URL}/contact`, changeFrequency: "yearly" as const, priority: 0.4 },
    { url: `${SITE_URL}/dmca`, changeFrequency: "yearly" as const, priority: 0.4 },

    ...genreUrls,
    ...artistUrls,
    ...chordUrls,
    ...tabUrls,
  ];
}
