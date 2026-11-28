import { SITE_URL } from "@/lib/seo";

/**
 * robots.txt
 *
 * `llms.txt` não é lido por robô nenhum — é um arquivo para MODELOS de
 * linguagem, que o buscam quando querem entender o site (convenção proposta em
 * 2024, sem rastreador automático). Deixá-lo declarado aqui é documentação, não
 * indexação: não esperar efeito por isso.
 *
 * O que realmente move o rastreamento é o sitemap e o IndexNow (/api/indexnow).
 */
export default function robots() {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: "*", disallow: ["/signin", "/account"] },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
