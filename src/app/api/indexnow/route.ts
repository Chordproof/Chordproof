import { NextRequest, NextResponse } from "next/server";
import { SITE_URL } from "@/lib/seo";

/**
 * POST /api/indexnow
 *
 * Avisa os buscadores que participam do IndexNow (Bing, Yandex, Seznam e, pela
 * infraestrutura deles, o que alimenta as respostas do ChatGPT e do Copilot) que
 * as URLs abaixo mudaram. É gratuito e responde em horas, em vez de semanas — o
 * Google continua entrando pelo sitemap, mas o gargalo medido do site é
 * justamente rastreamento.
 *
 * PROTOCOLO (conferido em indexnow.org/documentation, 28/11):
 *   POST https://api.indexnow.org/indexnow
 *   { "host": "...", "key": "...", "urlList": [...] }
 *   até 10.000 URLs por requisição; 200 = recebido (não significa indexado).
 *
 * A CHAVE é pública por definição: ela existe para o buscador conferir que quem
 * publica o arquivo `/{chave}.txt` na raiz controla o domínio. Não é segredo e
 * não dá acesso a nada.
 *
 * PROTEÇÃO: o endpoint aceita POST sem sessão (precisa, para automação), então
 * recusa qualquer URL de host diferente do nosso. Sem isso, viraria um "avisa o
 * buscador" de terceiros usando nosso domínio — abuso fácil.
 */

const CHAVE = "ffb1def9f2cdc93a14d394c3c3b27d4b";

/** Só as URLs do próprio site entram. Compara o host com o canônico. */
function ehNosso(url: string): boolean {
  try {
    const u = new URL(url);
    const base = new URL(SITE_URL);
    return u.protocol === "https:" && u.hostname === base.hostname;
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  let corpo: unknown;
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ ok: false, erro: "JSON inválido" }, { status: 400 });
  }

  const lista = (corpo as { urls?: unknown })?.urls;
  if (!Array.isArray(lista) || lista.length === 0) {
    return NextResponse.json({ ok: false, erro: "envie { urls: [...] }" }, { status: 400 });
  }
  if (lista.length > 10000) {
    return NextResponse.json({ ok: false, erro: "máximo de 10.000 URLs por envio" }, { status: 400 });
  }

  const urls = lista.filter((u): u is string => typeof u === "string" && ehNosso(u));
  const rejeitadas = lista.length - urls.length;
  if (urls.length === 0) {
    return NextResponse.json(
      { ok: false, erro: "nenhuma URL pertence a " + new URL(SITE_URL).hostname, rejeitadas },
      { status: 400 }
    );
  }

  try {
    const r = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: new URL(SITE_URL).hostname,
        key: CHAVE,
        keyLocation: `${SITE_URL}/${CHAVE}.txt`,
        urlList: urls,
      }),
    });

    /**
     * O IndexNow responde 200 quando aceitou e 202 quando aceitou com validação
     * pendente. 4xx costuma ser chave não encontrada (o arquivo `{chave}.txt`
     * não está acessível) — devolver o status real evita relatório dizendo
     * "enviado" quando o buscador recusou.
     */
    return NextResponse.json({
      ok: r.status === 200 || r.status === 202,
      status: r.status,
      enviadas: urls.length,
      rejeitadas,
      resposta: (await r.text()).slice(0, 300),
    });
  } catch (e: unknown) {
    return NextResponse.json(
      { ok: false, erro: "falha ao chamar o IndexNow: " + (e as Error)?.message },
      { status: 502 }
    );
  }
}

/** GET devolve a chave em uso, para o script de envio e para conferência. */
export async function GET() {
  return NextResponse.json({
    chave: CHAVE,
    arquivoDeVerificacao: `${SITE_URL}/${CHAVE}.txt`,
    endpoint: "https://api.indexnow.org/indexnow",
    comoUsar: 'POST /api/indexnow  { "urls": ["https://chordproof.com/..."] }',
  });
}
