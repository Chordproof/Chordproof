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
 * ATENÇÃO — TODOS OS NÚMEROS DESTE ARQUIVO FORAM MEDIDOS:
 *   usos         = count(*) de tabs que contêm o acorde em chords_used (06/12)
 *   companheiros = coocorrência (quantas músicas têm os dois acordes)
 * Os acordes escritos em 09/12 (G, D, A, C, E, Eb, Gb, B, Bm7, Dm, A7, G7, E7)
 * foram medidos naquela data com:
 *
 *   select c, count(*) from (select unnest(chords_used) c from tabs) x
 *   where c = 'G' group by c;
 *
 * Uma primeira versão minha usou uma consulta que agrupava errado e saiu com
 * Am/G=55 quando o valor real é 352. Sempre conferir a coocorrência contra uma
 * segunda consulta antes de publicar.
 *
 * TODA MÚSICA CITADA AQUI TEM DE EXISTIR NO CATÁLOGO. Já errei: citei
 * "Renegades" (X Ambassadors) numa progressão e a música não está no banco —
 * o texto mandava o leitor para um 404. Verificar com:
 *
 *   select song from tabs where song ilike '%nome%';
 *
 * REGRA DE MANUTENÇÃO: a página continua contando AO VIVO no banco. Se o texto
 * divergir do número exibido, o texto é a fonte errada.
 */

export interface AcordeConteudo {
  /** Quantas cifras do catálogo usam este acorde. */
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
  Bb: {
    usos: 218,
    extenso: "B flat major",
    forma:
      "The A shape, barred at the 1st fret. Nothing new in the fingers if A is already yours — the index takes over the nut.",
    companheiros: [
      { nome: "G", n: 175, nota: "Bb–G is a major third apart, used for a lift" },
      { nome: "C", n: 168, nota: "the 4 of F, borrowed into C" },
      { nome: "A", n: 166, nota: "one semitone away — the change most players dread" },
      { nome: "F", n: 165, nota: "Bb is the 4 of the key of F: it resolves there constantly" },
    ],
    progressao: { graus: "F – Bb – C", exemplo: "Riptide", onde: "Vance Joy" },
    substituto:
      "Capo at the 1st fret and play A shapes. Or play the E-shape barre at the 6th fret, where the frets are narrower.",
    faceis: [
      { song: "Cello Song", artist: "Nick Drake", rotulo: "Beginner" },
      { song: "Blackbird", artist: "The Beatles", rotulo: "Beginner" },
      { song: "Sunday Morning", artist: "Maroon 5", rotulo: "Beginner" },
    ],
  },
  Bm: {
    usos: 278,
    extenso: "B minor",
    forma:
      "Barred at the 2nd fret with the A-minor shape above it. Five strings — the low E stays out — which is why it is easier than it looks.",
    companheiros: [
      { nome: "D", n: 253, nota: "the relative major: same key, opposite mood" },
      { nome: "G", n: 244, nota: "Bm–G is the 6–4 move in the key of D" },
      { nome: "A", n: 222, nota: "the 6–5, one finger from the barre" },
      { nome: "Em", n: 151, nota: "Bm–Em shares the 2nd fret area" },
    ],
    progressao: { graus: "Bm – G – D", exemplo: "Heart-Shaped Box", onde: "Nirvana" },
    substituto:
      "Bm7 needs one finger less above the barre. It is the right first barre chord, and most songs tolerate it.",
    faceis: [
      { song: "Like Real People Do", artist: "Hozier", rotulo: "Beginner" },
      { song: "Heart-Shaped Box", artist: "Nirvana", rotulo: "Beginner" },
      { song: "Summertime", artist: "My Chemical Romance", rotulo: "Beginner" },
    ],
  },
  Em: {
    usos: 433,
    extenso: "E minor",
    forma:
      "Two fingers on the 2nd fret and four open strings. The first chord most people get to ring clean, and the reason it is the first lesson.",
    companheiros: [
      { nome: "G", n: 396, nota: "Em–G is a small move and the relative major" },
      { nome: "D", n: 347, nota: "the 2–1 in the key of D" },
      { nome: "C", n: 325, nota: "Em–C–G is a loop that never settles" },
      { nome: "A", n: 278, nota: "the 5–4 change in the key of A" },
    ],
    progressao: { graus: "Em – C7M – G6 – D6(9)/F#", exemplo: "Zombie", onde: "The Cranberries" },
    substituto:
      "There is no easier version — this is the easy version. If it buzzes, the pressure is wrong, not the shape.",
    faceis: [
      { song: "Nobody to Blame", artist: "Chris Stapleton", rotulo: "Beginner" },
      { song: "Heart-Shaped Box", artist: "Nirvana", rotulo: "Beginner" },
      { song: "Summertime", artist: "My Chemical Romance", rotulo: "Beginner" },
    ],
  },
  F: {
    usos: 461,
    extenso: "F major",
    forma:
      "The first barre chord almost everyone meets, at the worst possible place: the 1st fret, six strings, the widest stretch on the neck.",
    companheiros: [
      { nome: "G", n: 396, nota: "G–F is where the barre enters a folk progression" },
      { nome: "C", n: 388, nota: "the 4–1 that ends most songs in C" },
      { nome: "A", n: 308, nota: "F–A is a barre-to-barre change" },
      { nome: "Am", n: 248, nota: "the relative minor, one finger from the F shape" },
    ],
    progressao: { graus: "F – C – G – Am", exemplo: "Riptide", onde: "Vance Joy" },
    substituto:
      "Play Fmaj7 instead: the same shape with the index lifted off the B string. It works in almost every song and needs no barre.",
    faceis: [
      { song: "Last Kiss", artist: "Pearl Jam", rotulo: "Beginner" },
      { song: "Charlie Brown", artist: "Coldplay", rotulo: "Beginner" },
      { song: "Cello Song", artist: "Nick Drake", rotulo: "Beginner" },
    ],
  },

