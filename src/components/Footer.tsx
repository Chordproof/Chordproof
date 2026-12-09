import Link from "next/link";

/**
 * RODAPÉ — as páginas legais passaram a ser ALCANÇÁVEIS (corrigido 07/12).
 *
 * O QUE ESTAVA ERRADO: /privacy e /terms existiam desde 16/11, com conteúdo
 * real (477 e 414 palavras), e NENHUMA página do site linkava para elas.
 * Medido: procurei `href="/privacy"` e `href="/terms"` na home, em /legal e em
 * /about — zero ocorrências. Eram páginas órfãs.
 *
 * POR QUE ISSO CUSTA DINHEIRO: o revisor do AdSense e o do Google OAuth abrem
 * justamente a política de privacidade e os termos. Uma página que só existe
 * se você digitar a URL é, para o robô que decide aprovação, uma página que
 * não existe.
 *
 * /contact e /dmca entraram em 07/12: as duas respondiam 404. Contact é onde o
 * revisor procura; DMCA é o que sustenta o safe harbor do §512 para um site que
 * publica cifra de obra de terceiro.
 *
 * DECISÃO DE ARQUITETURA: "Privacy" e "Terms" como links separados, e "Legal"
 * continua levando à página que reúne os dois. Não removi /legal porque ela já
 * está indexada e recebe visitas; mas agora cada documento tem seu endereço
 * próprio no rodapé, que é onde as pessoas procuram.
 */
export default function Footer() {
  return (
    <footer className="border-t border-[var(--c-hairline)] mt-20">
      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-12 py-10 md:py-14">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col items-center md:items-start gap-1">
            <p className="text-[var(--c-text)] font-display font-bold tracking-tight">ChordProof</p>
            <p className="text-brand-muted text-xs">
              © {new Date().getFullYear()} ChordProof. All rights reserved.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-brand-muted">
            <Link href="/about" className="hover:text-[var(--c-text)] transition-colors duration-200">About</Link>
            <Link href="/privacy" className="hover:text-[var(--c-text)] transition-colors duration-200">Privacy</Link>
            <Link href="/terms" className="hover:text-[var(--c-text)] transition-colors duration-200">Terms</Link>
            <Link href="/dmca" className="hover:text-[var(--c-text)] transition-colors duration-200">DMCA</Link>
            <Link href="/legal" className="hover:text-[var(--c-text)] transition-colors duration-200">Legal</Link>
            <Link href="/learn" className="hover:text-[var(--c-text)] transition-colors duration-200">Learn</Link>
            <Link href="/browse" className="hover:text-[var(--c-text)] transition-colors duration-200">Browse</Link>
            <Link href="/request" className="hover:text-[var(--c-text)] transition-colors duration-200">Request</Link>
            <Link href="/contact" className="hover:text-[var(--c-text)] transition-colors duration-200">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
