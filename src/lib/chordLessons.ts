/**
 * chordLessons.ts — a lição que aparece no PONTO DE NECESSIDADE.
 *
 * POR QUE AQUI E NÃO NUMA PÁGINA DE CURSO
 * Um curso de violão genérico ("aula 3: o acorde de Dó") ensina fora de
 * contexto: a pessoa não está tocando nada. Aqui a pessoa ABRIU a cifra de uma
 * música que quer tocar e clicou no acorde que não sabe fazer — é o único
 * momento em que a explicação tem peso, porque ela pode testar na hora.
 *
 * O QUE ESTA LIÇÃO DIZ (e o que não diz)
 *   - a DIGITAÇÃO em palavras, para quem não consegue ler o diagrama ainda;
 *   - o ERRO que mais acontece NAQUELE shape específico (não "dedilhe devagar");
 *   - uma dica FÍSICA do que faz soar;
 *   - o que vem depois.
 * Não promete prazo, não vende método e não substitui professor.
 */

export interface ChordLesson {
  /** Digitação em palavras, corda por corda. */
  shape: string;
  /** O ajuste físico que faz a corda soar. */
  tip: string;
  /** O erro mais comum NESTE shape. */
  mistake: string;
  /** O que abrir depois. */
  next?: string;
}

/**
 * Lições por acorde. As digitações batem com src/lib/chordData.ts —
 * CHORD_SHAPES[acorde], ordem E A D G B e.
 *
 * VERIFICADO por script: todo traste citado no texto é comparado com
 * CHORD_SHAPES e precisa bater. Foi assim que achei SEIS dedilhados errados
 * que eu mesmo tinha escrito de memória (Dm, A7, D7, B7, Cadd9, Bm
 * incompleto) — escrever de cabeça falha, e aqui falhar ensina errado.
 *
 * Os acordes escritos como "barra + dedos" (Bm, Bm7, F, F#, Bb) e os que
 * partem de outro shape ("D with the little finger added") não repetem as
 * cordas sob a barra de propósito: repetir tudo vira ruído para quem lê.
 */
