import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * 301 DAS URLs SUJAS PARA AS CANÔNICAS — /chord/* e /genre/*
 *
 * O PROBLEMA (medido no Search Console em 15/12)
 * Entre 20/11 e 13/12 apareceram 67 URLs antigas com `%2F` e `%20` somando 844
 * impressões, e as versões limpas equivalentes NÃO apareciam:
 *
 *   /chord/d%2Fe            33 imp · pos 23,9   |  /chord/d~e          não aparecia
 *   /chord/g%2Fb            30 imp · pos 58,1   |  /chord/g~b          não aparecia
 *   /genre/Heartland%20Rock 29 imp · pos 17,7   |  /genre/heartland-rock   5 imp
 *   /chord/d7%2Ff-          24 imp · pos 22,2   |  /chord/d7~f-        não aparecia
 *
 * As duas versões respondiam 200 com o MESMO conteúdo, e a suja já apontava
 * `canonical` para a limpa. Mesmo assim o Google escolhia a suja — porque o
 * canonical é uma SUGESTÃO e a suja é que tem o histórico (existe desde antes
 * da mudança de slug em 12/11). Sugerir não estava funcionando.
 *
 * A CORREÇÃO
 * O 301 não sugere: ele TRANSFERE o histórico da suja para a limpa, que é a
 * que está no sitemap. É a diferença entre pedir e obrigar.
 *
 * ⚠ NÃO É URL SUJA: `/chord/g~a`. O `~` é o separador canônico da barra desde
 * 03/12 e está no sitemap. Tratar `~` como sujeira criaria um redirect que
 * aponta para si mesmo — loop. Por isso a comparação é contra o slug
 * canônico, nunca contra uma lista de caracteres "proibidos".
 *
 * AS REGRAS ABAIXO SÃO AS MESMAS DE:
 *   - `slugOf()`   em src/app/chord/[name]/page.tsx
 *   - `slug()`     em src/app/genre/[genre]/page.tsx
 *   - `sitemap.ts` (url de /chord)
 * Se uma delas mudar, esta tem de mudar junto — senão o sitemap, o canonical e
 * o redirect passam a discordar e o Google recebe três instruções diferentes.
 */

/** Decodifica sem quebrar com `%` solto. */
function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/** Igual a `slugOf()` da página de acorde: minúsculas, `#` → `-`, `/` → `~`. */
function chordSlug(chord: string): string {
  return chord.trim().toLowerCase().replace(/#/g, "-").replace(/\//g, "~");
}

/** Igual a `slug()` da página de gênero: minúsculas, barra e espaço → hífen. */
function genreSlug(g: string): string {
  return g
    .trim()
    .toLowerCase()
    .replace(/\s*\/\s*/g, "-")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * SLUGS DUPLICADOS NO BANCO — o mesmo par (artista, música) com dois slugs.
 *
 * Medido em 15/12 (`tabs`, agrupando por artista + música sem pontuação):
 * dois pares aparecem DUAS vezes, com as duas versões indexáveis e canônicas
 * para si mesmas — competindo entre si pelo mesmo termo de busca:
 *
 *   taylor-swift/me  ×  taylor-swift/me-                       (conteúdo IDÊNTICO)
 *   bob-dylan/don-t-think-twice-it-s-all-right                 (8.800 chars)
 *   bob-dylan/dont-think-twice-its-all-right                   (4.323 chars)
 *
 * O DESTINO É A LINHA MAIS ANTIGA, não a mais completa — de propósito:
 * a mais antiga (13/10 e 14/10) é a que tem mais chance de já estar indexada,
 * e um 301 transfere histórico; redirecionar para a mais nova perderia o que
 * já foi construído. No caso do Bob Dylan a diferença de conteúdo é real e
 * fica registrada como pendência editorial separada — mesclar as duas cifras
 * é trabalho de conteúdo, não de roteamento.
 *
 * `taylor-swift/cruel-summer` × `cruel-summer-pop` NÃO entra aqui: a segunda
 * já responde com canonical para a primeira, e os títulos diferem (uma pode
 * ser versão de outro álbum). Confirmar antes de redirecionar.
 *
 * PARA ADICIONAR: conferir no banco qual é a mais antiga
 * (`select id, created_at from tabs where slug_artist=... and slug_song in (...)`).
 */
const SLUG_DUPLICADO: Record<string, string> = {
  "taylor-swift/me-": "taylor-swift/me",
  "bob-dylan/dont-think-twice-its-all-right": "bob-dylan/don-t-think-twice-it-s-all-right",
};

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  const chord = pathname.match(/^\/chord\/([^/]+)\/?$/);
  if (chord) {
    const raw = chord[1];
    const want = chordSlug(safeDecode(raw));
    // Vazio ou absurdo: deixa a página responder o que ela responde hoje
    // (404 via notFound). Redirect não é lugar de inventar destino.
    if (want && want.length <= 40 && want !== raw) {
      return NextResponse.redirect(
        new URL(`/chord/${want}${search}`, req.url),
        301
      );
    }
    return NextResponse.next();
  }

  const genre = pathname.match(/^\/genre\/([^/]+)\/?$/);
  if (genre) {
    const raw = genre[1];
    // `+` no caminho é lido como espaço pela página (`decodificar`), então a
    // canônica tem de fazer o mesmo — senão /genre/heartland+rock ficaria fora.
    const want = genreSlug(safeDecode(raw.replace(/\+/g, " ")));
    if (want && want !== raw) {
      return NextResponse.redirect(
        new URL(`/genre/${want}${search}`, req.url),
        301
      );
    }
    return NextResponse.next();
  }

  const tab = pathname.match(/^\/tab\/([^/]+)\/([^/]+)\/?$/);
  if (tab) {
    const chave = `${tab[1]}/${tab[2]}`;
    const destino = SLUG_DUPLICADO[chave];
    if (destino) {
      // Já está no destino? Segue (proteção contra loop, embora o mapa não
      // possa produzir isso: nenhum destino é chave de si mesmo).
      return NextResponse.redirect(new URL(`/tab/${destino}${search}`, req.url), 301);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

/**
 * Só estas rotas. Rodar o middleware em tudo (inclusive assets e /_next) custa
 * latência em cada requisição e atrapalha o cache do service worker.
 *
 * `/tab/:path*` entrou em 15/12 só para os slugs duplicados (ver
 * SLUG_DUPLICADO). A rota não faz parte do service worker de cifras, então
 * não há cache a atrapalhar aqui.
 */
export const config = {
  matcher: ["/chord/:path*", "/genre/:path*", "/tab/:path*"],
};
