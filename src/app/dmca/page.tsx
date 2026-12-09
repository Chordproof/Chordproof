import Link from "next/link";
import type { Metadata } from "next";
import { ShieldAlert, Scale, FileWarning, Mail, RotateCcw } from "lucide-react";

/**
 * /dmca (criado 07/12; corrigido no mesmo dia).
 *
 * POR QUE ESTA PÁGINA EXISTE: ela respondia 404. O ChordProof publica cifra
 * (harmonia e estrutura) de obra musical de terceiro — é o tipo de site que
 * recebe notificação de detentor de direito. Sem uma política DMCA publicada e
 * um agente designado, o site não tem como invocar o safe harbor da
 * 17 U.S.C. §512 e responde direto pela infringência que um usuário publicou.
 *
 * CORREÇÃO IMPORTANTE (medida antes de publicar a 1ª versão): eu havia escrito
 * "We do not publish complete song lyrics". ISSO ERA FALSO. Medi no banco:
 *
 *   total de cifras ................................ 1.166
 *   com linha de prosa longa (sinal de letra) ...... 1.163
 *   "I was scared of dentists" in Riptide .......... sim
 *   "Is this the real life" in Bohemian Rhapsody ... sim
 *   "Today is gonna be the day" in Wonderwall ...... sim
 *
 * Ou seja: o catálogo é cifra COM letra, no padrão de Cifra Club e Ultimate
 * Guitar. Manter a frase seria declarar coisa falsa numa página cujo único
 * propósito é ser levada a sério por quem manda notificação — e, para efeito
 * da §512(f), uma declaração falsa é justamente o que gera responsabilidade.
 *
 * A frase correta é a que descreve o que o site realmente faz e no que ele se
 * apoia: cifra com letra, uso educacional, e remoção a pedido. Quem decide o
 * destino de cada obra é o titular, pela notificação.
 *
 * O QUE ESTA PÁGINA NÃO FAZ: ela não registra o agente. O registro é feito no
 * U.S. Copyright Office (sistema online, taxa de US$ 6) e é uma ação do dono,
 * com os dados dele. Enquanto não houver registro, esta página é a política
 * publicada, mas o safe harbor fica incompleto.
 *
 * NÃO SOU ADVOGADO. Este texto segue a lei em inglês, que é a que vale para o
 * público do site (EUA). Antes de depender dele, vale uma revisão de advogado.
 */

export const metadata: Metadata = {
  title: "DMCA and copyright — ChordProof",
  description:
    "How to send a copyright notice to ChordProof, what a valid notice must contain under 17 U.S.C. §512, and how to file a counter-notice.",
  alternates: { canonical: "/dmca" },
};

const REQUISITOS = [
  "Your physical or electronic signature.",
  "Identification of the copyrighted work you say is infringed — or, if one notice covers several works on this site, a representative list of them.",
  "Identification of the material you want removed, with enough detail for us to find it. A full URL is the fastest way — it is what we search for.",
  "Information that lets us reach you: address, telephone number and an e-mail address if you have one.",
  "A statement that you have a good faith belief that the use is not authorized by the copyright owner, its agent, or the law.",
  "A statement that the information in your notice is accurate, and — under penalty of perjury — that you are the copyright owner or authorized to act for them.",
];