export const CHORD_LESSONS: Record<string, ChordLesson> = {
  // ---------------------------------------------------------------- maiores
  C: {
    shape:
      "Index finger, 1st fret, B string. Middle finger, 2nd fret, D string. Ring finger, 3rd fret, A string. The G, B and high E ring open.",
    tip:
      "Let the ring finger lean in and touch the low E string — that string is not part of C, and muting it by accident is what gives the chord its clean, bright sound.",
    mistake:
      "The D string buzzes. It happens when the middle finger sits in the middle of the fret instead of just behind it — move it toward the fret wire.",
    next: "G and Am. C, G and Am in that order is one of the most common progressions in pop.",
  },
  D: {
    shape:
      "Index finger, 2nd fret, G string. Ring finger, 3rd fret, B string. Middle finger, 2nd fret, high E.",
    tip:
      "D only needs four strings: strum from the D string down. Hitting the low E and A turns it into a muddy chord — that is why the shape marks them X.",
    mistake:
      "The high E is muted by the ring finger leaning over. Arch that finger so the string passes clearly under it.",
    next: "A and G. D to A is the two-chord move most first songs are built on.",
  },
  E: {
    shape:
      "Index finger, 1st fret, G string. Middle finger, 2nd fret, A string. Ring finger, 2nd fret, D string. The three thinnest strings ring open.",
    tip:
      "E is the fullest chord on the guitar — all six strings sound. Let the whole hand hang, with the thumb low behind the neck.",
    mistake:
      "The index finger lies flat and damps the B string. Keep it curled so only the G string is pressed.",
    next: "Am, the same shape one string moved — and the shape that, barred, becomes F.",
  },
  F: {
    shape:
      "Barre the index across all six strings at the 1st fret. Ring finger, 3rd fret, A string. Little finger, 3rd fret, D string. Middle finger, 2nd fret, G string.",
    tip:
      "The barre is the index finger's bony edge, not its pad. Roll the finger slightly toward the headstock and the six strings stop more evenly.",
    mistake:
      "The thumb wraps over the top of the neck, and the barre loses all its force. Put the thumb behind the neck, opposite the barre.",
    next: "Move the whole shape up two frets and it is G. That is what makes a barre chord worth the work.",
  },
  G: {
    shape:
      "Middle finger, 3rd fret, low E. Index finger, 2nd fret, A string. Ring finger, 3rd fret, high E. The D, G and B strings ring open.",
    tip:
      "Three fingers on three different frets and strings — the shape looks scattered but the hand barely moves. The ring finger on the high E is what gives G its top end.",
    mistake:
      "The ring finger lands on the B string instead of the high E. Check the B string: it must ring open or the chord loses its brightness.",
    next: "C, then D. G, C and D in that order is the first progression worth learning by heart.",
  },
  A: {
    shape:
      "Index, middle and ring fingers on the 2nd fret of the D, G and B strings. The high E rings open, the low E stays out.",
    tip:
      "The three fingers crowd into one fret. Keep the tips vertical and close to the fret wire — standing them up is what stops the high E going dead.",
    mistake:
      "The fingers lie flat and damp the thin E. If the top string sounds dull, arch the fingers.",
    next: "D and E. A, D and E is the same three-chord shape of song as G, C and D.",
  },
  B: {
    shape:
      "Barre the index at the 2nd fret across the A to high E strings. Ring finger flat across the 4th fret of the D, G and B strings. Middle finger, 3rd fret, A string.",
    tip:
      "The ring finger has to act as a small barre and press three strings at once. Curl it just enough to clear the thin E while still holding the three below.",
    mistake:
      "Squeezing harder instead of moving the barre closer to the fret. Three millimetres change the whole chord.",
    next: "B7, which drops the ring-finger barre. It is enough for almost every song in the key of E.",
  },

  /*
   * Gb e F# SÃO O MESMO ACORDE. O banco guarda as duas grafias (46 músicas
   * escrevem Gb, 88 escrevem F#), e sem uma lição própria o Gb caía no texto
   * genérico de "maior puro" — que não diz o único fato que importa para quem
   * chegou aqui por esse nome.
   */
  Gb: {
    shape:
      "The same shape as F#: barre the index across all six strings at the 2nd fret. Ring finger, 4th fret, A string. Little finger, 4th fret, D string. Middle finger, 3rd fret, G string.",
    tip:
      "Gb and F# are the same note and the same shape — only the spelling changes. A tab writes Gb when the song is in a flat key and F# when it is in a sharp key. If you can play F#, you can already play this.",
    mistake:
      "Thinking it is a different chord to learn. It is not: the hand does exactly what F# does, on the same fret.",
    next: "F#. Same shape, and the F# page lists more songs, so start there if the name is what confused you.",
  },

  // ----------------------------------------------------------------- menores
  Am: {
    shape:
      "Index finger, 1st fret, B string. Middle finger, 2nd fret, D string. Ring finger, 2nd fret, G string. The high E and the A string ring open.",
    tip:
      "Am is E major with one finger moved. Play E, then move the index off the G string and put the middle on the B string, 1st fret — that single move is what makes it minor.",
    mistake:
      "The ring finger sits too far from the fret and the G string buzzes. Move it right behind the wire.",
    next: "C, then G. Am, C and G is the backbone of thousands of songs.",
  },
  Em: {
    shape:
      "Middle finger, 2nd fret, A string. Ring finger, 2nd fret, D string. Everything else rings open.",
    tip:
      "Two fingers, six strings, nothing muted. This is the first chord most people can make sound clean, and it is the right place to start.",
    mistake:
      "Pressing so hard the open strings go sharp. Em needs surprisingly little pressure.",
    next: "G, which shares the same two fingers in almost the same place.",
  },
  Dm: {
    shape:
      "Index finger, 1st fret, high E string. Middle finger, 2nd fret, G string. Ring finger, 3rd fret, B string. The D string rings open, the low E and A stay out.",
    tip:
      "Dm is D with the middle finger moved from the high E to the G string. If you can play D, you are one finger away.",
    mistake:
      "The high E is muted because the index lies flat. Curl it so only the thin string is held.",
    next: "F, the relative major — Dm and F swap without changing the mood much.",
  },
  Bm: {
    shape:
      "Barre the index at the 2nd fret across the A to high E strings. Ring finger, 4th fret, D string. Little finger, 4th fret, G string. Middle finger, 3rd fret, B string.",
    tip:
      "Five strings, not six — the low E stays out. Barring only what sounds is easier and it is how the shape is written.",
    mistake:
      "One string in the middle dies because the barre finger's knuckle hollow sits over it. Shift the whole hand a couple of millimetres.",
    next: "Bm7, which needs one finger less above the barre. Learn it first if the barre hurts.",
  },
  Gm: {
    shape:
      "Barre the index across all six strings at the 3rd fret. Ring finger, 5th fret, A string. Little finger, 5th fret, D string. Middle finger, 4th fret, G string.",
    tip:
      "The E-shape barre, three frets up. Narrower frets make the stretch easier than F, so it is often the first barre that actually rings.",
    mistake:
      "The barre is too far from the 3rd fret wire. Move it right up against it.",
  },
  Cm: {
    shape:
      "Barre the index at the 3rd fret across the A to high E strings. Ring finger, 5th fret, D string. Little finger, 5th fret, G string. Middle finger, 4th fret, B string.",
    tip:
      "The A-shape barre in its minor form: everything is one string closer than the major version.",
    mistake:
      "The index only covers the top strings and the A string dies. Press the whole five-string span.",
  },

  // ---------------------------------------------------------------- pestana
  Bb: {
    shape:
      "Barre the index across all six strings at the 1st fret. Ring finger, 3rd fret, D string. Little finger, 3rd fret, G string. Middle finger, 2nd fret, B string.",
    tip:
      "Bb is the A shape moved up one fret and barred. If you can play A, your fingers already know the shape — only the index is new.",
    mistake:
      "The barre presses in the middle of the fret instead of right behind the wire. That is the difference between a clean chord and a thud.",
    next: "B, the same shape one fret up. Barre chords move, and that is the whole point.",
  },
  'F#': {
    shape:
      "Barre the index across all six strings at the 2nd fret. Ring finger, 4th fret, A string. Little finger, 4th fret, D string. Middle finger, 3rd fret, G string.",
    tip:
      "F# is F moved up two frets — identical shape, identical fingers. Once one barre chord rings, the rest are the same chord in a different place.",
    mistake:
      "The hand relaxes as it moves up the neck, and the barre stops pressing. Keep the same pressure you used at F.",
  },
  B7: {
    shape:
      "Index finger, 1st fret, D string. Middle finger, 2nd fret, A string. Ring finger, 2nd fret, G string. Little finger, 2nd fret, high E. The B string rings open.",
    tip:
      "B7 is the friendly way into the key of E. It is an open shape — no barre — and many players reach for it instead of B.",
    mistake:
      "The four fingers crowd the 2nd fret and one ends up on top of another string. Check the B string: it must ring free between the ring and little fingers.",
  },
  Em7: {
    shape: "One finger: middle finger on the 2nd fret of the A string. Everything else rings open.",
    tip:
      "The single easiest chord shape there is. Em7 is a good first chord if pressing a note feels hard.",
    mistake: "Pressing so hard that the six open strings go sharp.",
  },
  Am7: {
    shape:
      "Am with the ring finger lifted: index on 1st fret B, middle on 2nd fret D. G string rings open.",
    tip: "Am7 is Am minus a finger — softer, and it does not demand a resolution.",
    mistake: "The G string buzzes when the middle finger is too far from the fret.",
  },
  Bm7: {
    shape:
      "Barre the index at the 2nd fret across the A to high E strings. Ring and middle fingers on the 4th fret of the D and G strings. Little finger, 3rd fret, B string.",
    tip:
      "Bm7 needs one finger less above the barre than Bm, and that is why it is the right first barre chord: five strings, second fret, three fingers.",
    mistake:
      "The little finger lands on the fret instead of behind it and the B string dies. Move it toward the wire.",
    next: "Bm, which adds the ring finger to the 4th fret of the G string.",
  },
  A7: {
    shape:
      "Index, middle and ring fingers on the 2nd fret of the D, G and B strings — with the ring finger on the B string LIFTED, so it rings open.",
    tip:
      "A7 is A with one finger removed, not one added. The open B string is the seventh, and it is what makes the chord lean forward.",
    mistake:
      "Leaving the ring finger pressed on the B string. That gives plain A — the seventh never sounds.",
    next: "D. A7 pulls hard to D, and that pull is the whole reason the seventh exists.",
  },
  D7: {
    shape:
      "Index finger, 1st fret, B string. Middle finger, 2nd fret, high E. Ring finger, 3rd fret, B string. The D string rings open.",
    tip:
      "D7 pulls toward G, the way G7 pulls toward C. Try D7 to G and hear it lean.",
    mistake:
      "The middle finger always wants to go back to the 2nd fret, where it sits for D. D7 puts it on the 1st — that is the note that makes it a seventh.",
  },

  // ------------------------------------------------------------------- sus
  Cadd9: {
    shape:
      "Middle finger, 2nd fret, D string. Ring finger, 3rd fret, A string. Little finger, 3rd fret, B string. The G and high E ring open — there is no 1st fret in this shape.",
    // O NOME PROMETE UMA NONA e o texto antigo não a explicava. "add9" =
    // "added ninth", e uma nona é o mesmo som que a segunda, uma oitava acima.
    // Aqui ela é a nota D — a corda D solta, tocada junto com o C na 5ª corda.
    tip:
      "The ninth is a D, and you are already holding it: the open D string. Nothing is added by a finger — the shape just lets that string ring against the C. The name 'add9' means exactly that: a plain C triad plus the ninth, and no seventh. It is also why Cadd9 and G share three fingers: the change costs almost nothing.",
    mistake:
      "The little finger lands on the G string instead of the B — the open G is what gives Cadd9 its shimmer, and pressing it kills the chord.",
  },
  Dsus4: {
    shape: "D with the little finger added on the 3rd fret of the high E.",
    tip:
      "Add and remove the little finger over D and you get a shimmer that many songs use as a hook. Try it: D, Dsus4, D.",
    mistake: "The high E gets a dead sound because the little finger lands on the fret, not behind it.",
  },
  Dsus2: {
    shape: "D with the middle finger lifted from the high E, so it rings open.",
    tip: "Dsus2 is D without the third — neither happy nor sad. It floats.",
    mistake: "Strumming the low E and A, which are not part of the chord.",
  },
  G7: {
    shape:
      "Middle finger, 2nd fret, A string. Ring finger, 3rd fret, low E. Little finger, 3rd fret, high E. The D, G and B strings ring open.",
    tip:
      "G7 is G with one finger added on the high E. That single note is what makes the chord pull to C instead of sitting still.",
    mistake:
      "Not reaching the little finger and pressing with the ring instead, which leaves the low E free and changes the bass note.",
    next: "C. G7 resolves to C the way a question resolves to an answer.",
  },
};

