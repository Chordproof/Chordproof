import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { buildTabMetadata, SITE_URL } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import TabDetail from "@/lib/TabDetailComponent";

/**
 * A página precisa ser dinâmica: o conteúdo vive no Supabase e muda (traduções,
 * correções de tom). Mas o HTML PRECISA sair com a cifra dentro — antes era um
 * Client Component buscando via useEffect, e o Google recebia 19 KB em branco
 * (só a homepage chegou a ser indexada, com 1.166 páginas invisíveis).
 *
 * Agora o servidor busca a cifra e a passa como `initialTab`; o componente
 * cliente continua cuidando de transposição, autoscroll e instrumentos.
 */
export const dynamic = "force-dynamic";

async function getTab(artist: string, song: string) {
  /**
   * COLUNAS EXPLÍCITAS, não `select("*")` — e SÓ as que existem de fato.
   *
   * HISTÓRICO (dois erros meus, nesta ordem):
   *  1. `select("*")` não trouxe `difficulty_auto` na resposta, então o rótulo
   *     caía no campo antigo e a cifra dizia "Beginner" enquanto /browse lia
   *     "Easy" da mesma tabela;
   *  2. ao listar as colunas, escrevi de memória nomes que NÃO existem
   *     (youtube_id, video_url…) e a consulta passou a falhar em silêncio: a
   *     página saiu SEM cifra e com "Difficulty: null".
   *
   * A lista abaixo veio de `information_schema.columns`. Não escrever nome de
   * coluna de cabeça.
   */
  const { data } = await supabase
    .from("tabs")
    .select(
      "id, song, artist, slug_artist, slug_song, content, tablature, capo, key_sig, genre, market, difficulty, difficulty_auto, difficulty_score, difficulty_reasons, chords_used, is_verified, views, artist_image_url, created_at"
    )
    .eq("slug_artist", artist)
    .eq("slug_song", song)
    .maybeSingle();
  return data;
}

/**
 * O RÓTULO DE DIFICULDADE TEM UMA FONTE SÓ: a coluna `difficulty_auto`.
 *
 * POR QUE NÃO O CAMPO `difficulty`: medi os 1.166 e ele não discrimina —
 * "Beginner" tem média de 7,3 acordes distintos e "Advanced" 9,1, ou seja,
 * praticamente o mesmo. É rótulo digitado à mão, não informação.
 *
 * POR QUE NÃO CALCULAR EM JS: o `scoreDifficulty` em JS e a função SQL
 * divergem na FRONTEIRA de faixa (arredondamento). "Just The Way You Are" dá
 * 6.9 no JS (Beginner) e 8.0 no SQL (Easy). Com a cifra no JS e a trilha
 * /learn na coluna, a MESMA música aparecia com dois rótulos.
 */
function difficultyLabelOf(tab: any): string | null {
  return tab?.difficulty_auto || tab?.difficulty || null;
}

export async function generateMetadata({
  params,
}: {
  params: { artist: string; song: string };
}): Promise<Metadata> {
  const tab = await getTab(params.artist, params.song);
  const base = buildTabMetadata({
    song: tab?.song || params.song.replace(/-/g, " "),
    artist: tab?.artist || params.artist.replace(/-/g, " "),
    keySig: tab?.key_sig,
    // a meta description também: é o texto que aparece no Google, e dizia
    // "Beginner" para uma música que o site classifica como Easy.
    difficulty: difficultyLabelOf(tab),
  });

  return {
    ...base,
    /**
     * SEM CIFRA NO BANCO ⇒ NOINDEX (15/12).
     *
     * `generateMetadata` roda ANTES do corpo da página, então o `notFound()`
     * de lá não impede esta metadata de ser emitida. Sem esta linha, a URL
     * fantasma continuava declarando `index, follow` mesmo respondendo 404 —
     * e um 404 com `index, follow` é convite para o Google continuar tentando.
     */
    robots: tab
      ? { index: true, follow: true }
      : { index: false, follow: false },
  };
}