export default function DmcaPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="space-y-3">
        <h1 className="text-4xl font-bold">DMCA and copyright</h1>
        <p className="text-brand-muted text-sm">Last updated: December 8, 2026</p>
      </div>

      {/* O que o site publica — transparência antes do procedimento. */}
      <section className="bg-brand-card rounded-3xl p-8 border border-[var(--c-hairline)] space-y-4 text-sm leading-relaxed">
        <h2 className="font-bold text-base flex items-center gap-2">
          <Scale size={18} className="text-brand-gold" /> What ChordProof publishes
        </h2>
        <p className="text-brand-muted">
          Chord charts: chord names, progressions, song structure, capo position,
          tuning and rhythmic patterns — the harmony and the form of a song, the
          part a musician plays from.
        </p>
        <p className="text-brand-muted">
          <strong className="text-[var(--c-text)]">
            Many charts also carry the words of the song, aligned to the chords.
          </strong>{" "}
          We do not claim a blanket right to do so. Chord charts with lyrics are
          published here on the basis of educational, study-oriented use, in the
          same form the rest of the web has published them for decades — and
          because an arrangement nobody can sing along to teaches very little.
        </p>
        <p className="text-brand-muted">
          If you hold rights in a work and want it changed, credited differently
          or removed, you do not have to argue the point with us first. Send the
          notice below and we act on it. We do not require you to prove your case
          before we remove the material.
        </p>
      </section>

      {/* Agente designado */}
      <section className="bg-brand-card rounded-3xl p-8 border border-[var(--c-hairline)] space-y-4 text-sm leading-relaxed">
        <h2 className="font-bold text-base flex items-center gap-2">
          <ShieldAlert size={18} className="text-brand-gold" /> Where to send a notice
        </h2>
        <p className="text-brand-muted">
          Send copyright notices to the designated agent for ChordProof:
        </p>
        <div className="rounded-xl border border-[var(--c-hairline)] bg-[var(--c-overlay-soft)] p-5 space-y-1">
          <p className="font-bold">Copyright Agent — ChordProof</p>
          <p className="text-brand-muted">
            E-mail:{" "}
            <a
              href="mailto:contact@chordproof.com?subject=DMCA%20notice"
              className="text-brand-gold font-semibold hover:underline"
            >
              contact@chordproof.com
            </a>
          </p>
          <p className="text-brand-muted">
            Subject line: <span className="font-mono text-xs">DMCA notice</span>
          </p>
          <p className="text-brand-muted">
            Postal address: available on request — write to the e-mail above and
            we will send it.
          </p>
        </div>
        <p className="text-brand-muted">
          A postal address is one of the details a formal notice asks for. We do
          not publish a home address on the open internet; we give it to anyone
          who needs it to serve a notice.
        </p>
      </section>

      {/* Requisitos */}
      <section className="bg-brand-card rounded-3xl p-8 border border-[var(--c-hairline)] space-y-4 text-sm leading-relaxed">
        <h2 className="font-bold text-base flex items-center gap-2">
          <FileWarning size={18} className="text-brand-gold" /> What a valid notice
          contains
        </h2>
        <p className="text-brand-muted">
          These are the six items the law requires — 17 U.S.C. §512(c)(3)(A).
          A notice missing any of them does not oblige us to remove the material,
          though we may still act on it.
        </p>
        <ol className="space-y-2 pl-1">
          {REQUISITOS.map((r, i) => (
            <li key={i} className="flex gap-3">
              <span className="shrink-0 w-6 h-6 rounded-full bg-[var(--c-gold-soft)] text-brand-gold text-xs font-bold flex items-center justify-center">
                {i + 1}
              </span>
              <span className="text-brand-muted pt-0.5">{r}</span>
            </li>
          ))}
        </ol>
        <p className="text-brand-muted">
          What happens next: we acknowledge the notice, remove or disable access
          to the material identified, and tell the person who posted it. Removal
          is expeditious, as the law requires — we do not wait for the argument
          to settle.
        </p>
        <p className="text-brand-muted">
          <strong className="text-[var(--c-text)]">
            One warning worth having:
          </strong>{" "}
          §512(f) makes a person liable for damages, including costs and
          attorney&apos;s fees, if they knowingly materially misrepresent that
          material is infringing. Check before you send.
        </p>
      </section>

      {/* Contra-notificação */}
      <section className="bg-brand-card rounded-3xl p-8 border border-[var(--c-hairline)] space-y-4 text-sm leading-relaxed">
        <h2 className="font-bold text-base flex items-center gap-2">
          <RotateCcw size={18} className="text-brand-gold" /> If your tab was
          removed
        </h2>
        <p className="text-brand-muted">
          You may send a counter-notice. It must contain:
        </p>
        <ul className="space-y-2 pl-1 list-none">
          {[
            "Your physical or electronic signature.",
            "Identification of the material that was removed, and where it was before we removed it (the URL).",
            "A statement under penalty of perjury that you have a good faith belief the material was removed by mistake or misidentification.",
            "Your name, address and telephone number, and a statement that you consent to the jurisdiction of the Federal District Court for the district where you live (or, if you live outside the United States, for any district where ChordProof may be found), and that you will accept service of process from the person who sent the notice.",
          ].map((r, i) => (
            <li key={i} className="flex gap-3">
              <span className="shrink-0 w-1.5 h-1.5 rounded-full bg-brand-gold mt-2" />
              <span className="text-brand-muted">{r}</span>
            </li>
          ))}
        </ul>
        <p className="text-brand-muted">
          If we receive a valid counter-notice, we may restore the material in 10
          to 14 business days unless the original complainant tells us they have
          filed a court action.
        </p>
      </section>

      {/* Limites */}
      <section className="bg-brand-card rounded-3xl p-8 border border-[var(--c-hairline)] space-y-3 text-sm leading-relaxed">
        <h2 className="font-bold text-base flex items-center gap-2">
          <Mail size={18} className="text-brand-gold" /> Not about copyright?
        </h2>
        <p className="text-brand-muted">
          For a wrong chord, a billing question or a broken page, use the{" "}
          <Link href="/contact" className="text-brand-gold hover:underline">
            contact page
          </Link>
          . Copyright notices sent through those channels still reach us, but
          this page is the route that starts the legal clock.
        </p>
        <p className="text-brand-muted">
          This page describes our procedure; it is not legal advice to you or to
          us. Nothing here waives any right or defence available to either side.
        </p>
      </section>

      <div className="flex gap-4 text-sm">
        <Link href="/contact" className="text-brand-gold hover:underline">
          Contact
        </Link>
        <Link href="/terms" className="text-brand-muted hover:underline">
          Terms of Service
        </Link>
        <Link href="/" className="text-brand-muted hover:underline">
          Back to ChordProof
        </Link>
      </div>
    </div>
  );
}