  /*
   * ===== ESCRITOS EM 09/12 =====
   * Todos os números abaixo foram medidos no banco nesta data; a coocorrência
   * é `tabs @> array[acorde]` cruzada com cada vizinho. As músicas vêm da
   * ordenação por difficulty_score.
   *
   * POR QUE ESTES: o Search Console mostrava /chord/g com 50 impressões,
   * /chord/am com 54, /chord/b 146 — e todos tinham 380 a 440 palavras de texto
   * genérico, com posição entre 30 e 82. G aparece em 878 músicas e não tinha
   * uma linha escrita sobre a mão que toca G.
   */
  G: {
    usos: 878,
    extenso: "G major",
    forma:
      "Three fingers, six strings, nothing muted. It is the fullest chord in the catalogue and the one that never asks you to leave a string out.",
    companheiros: [
      { nome: "D", n: 662, nota: "G to D is the most used move in the catalogue — 662 songs have both" },
      { nome: "C", n: 624, nota: "G–C–D is the three-chord loop most first songs are built on" },
      { nome: "A", n: 591, nota: "the IV–V pair in D, sitting right next to it" },
      { nome: "E", n: 402, nota: "the same three fingers moved — G to E is one shape away" },
      { nome: "Em", n: 396, nota: "the relative minor: same key, opposite mood" },
      { nome: "F", n: 396, nota: "G–F is the barre-chord wall every beginner hits" },
    ],
    progressao: { graus: "G – C – D", exemplo: "Ring of Fire", onde: "Johnny Cash" },
    substituto:
      "If the ring finger keeps muting the B string, play G with the ring finger on the 3rd fret of the B string and the little finger on the high E (the four-finger G) — it frees the open G string.",
    faceis: [
      { song: "Nobody to Blame", artist: "Chris Stapleton", rotulo: "Beginner" },
      { song: "Ring of Fire", artist: "Johnny Cash", rotulo: "Beginner" },
      { song: "Charlie Brown", artist: "Coldplay", rotulo: "Beginner" },
    ],
  },
  D: {
    usos: 765,
    extenso: "D major",
    forma:
      "Four strings only: the two thickest stay out. The shape is a small triangle at the 2nd and 3rd frets, and it is the most often over-strummed chord on the guitar.",
    companheiros: [
      { nome: "G", n: 662, nota: "the pair behind almost every acoustic song" },
      { nome: "A", n: 588, nota: "D to A is a two-finger move in the same area of the neck" },
      { nome: "C", n: 488, nota: "the 1–4–5 of G, where D is the five" },
      { nome: "E", n: 422, nota: "D–E is the pivot into A" },
      { nome: "Em", n: 347, nota: "D and Em share the 2nd fret; the change costs nothing" },
    ],
    progressao: { graus: "D – A – E", exemplo: "Subterranean Homesick Blues", onde: "Bob Dylan" },
    substituto:
      "If the ring finger leans over and kills the high E, arch it rather than pressing harder. A barred D at the 5th fret only helps once the barre is reliable.",
    faceis: [
      { song: "In the City", artist: "Eagles", rotulo: "Beginner" },
      { song: "Subterranean Homesick Blues", artist: "Bob Dylan", rotulo: "Beginner" },
      { song: "Ring of Fire", artist: "Johnny Cash", rotulo: "Beginner" },
    ],
  },
  A: {
    usos: 764,
    extenso: "A major",
    forma:
      "Three fingers crowded into the 2nd fret, five strings. The crowding is the whole difficulty — there is not much room, and the thin E is the first casualty.",
    companheiros: [
      { nome: "G", n: 591, nota: "A and G are the same three strings in different places" },
      { nome: "D", n: 588, nota: "A to D is two frets and one string" },
      { nome: "E", n: 493, nota: "A–E is the 4–5 of the key of E" },
      { nome: "C", n: 426, nota: "the second-most common shape in pop progressions" },
      { nome: "B", n: 393, nota: "A to B is a whole step up — and a barre away" },
      { nome: "Em", n: 278, nota: "A and Em share nothing; the change is real work" },
    ],
    progressao: { graus: "A – D – E", exemplo: "You Win Again", onde: "Hank Williams" },
    substituto:
      "If the fingers do not fit, barre the three strings with one finger at the 2nd fret (the A-shape mini barre) — a legitimate way to play A that frees two fingers.",
    faceis: [
      { song: "You Win Again", artist: "Hank Williams", rotulo: "Beginner" },
      { song: "In the City", artist: "Eagles", rotulo: "Beginner" },
      { song: "Subterranean Homesick Blues", artist: "Bob Dylan", rotulo: "Beginner" },
    ],
  },
  C: {
    usos: 699,
    extenso: "C major",
    forma:
      "Three fingers spread across three frets, and the low E muted by accident or on purpose. C is the chord where the ring finger most often lands on the wrong string.",
    companheiros: [
      { nome: "G", n: 624, nota: "C–G is the 1–5 that anchors folk and country" },
      { nome: "D", n: 488, nota: "C to D is one finger and two frets" },
      { nome: "A", n: 426, nota: "C–A is a small move in the same area" },
      { nome: "F", n: 388, nota: "C–F is where the barre enters, and where most people stop" },
      { nome: "Am", n: 343, nota: "the relative minor — same notes, different centre" },
      { nome: "Em", n: 325, nota: "C–Em–G is a loop that never resolves" },
    ],
    /*
     * "Renegades" (X Ambassadors) era a citação original e NÃO EXISTE NESTE
     * CATÁLOGO — verifiquei depois de publicar. Angela (The Lumineers) foi
     * confirmada no banco com C, G, Am e F juntos, e a tab responde 200.
     * Regra: toda música citada numa página tem de existir no catálogo, senão
     * o texto manda o leitor para um 404.
     */
    progressao: { graus: "C – G – Am – F", exemplo: "Angela", onde: "The Lumineers" },
    substituto:
      "If the stretch across three frets hurts, play Cadd9 instead — two fingers, one extra note, same function in almost every song.",
    faceis: [
      { song: "Jambalaya (On the Bayou)", artist: "Hank Williams", rotulo: "Beginner" },
      { song: "Ring of Fire", artist: "Johnny Cash", rotulo: "Beginner" },
      { song: "Charlie Brown", artist: "Coldplay", rotulo: "Beginner" },
    ],
  },
  E: {
    usos: 551,
    extenso: "E major",
    forma:
      "All six strings ringing, no barre, no muting. The fullest open chord — and the shape that, barred two frets up, becomes F#.",
    companheiros: [
      { nome: "A", n: 493, nota: "E–A is the 1–4 of the key of E" },
      { nome: "D", n: 422, nota: "E–D is a whole step down and one finger changes" },
      { nome: "G", n: 402, nota: "E–G is the same three fingers reshaped" },
      { nome: "B", n: 352, nota: "E–B is the 1–5 — the strongest pair in the key" },
      { nome: "C", n: 304, nota: "the two fullest open shapes next to each other" },
    ],
    progressao: { graus: "E – A – B7", exemplo: "You Win Again", onde: "Hank Williams" },
    substituto:
      "If the index finger keeps muting the G string, play E7 — lift the index and the chord still works in the same place, just bluesier.",
    faceis: [
      { song: "You Win Again", artist: "Hank Williams", rotulo: "Beginner" },
      { song: "In the City", artist: "Eagles", rotulo: "Beginner" },
      { song: "Nobody to Blame", artist: "Chris Stapleton", rotulo: "Beginner" },
    ],
  },
  Eb: {
    usos: 156,
    extenso: "E flat major",
    forma:
      "A barre at the 6th fret, A-shape. Nothing about the fingers is new if you can already play Bb — the whole difficulty is that it sits high on the neck, where the frets are narrow and the strings press harder.",
    companheiros: [
      { nome: "G", n: 132, nota: "Eb–G is a wide jump that shows up in key changes" },
      { nome: "A", n: 123, nota: "the two sit a tritone apart — used for the lift in a bridge" },
      { nome: "D", n: 122, nota: "Eb and D share nothing; the move is deliberate drama" },
      { nome: "C", n: 107, nota: "Eb–C is the borrowed chord sound in pop" },
      { nome: "Bb", n: 102, nota: "Eb–Bb is the 1–5 of the key of Eb" },
      { nome: "F", n: 93, nota: "the 1–2 of Eb, and a barre-to-barre change" },
    ],
    progressao: { graus: "Eb – Bb – C – G", exemplo: "Charlie Brown", onde: "Coldplay" },
    substituto:
      "If the 6th-fret barre will not ring, capo at the 1st fret and play D shapes — barred, D becomes Eb. The shape is easier than the name.",
    faceis: [
      { song: "Charlie Brown", artist: "Coldplay", rotulo: "Beginner" },
      { song: "Cello Song", artist: "Nick Drake", rotulo: "Beginner" },
      { song: "Blackbird", artist: "The Beatles", rotulo: "Beginner" },
    ],
  },
  Gb: {
    usos: 46,
    extenso: "G flat major",
    forma:
      "The same shape as F# — Gb and F# are the same note. An E-shape barre at the 2nd fret. Which spelling a tab uses depends on the key it is written in, which is why this page and the F# page list almost the same songs.",
    companheiros: [
      { nome: "G", n: 40, nota: "a semitone apart — used as a passing lift" },
      { nome: "Ab", n: 40, nota: "Gb–Ab is the 1–2 of the key of Gb" },
      { nome: "B", n: 40, nota: "the 1–3 relationship, spelled enharmonically" },
    ],
    progressao: { graus: "Gb – Ab – B", exemplo: "All Apologies", onde: "Nirvana" },
    substituto:
      "Play F# instead — identical fingering, identical sound, and the F# page lists more songs. Only the name differs.",
    faceis: [
      { song: "Used to Love Her", artist: "Guns N' Roses", rotulo: "Beginner" },
      { song: "All Apologies", artist: "Nirvana", rotulo: "Beginner" },
      { song: "Heart-Shaped Box", artist: "Nirvana", rotulo: "Beginner" },
    ],
  },
  B: {
    usos: 443,
    extenso: "B major",
    forma:
      "A barre at the 2nd fret, A-shape, with the ring finger flat across three strings above it. One of the two hardest common shapes, and the one that makes people give up on the key of E.",
    companheiros: [
      { nome: "A", n: 393, nota: "A to B is a whole step — and the whole difficulty of the change" },
      { nome: "G", n: 357, nota: "B–G is the third of the key of G, borrowed" },
      { nome: "E", n: 352, nota: "B is the 5 of E: the chord that resolves everything in that key" },
      { nome: "D", n: 348, nota: "B–D is a minor third, used to turn major into minor" },
      { nome: "C", n: 284, nota: "B–C is a semitone — a hard change at speed" },
    ],
    progressao: { graus: "B – E – F#", exemplo: "Summertime", onde: "My Chemical Romance" },
    substituto:
      "Play B7 first: it drops the ring-finger barre and keeps the same bass note. B7 is enough for almost every song in E.",
    faceis: [
      { song: "Like Real People Do", artist: "Hozier", rotulo: "Beginner" },
      { song: "Summertime", artist: "My Chemical Romance", rotulo: "Beginner" },
      { song: "Blackbird", artist: "The Beatles", rotulo: "Beginner" },
    ],
  },
  Bm7: {
    usos: 73,
    extenso: "B minor seventh",
    forma:
      "The friendlier way into barre chords: five strings, second fret, and only three fingers above the barre instead of four. It is the reason this chord appears in beginner lessons more than Bm does.",
    companheiros: [
      { nome: "G", n: 64, nota: "Bm7–G is the move that makes the chord sound easy" },
      { nome: "D", n: 63, nota: "the relative major — same notes, and one finger away" },
      { nome: "A", n: 55, nota: "Bm7–A keeps the hand in the same area" },
      { nome: "E", n: 44, nota: "the 5 of E, softened" },
    ],
    progressao: { graus: "D – Bm7 – G", exemplo: "Just The Way You Are", onde: "Bruno Mars" },
    substituto:
      "If the barre will not ring at all, play the open Bm7 at the 2nd fret with the low E muted — it works in D-based songs, which is most of them.",
    faceis: [
      { song: "Just The Way You Are", artist: "Bruno Mars", rotulo: "Intermediate" },
      { song: "Mama Tried", artist: "Merle Haggard", rotulo: "Intermediate" },
      { song: "Gravity", artist: "Alison Krauss", rotulo: "Intermediate" },
    ],
  },
  Dm: {
    usos: 182,
    extenso: "D minor",
    forma:
      "The version in this catalogue is a barre at the 5th fret, A-shape — not the small open shape most people learn first. Higher on the neck the strings press easier than they do at Bm's 2nd fret.",
    companheiros: [
      { nome: "F", n: 153, nota: "the relative major, and the chord Dm most often resolves to" },
      { nome: "C", n: 151, nota: "Dm–C is the 2–1 of C, one finger apart" },
      { nome: "G", n: 145, nota: "Dm–G is the 2–5 that pulls back to C" },
      { nome: "A", n: 115, nota: "Dm–A is the 4–1 of D minor" },
      { nome: "Am", n: 114, nota: "same shape family, two frets down" },
    ],
    progressao: { graus: "Dm – G – C", exemplo: "Last Kiss", onde: "Pearl Jam" },
    substituto:
      "The open Dm at the 1st fret needs no barre: index on the 1st fret of the high E, middle on the 2nd fret of the G string, ring on the 3rd fret of the B string. Use it if speed matters more than tone.",
    faceis: [
      { song: "Last Kiss", artist: "Pearl Jam", rotulo: "Beginner" },
      { song: "Summertime", artist: "My Chemical Romance", rotulo: "Beginner" },
      { song: "Blackbird", artist: "The Beatles", rotulo: "Beginner" },
    ],
  },
  A7: {
    usos: 136,
    extenso: "A dominant seventh",
    forma:
      "A major with the ring finger lifted off the B string, so it rings open. One finger fewer than A, and the chord pulls forward instead of sitting still.",
    companheiros: [
      { nome: "D", n: 116, nota: "A7 pulls to D — it is the 5 of the key of D" },
      { nome: "G", n: 113, nota: "A7–G is a blues move, not a classical one" },
      { nome: "A", n: 108, nota: "the plain chord next door; the seventh is the tension" },
      { nome: "C", n: 83, nota: "A7–C is the borrowed chord in C" },
      { nome: "E", n: 69, nota: "the 4–5 in A" },
    ],
    progressao: { graus: "D – G – A7", exemplo: "Cold Cold Heart", onde: "Hank Williams" },
    substituto:
      "If you need A major, put the ring finger back on the 2nd fret of the B string. The two shapes differ by one finger and one note.",
    faceis: [
      { song: "Cold Cold Heart", artist: "Hank Williams", rotulo: "Beginner" },
      { song: "Cello Song", artist: "Nick Drake", rotulo: "Beginner" },
      { song: "Blackbird", artist: "The Beatles", rotulo: "Beginner" },
    ],
  },
  G7: {
    usos: 85,
    extenso: "G dominant seventh",
    forma:
      "G with the little finger added on the 3rd fret of the high E. One note changes and the chord starts pulling home.",
    companheiros: [
      { nome: "C", n: 76, nota: "G7 pulls to C harder than G does — that is the point of the seventh" },
      { nome: "G", n: 72, nota: "the plain chord it decorates" },
      { nome: "F", n: 64, nota: "G7–F is the blues pair" },
      { nome: "A", n: 44, nota: "G7–A is a rock move, not a folk one" },
      { nome: "D", n: 43, nota: "the second dominant in the key of D" },
    ],
    progressao: { graus: "G7 – C", exemplo: "Jambalaya (On the Bayou)", onde: "Hank Williams" },
    substituto:
      "If you cannot reach the little finger, play the three-finger G7: index on the 1st fret of the high E, middle on the 2nd fret of the A string, ring on the 3rd fret of the low E. The B string rings open.",
    faceis: [
      { song: "Jambalaya (On the Bayou)", artist: "Hank Williams", rotulo: "Beginner" },
      { song: "Whiskey River", artist: "Willie Nelson", rotulo: "Beginner" },
      { song: "Sunday Morning", artist: "Maroon 5", rotulo: "Beginner" },
    ],
  },
  E7: {
    usos: 128,
    extenso: "E dominant seventh",
    forma:
      "E with the index lifted off the G string, so it rings open. The easiest seventh on the guitar: you do not add a finger, you remove one.",
    companheiros: [
      { nome: "A", n: 113, nota: "E7 pulls to A — the 5 of the key of A" },
      { nome: "G", n: 97, nota: "E7–G is a blues turn" },
      { nome: "E", n: 93, nota: "the plain chord; the seventh is one finger fewer" },
      { nome: "D", n: 88, nota: "E7–D is the rock vamp" },
      { nome: "C", n: 70, nota: "a borrowed dominant in C" },
    ],
    progressao: { graus: "E – A – E7", exemplo: "Helter Skelter", onde: "The Beatles" },
    substituto:
      "Need plain E? Put the index back on the 1st fret of the G string. That is the only difference between the two.",
    faceis: [
      { song: "Helter Skelter", artist: "The Beatles", rotulo: "Beginner" },
      { song: "I'm So Lonesome I Could Cry", artist: "Hank Williams", rotulo: "Beginner" },
      { song: "Sweet Surrender", artist: "John Denver", rotulo: "Beginner" },
    ],
  },
};

/** Devolve o conteúdo escrito para o acorde, ou null se não houver. */
export function conteudoDoAcorde(chord: string): AcordeConteudo | null {
  return ACORDES[chord] ?? null;
}
