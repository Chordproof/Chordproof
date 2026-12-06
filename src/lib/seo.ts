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
 * LARGURA DO TÍTULO — a razão de a função abaixo ter sido reescrita em 06/12.
 *
 * MEDIDO, não estimado: os 8 títulos com mais impressão no Search Console iam
 * de 63 a 91 caracteres, e TODOS os que passavam de 60 perdiam o fim. O Google
 * corta por LARGURA DE PIXEL (~600px na fonte da SERP), o que dá ~60 caracteres
 * de média — e o que ele cortava era sempre a cauda "| Verified | ChordProof".
 * Ou seja: o sufixo inteiro existia no código e não chegava a ninguém.
 *
 * Isso importa mais aqui do que num site comum, porque 79% das impressões do
 * ChordProof vêm das páginas de cifra e o CTR médio é 0,7%: o título é o único
 * elemento que decide o clique, e metade dele estava sendo jogada fora.
 *
 * A CONTA, medida com o teste: o prefixo "Song — Artist Chords & Tab" custa
 * len(song)+len(artist)+16, e o sufixo " | Verified" custa 11. Para caber em
 * 60: prefixo <= 49.
 *
 * CUIDADO AO MEXER: minha primeira versão usou um segundo degrau com
 * "| ChordProof" e o teste com dados reais mostrou um título de 65 caracteres
 * passando — o sufixo da marca é MAIS LONGO que o da prova, então um degrau
 * entre eles nunca é alcançado. Não reintroduza sem rodar o teste.
 */
const TETO_PREFIXO = 49; // 49 + " | Verified" (11) = 60

/**
 * TÍTULO E DESCRIÇÃO DAS CIFRAS.
 *
 * O QUE OS DADOS MOSTRARAM (Search Console, 20/11–05/12):
 *   - "matilda tabs": 27 impressões, posição 10,5, 1 clique
 *   - "dear prudence tab": 27 impressões, posição 10,5, 1 clique
 *   - "billie jean guitar tab": 6 impressões, posição 25
 * As pessoas chegam procurando "tab" ou "chords" e já estão na primeira ou
 * segunda página. O problema NÃO é ranking nessas: é CTR.
 *
 * O QUE MUDOU EM 06/12: o sufixo passou a ser escolhido pelo tamanho do nome,
 * em vez de ser fixo. Antes, toda cifra com nome longo perdia "Verified" E a
 * marca; agora perde só o que não cabe, e na ordem certa.
 *
 * O QUE NÃO FOI FEITO, DE PROPÓSITO:
 *   - não empilhei sinônimos ("chords, tabs, chords and lyrics, easy chords"):
 *     isso é keyword stuffing e não melhora o resultado;
 *   - a palavra "lyrics" NÃO entra. O site não publica letra completa — é
 *     política editorial explícita. Prometer letra traria clique de quem
 *     procura letra, que sairia na hora: pior CTR na medição seguinte.
 */
export function buildTabMetadata({ song, artist, keySig, difficulty }: TabMetadataArgs) {
  const prefixo = `${song} — ${artist} Chords & Tab`;
  let titulo: string;

  if (prefixo.length <= TETO_PREFIXO) {
    // "Verified" é o diferencial: responde "posso confiar nesta cifra?", que é
    // a pergunta de quem está escolhendo entre cinco resultados iguais.
    titulo = `${prefixo} | Verified`;
  } else {
    // Nome longo: o prefixo já enche a linha e CORTAR a música ou o artista
    // tiraria justamente o que identifica o resultado — o Google casaria a
    // busca com um título mutilado. Fica sem sufixo.
    //
    // Tentei antes um segundo degrau com "| ChordProof" no lugar: o teste
    // mostrou que ele NUNCA cabe — o sufixo é mais longo (13) que "| Verified"
    // (11), então todo prefixo que o comportaria (<=47) já tinha caído no
    // degrau de cima. Degrau morto, removido. Marca de um site que ninguém
    // conhece não move CTR; "Verified" move.
    titulo = prefixo;
  }

  // A descrição responde às três perguntas que decidem o clique: é grátis?,
  // está certo?, e é fácil ou difícil de tocar?
  const description =
    `Free, verified guitar chords and tab for ${song} by ${artist}` +
    `${keySig ? `, in the key of ${keySig}` : ""}` +
    `${difficulty ? ` (${difficulty.toLowerCase()})` : ""}. ` +
    `Chords, tablature and a play-along — no paywall, no account needed.`;

  return {
    // `title: { absolute }` NÃO é decoração: sem ele o Next usa o template do
    // layout e o nome do site pode entrar duas vezes.
    title: { absolute: titulo },
    description,
    openGraph: {
      title: titulo,
      description,
      type: "music.song",
      siteName: SITE_NAME,
    },
    alternates: { canonical: `/tab/${slugify(artist)}/${slugify(song)}` },
  };
}
