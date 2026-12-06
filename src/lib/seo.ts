// src/lib/seo.ts
// Domínio canônico: variável de ambiente com fallback para o domínio de produção.
// Usar env evita ter de mexer no código quando o domínio mudar (preview/deploy branch).
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://chordproof.com";
export const SITE_NAME = "ChordProof";

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

interface TabMetadataArgs {
  song: string;
  artist: string;
  keySig?: string | null;
  difficulty?: string | null;
}

/**
 * TÍTULO E DESCRIÇÃO DAS CIFRAS — reescritos em 03/12 a partir das QUERIES
 * REAIS do Search Console, não de suposição.
 *
 * O QUE OS DADOS MOSTRARAM (20/11–02/12):
 *   - "matilda tabs": 42 impressões, posição 10, 1 clique
 *   - "matilda tab": 15 impressões, posição 8, 0 cliques
 *   - "matilda guitar tabs": 14 impressões, posição 8, 0 cliques
 *   - "i know its over chords": 5 impressões, posição 17
 *
 * As pessoas já chegam na primeira página procurando "tab" ou "chords", e o
 * título antigo — "Matilda - Harry Styles | Guitar Tab | ChordProof" — deixava
 * "Guitar Tab" no MEIO e gastava o fim com o nome do site, que vale pouco para
 * quem não conhece a marca.
 *
 * TÍTULO NOVO: música (o que identifica o resultado), depois as DUAS palavras
 * que a pessoa busca ("Chords & Tab"), depois o diferencial verificável.
 *
 * `title: { absolute }` NÃO é decoração: sem ele o Next usa o template do
 * layout e o nome do site pode entrar duas vezes.
 *
 * O QUE NÃO FOI FEITO, DE PROPÓSITO:
 *   - não empilhei sinônimos ("chords, tabs, chords and lyrics, easy chords"):
 *     isso é keyword stuffing, não melhora o resultado e suja o título;
 *   - a palavra "lyrics" NÃO entra. O site não publica letra completa — é
 *     política editorial explícita. Prometer letra traria clique de quem
 *     procura letra, que sairia na hora: pior CTR na medição seguinte e a
 *     sensação de ter sido enganado.
 */
export function buildTabMetadata({ song, artist, keySig, difficulty }: TabMetadataArgs) {
  const title = {
    absolute: `${song} — ${artist} Chords & Tab | Verified | ChordProof`,
  };
  // A descrição responde às três perguntas que decidem o clique: é grátis?,
  // está certo?, e é fácil ou difícil de tocar?
  const description =
    `Free, verified guitar chords and tab for ${song} by ${artist}` +
    `${keySig ? `, in the key of ${keySig}` : ""}` +
    `${difficulty ? ` (${difficulty.toLowerCase()})` : ""}. ` +
    `Chords, tablature and a play-along — no paywall, no account needed.`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "music.song",
      siteName: SITE_NAME,
    },
    alternates: { canonical: `/tab/${slugify(artist)}/${slugify(song)}` },
  };
}
