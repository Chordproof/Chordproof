/**
 * CONTEÚDO DAS PÁGINAS DE ACORDE — escrito a partir de DADOS DO CATÁLOGO.
 *
 * POR QUE ESTE ARQUIVO EXISTE (06/12).
 * Medi as páginas de acorde em produção: /chord/am tinha 371 palavras e
 * /chord/bm 441, e estavam em POSIÇÃO 70–90 no Google — enquanto as páginas de
 * cifra ocupam 79% das impressões do site. O guia do Google sobre conteúdo útil
 * pede substância; 400 palavras não é substância, é esqueleto.
 *
 * O QUE NÃO FIZ AQUI: texto genérico do tipo "os acordes são os blocos de
 * construção da música". Isso ocupa espaço, não responde nada e o Google trata
 * como conteúdo raso.
 *
 * O QUE ESCREVI: o que é VERIFICÁVEL no nosso próprio catálogo e o que a
 * pessoa sente na mão.
 *
 * ATENÇÃO — TODOS OS NÚMEROS DESTE ARQUIVO FORAM MEDIDOS EM 06/12:
 *   usos        = count(*) de tabs que contêm o acorde em chords_used
 *   companheiros = coocorrência (quantas músicas têm os dois acordes)
 * Uma primeira versão minha usou uma consulta que agrupava errado e saiu com
 * Am/G=55 quando o valor real é 352. Confira com:
 *
 *   select c, count(*) from (select unnest(chords_used) c from tabs) x
 *   where c = 'Am' group by c;
 *
 * REGRA DE MANUTENÇÃO: a página continua contando AO VIVO no banco. Se o texto
 * divergir do número exibido, o texto é a fonte errada.
 */

export interface AcordeConteudo {
  /** Quantas cifras do catálogo usam este acorde (medido em 06/12). */
  usos: number;
  /** Nome por extenso, para frases corridas. */
  extenso: string;
  /** O que a mão faz, em uma frase — sem generalidade. */
  forma: string;
  /** Coocorrência real: acordes que dividem música com ele. */
  companheiros: { nome: string; n: number; nota: string }[];
  /** Progressão característica do catálogo, com música real. */
  progressao: { graus: string; exemplo: string; onde: string };
  /** Quando o shape dói e o que usar no lugar. */
  substituto: string;
  /** As mais fáceis que o usam (rótulo calculado, não digitado). */
  faceis: { song: string; artist: string; rotulo: string }[];
}