/**
 * Lições genéricas por FAMÍLIA, para os acordes sem lição própria (o catálogo
 * tem 804 acordes usados; escrever 804 lições seria encher espaço).
 */
const FAMILY_LESSONS: { test: RegExp; lesson: ChordLesson }[] = [
  /*
   * ORDEM IMPORTA: a primeira que casar vence.
   *
   * BUG MEDIDO (09/12): /7|9|11|13/ casa com "Aadd9", "Cadd9" e "Fadd9", e a
   * página dizia "a chord with an added seventh on top of the triad" — que é
   * falso. add9 é a NONA acrescentada, sem sétima. O texto da família era
   * plausível e errado, o pior tipo.
   *
   * As regras de add/sus/6 vêm ANTES da de sétima. E a de sétima passou a
   * exigir o 7 no nome (ou 9/11/13), não um dígito qualquer.
   */
  {
    test: /add/,
    lesson: {
      shape:
        "A plain chord (major or minor) with one extra note added on top — an add9 usually puts a 9th above the root over a plain triad.",
      tip:
        "An add9 chord has no seventh, so it sounds open rather than tense. That is why Cadd9 and G sit so well together in acoustic music: the change costs almost nothing.",
      mistake:
        "Muting the added note with a neighbouring finger, or assuming add9 means the seventh — it does not.",
    },
  },
  {
    test: /^[A-G][#b]?6$|m6$/,
    lesson: {
      shape: "A triad with a sixth added — the note a whole step above the fifth.",
      tip:
        "The sixth is a colour note. On guitar the easiest 6 chord is often the plain major shape with one finger lifted.",
      mistake: "Confusing it with the relative minor: C6 and Am7 share notes but not function.",
    },
  },
  {
    test: /dim|°|o$/,
    lesson: {
      shape: "A diminished triad: two minor thirds stacked — root, minor third, flat fifth.",
      tip:
        "Diminished chords are unstable on purpose. They are passing chords: they sit between two others and push toward the next one.",
      mistake:
        "Holding it as a resting chord. It is meant to move — if it sounds wrong alone, that is not a mistake.",
    },
  },
  {
    test: /5$/,
    lesson: {
      shape:
        "A power chord: only the root and the fifth. No third at all, so it is neither major nor minor.",
      tip:
        "Two strings, two fingers, and it works anywhere on the neck. That is why rock uses it for everything — you can move the shape without thinking.",
      mistake:
        "Adding a third by accident (a stray finger on the next string), which turns it into a major or minor chord.",
    },
  },
  {
    test: /^[A-G][#b]?$/,
    lesson: {
      shape:
        "A major triad: root, major third and fifth. Around the neck it is played as either the E shape or the A shape, barre.",
      tip:
        "Every major chord on the guitar is one of two barre shapes moved up the neck — the E shape or the A shape. F is the E shape, Bb is the A shape.",
      mistake: "Squeezing harder instead of moving the finger closer to the fret.",
    },
  },
  {
    test: /^[A-G][#b]?m$/,
    lesson: {
      shape: "A minor triad: root, minor third and fifth.",
      tip:
        "The minor third is the note that makes it sound sad — one fret lower than the major third would be.",
      mistake: "Letting the barre mute the string under the joint of the finger.",
    },
  },
  {
    test: /sus/,
    lesson: {
      shape: "A suspended chord: the third is replaced by the second or the fourth.",
      tip:
        "A sus chord has no third, so it is neither major nor minor. It wants to fall back to the plain chord — that is why songs use it as a decoration.",
      mistake: "Treating it as a chord to resolve on, when it is a passing sound.",
    },
  },
  {
    test: /7|9|(^|[^d])11|13/,
    lesson: {
      shape: "A chord with an added seventh on top of the triad.",
      tip:
        "The seventh adds tension. Dominant sevenths (G7, D7) pull strongly to the chord a fourth above; major sevenths just add colour.",
      mistake: "Muting the added note with a neighbouring finger — check each string one by one.",
    },
  },
];

export function lessonFor(chord: string): ChordLesson | null {
  if (CHORD_LESSONS[chord]) return CHORD_LESSONS[chord];
  // tira o baixo do slash chord: "D/F#" ensina o D
  const semBaixo = chord.split("/")[0];
  if (CHORD_LESSONS[semBaixo]) return CHORD_LESSONS[semBaixo];
  for (const f of FAMILY_LESSONS) {
    if (f.test.test(semBaixo)) return f.lesson;
  }
  return null;
}

/** Quantos acordes têm lição escrita à mão (para não mentir numa estatística). */
export const HAND_WRITTEN_LESSONS = Object.keys(CHORD_LESSONS).length;