export default async function Page({
  params,
}: {
  params: { artist: string; song: string };
}) {
  const tab = await getTab(params.artist, params.song);

  /**
   * 404 DE VERDADE QUANDO A CIFRA NÃO EXISTE (corrigido 15/12).
   *
   * O QUE ESTAVA ERRADO — medido em 15/12: a rota respondia **200 com
   * `robots: index, follow`** para QUALQUER par, existisse ou não:
   *
   *   /tab/artista-que-nao-existe/musica-que-nao-existe  → 200 · 66 palavras
   *   /tab/bob-dylan/musica-inexistente-xyz              → 200 · 62 palavras
   *   /tab/jeff-buckley/lover-you-should-ve-come-over    → 200 · 66 palavras
   *
   * Isso é um espaço INFINITO de soft-404: cada variação de slug que o Google
   * descobre vira uma URL indexável, com o título derivado do próprio slug
   * (`lover you should ve come over — jeff buckley`) e canonical apontando
   * para SI MESMA. A variante real do Jeff Buckley
   * (`lover-you-shouldve-come-over`) existe no banco; a outra não, e mesmo
   * assim as duas apareciam no Google.
   *
   * A CAUSA: `tab` vinha null e o código seguia em frente usando o slug no
   * lugar do título. Não havia `notFound()` em lugar nenhum deste arquivo.
   *
   * Agora a ausência de cifra é 404 — e o 404 do Next já sai com noindex.
   */
  if (!tab) notFound();

  const songName = tab.song;
  const artistName = tab.artist;
  const tabUrl = `${SITE_URL}/tab/${params.artist}/${params.song}`;
  const difficultyLabel = difficultyLabelOf(tab);

  /**
   * `initialTab` vai com o rótulo resolvido nas DUAS chaves. O componente
   * cliente lê `difficulty_auto`; sobrescrever também `difficulty` garante que
   * qualquer outro trecho que leia o campo antigo mostre o mesmo valor. Assim
   * não existe caminho em que a página diga Beginner e a trilha diga Easy.
   */
  const initialTab = {
    ...tab,
    difficulty_auto: difficultyLabel,
    difficulty: difficultyLabel,
  };

  return (
    <div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "MusicComposition",
          name: songName,
          composer: { "@type": "MusicGroup", name: artistName },
          musicalKey: tab.key_sig || undefined,
          inLanguage: "en",
          url: tabUrl,
          isAccessibleForFree: true,
        }}
      />
      {/*
        SEM `sr-only` E SEM SEGUNDO <h1> (corrigido 03/12).

        Aqui havia um `<h1 className="sr-only">` e um parágrafo escondido "para o
        rastreador". Dois problemas medidos no HTML servido:

        1. A página já tem o <h1> VISÍVEL dentro do TabDetail. Saíam DOIS <h1>
           no mesmo documento (conferido em produção), o que confunde a
           hierarquia de títulos.
        2. Texto escondido só para buscador é a definição de cloaking — está nas
           diretrizes do Google como motivo de ação manual. O ganho é zero e o
           risco, real.

        No lugar fica conteúdo VISÍVEL: o mesmo texto aparece na tela, logo
        acima da cifra. O Google lê exatamente o que o usuário lê.
      */}
      <div className="max-w-5xl mx-auto pt-6 px-4">
        <p className="text-sm text-[var(--c-text-secondary)] leading-relaxed max-w-3xl">
          Free, verified guitar tab and chords for <strong>{songName}</strong> by{" "}
          <strong>{artistName}</strong>
          {tab.key_sig ? `, in the key of ${tab.key_sig}` : ""}.
          {difficultyLabel ? ` ${difficultyLabel} to play.` : ""} Read it online,
          transpose it, or print it — no paywall.
        </p>
      </div>

      <TabDetail params={params} initialTab={initialTab} />
    </div>
  );
}