export const ACORDES: Record<string, AcordeConteudo> = {
  Am: {
    usos: 396,
    extenso: "A minor",
    forma:
      "Three fingers, five strings. The low E is never played, so the chord sits higher and softer than A major despite sharing almost the same shape.",
    companheiros: [
      { nome: "G", n: 352, nota: "its most common neighbour by far — the Am–G move is everywhere" },
      { nome: "C", n: 343, nota: "the relative major: same notes, different centre" },
      { nome: "F", n: 248, nota: "Am–F–C–G is the most used loop in the catalogue" },
      { nome: "A", n: 238, nota: "one finger apart — majors and minors swapping is what changes the mood" },
    ],
    progressao: {
      graus: "Am – F – C – G",
      exemplo: "Riptide",
      onde: "Vance Joy",
    },
    substituto:
      "If the three-finger squeeze is too tight, play Am7 by lifting the ring finger — it keeps the function and opens the hand.",
    faceis: [
      { song: "Welcome to the Machine", artist: "Pink Floyd", rotulo: "Beginner" },
      { song: "Riptide", artist: "Vance Joy", rotulo: "Beginner" },
      { song: "Heart-Shaped Box", artist: "Nirvana", rotulo: "Beginner" },
      { song: "Charlie Brown", artist: "Coldplay", rotulo: "Beginner" },
    ],
  },

  Bm: {
    usos: 278,
    extenso: "B minor",
    forma:
      "A barre at the second fret covering five strings, with the low E muted. The shape is Am moved up two frets — the fingers do not change, only where they sit.",
    companheiros: [
      { nome: "D", n: 253, nota: "its relative major, and its most common neighbour" },
      { nome: "G", n: 244, nota: "Bm–G–D–A is the backbone of the acoustic repertoire" },
      { nome: "A", n: 222, nota: "the V that pulls it back home" },
      { nome: "Em", n: 151, nota: "two minor chords trading places" },
    ],
    progressao: {
      graus: "Bm – G – D – A",
      exemplo: "I Bet You Look Good on the Dancefloor",
      onde: "Arctic Monkeys",
    },
    substituto:
      "The honest alternative is Bm7: barre the second fret but let the thin string ring open. It keeps the minor colour and is forgiving while the barre still hurts. What does NOT work is D major — it is the relative major and changes the mood entirely.",
    faceis: [
      { song: "Used to Love Her", artist: "Guns N' Roses", rotulo: "Beginner" },
      { song: "Second Hand News", artist: "Fleetwood Mac", rotulo: "Beginner" },
      { song: "I Bet You Look Good on the Dancefloor", artist: "Arctic Monkeys", rotulo: "Beginner" },
      { song: "Crossroads", artist: "Don McLean", rotulo: "Beginner" },
    ],
  },

  F: {
    usos: 461,
    extenso: "F major",
    forma:
      "The first full barre most people meet: the index lies across all six strings at the first fret while the other three shape an E major above it.",
    companheiros: [
      { nome: "G", n: 396, nota: "its most common neighbour — F and G are a whole tone apart and endless" },
      { nome: "C", n: 388, nota: "the I–V move of the key of C" },
      { nome: "A", n: 308, nota: "often as Am, which is C's relative minor" },
      { nome: "Am", n: 248, nota: "F–Am–C–G, the four-chord loop" },
    ],
    progressao: {
      graus: "F – C – G – Am",
      exemplo: "Count On Me",
      onde: "Bruno Mars",
    },
    substituto:
      "Fmaj7 (barre at the first fret, thin string open) removes exactly the note that makes the barre hurt — the first-fret squeeze on the two thinnest strings. Fadd9 with the high E open works too. Both keep F's function and both are what people actually play on acoustic guitar.",
    faceis: [
      { song: "Count On Me", artist: "Bruno Mars", rotulo: "Beginner" },
      { song: "Riptide", artist: "Vance Joy", rotulo: "Beginner" },
      { song: "Last Kiss", artist: "Pearl Jam", rotulo: "Beginner" },
      { song: "Used to Love Her", artist: "Guns N' Roses", rotulo: "Beginner" },
    ],
  },

  Bb: {
    usos: 218,
    extenso: "B flat major",
    forma:
      "The A shape, barred at the first fret. If your A major works, your Bb already works — the fingers are identical and the index replaces the nut.",
    companheiros: [
      { nome: "G", n: 175, nota: "the VI — the borrowed chord that gives the key its lift" },
      { nome: "C", n: 168, nota: "a whole tone above, often as the V of F" },
      { nome: "A", n: 166, nota: "one semitone below; the slide between them is a signature move" },
      { nome: "F", n: 165, nota: "the V of the key of Bb" },
    ],
    progressao: {
      graus: "Bb – F – Gm – Eb",
      exemplo: "Brightside",
      onde: "The Lumineers",
    },
    substituto:
      "Bb5, or simply move the whole A shape up one fret and let the thin string ring open (Bbadd9). What you must not do is play A and call it Bb — it is a semitone off and it will sound wrong against any recording.",
    faceis: [
      { song: "Last Kiss", artist: "Pearl Jam", rotulo: "Beginner" },
      { song: "All Apologies", artist: "Nirvana", rotulo: "Beginner" },
      { song: "Brightside", artist: "The Lumineers", rotulo: "Beginner" },
      { song: "Cello Song", artist: "Nick Drake", rotulo: "Beginner" },
    ],
  },

  Em: {
    usos: 433,
    extenso: "E minor",
    forma:
      "Two fingers on the second fret and every other string open. The lowest-effort chord on the neck and the one most people learn first.",
    companheiros: [
      { nome: "G", n: 396, nota: "the relative major — same notes, brighter centre" },
      { nome: "D", n: 347, nota: "the VII that pulls it back" },
      { nome: "C", n: 325, nota: "Em–C–G–D is the acoustic default" },
      { nome: "A", n: 278, nota: "the IV, half a step from its own root" },
    ],
    progressao: {
      graus: "Em – C – G – D",
      exemplo: "Zombie",
      onde: "The Cranberries",
    },
    substituto:
      "Em7 by lifting the ring finger. There is no reason to substitute it for difficulty — Em is the easiest minor shape there is. The real risk is muting the thin strings with a collapsed hand.",
    faceis: [
      { song: "Welcome to the Machine", artist: "Pink Floyd", rotulo: "Beginner" },
      { song: "Heart-Shaped Box", artist: "Nirvana", rotulo: "Beginner" },
      { song: "Riptide", artist: "Vance Joy", rotulo: "Beginner" },
      { song: "Here I Go Again", artist: "Whitesnake", rotulo: "Beginner" },
    ],
  },

  "F#": {
    usos: 224,
    extenso: "F sharp major",
    forma:
      "F moved up one fret: barre at the second fret, E major shape above it. Physically the same effort as F and, for most hands, slightly easier — the fret spacing is narrower.",
    companheiros: [
      { nome: "A", n: 187, nota: "a minor third above, often as the relative minor" },
      { nome: "G", n: 180, nota: "a semitone above — a deliberate clash in a lot of rock" },
      { nome: "D", n: 172, nota: "the VI of the key of F#" },
      { nome: "E", n: 171, nota: "one semitone down, the move that makes it sound unresolved" },
    ],
    progressao: {
      graus: "F# – C# – D – B",
      exemplo: "Summertime",
      onde: "My Chemical Romance",
    },
    substituto:
      "Use F#maj7 (barre at the second, thin string open) or capo the first fret and play F — same sound, one fret of barre removed. Capo is not cheating; it is how the record was cut half the time.",
    faceis: [
      { song: "Summertime", artist: "My Chemical Romance", rotulo: "Beginner" },
      { song: "Used to Love Her", artist: "Guns N' Roses", rotulo: "Beginner" },
      { song: "Sunday Morning", artist: "Maroon 5", rotulo: "Beginner" },
      { song: "Gloria", artist: "The Lumineers", rotulo: "Beginner" },
    ],
  },
};

/**
 * Páginas com conteúdo escrito. As demais (203 de 208) continuam funcionando
 * como antes — o componente cai no texto genérico quando não acha a chave.
 * Isso é de propósito: enriquecer as 6 de maior demanda primeiro, medir o
 * efeito, e só então decidir se vale escrever as outras 202.
 *
 * D/F# ficou de fora desta rodada: são 5 cifras no catálogo, e escrever 500
 * palavras sobre um acorde que aparece em 5 músicas é conteúdo raso com
 * aparência de profundo.
 */
export function conteudoDoAcorde(nome: string): AcordeConteudo | null {
  return ACORDES[nome] ?? null;
}
