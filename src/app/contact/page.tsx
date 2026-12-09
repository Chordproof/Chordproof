import Link from "next/link";
import type { Metadata } from "next";
import { Mail, ShieldAlert, Music2, CreditCard, Bug } from "lucide-react";

/**
 * /contact (criado 07/12).
 *
 * POR QUE ESTA PÁGINA EXISTE: ela respondia 404. É a primeira coisa que o
 * revisor do Google OAuth e o do AdSense procuram, e é onde o dono de direito
 * autoral escreve quando quer falar antes de agir.
 *
 * POR QUE NÃO TEM FORMULÁRIO: /request tem um, e ele é uma MAQUETE — o
 * `onSubmit` faz só `setSubmitted(true)` e nenhum dado sai da página. Quem
 * pediu uma cifra ali nunca foi ouvido por ninguém. Repetir esse padrão aqui
 * seria pior do que não ter contato: cria a expectativa de que a mensagem
 * chegou. Os endereços abaixo são caixas reais que funcionam.
 *
 * O e-mail é contact@chordproof.com, via Email Forwarding do Spaceship
 * (MX mx1/mx2.efwd.spaceship.net) — não é caixa no Google, é encaminhamento
 * para a caixa pessoal do dono.
 */

export const metadata: Metadata = {
  title: "Contact ChordProof — support, corrections and copyright",
  description:
    "How to reach ChordProof: support, wrong tabs, billing questions and copyright notices. Real addresses, answered by a person.",
  alternates: { canonical: "/contact" },
};

const CANAIS = [
  {
    icon: Music2,
    titulo: "A tab is wrong",
    desc: "Wrong chord, wrong key, wrong section — tell us the song and what you hear instead. Corrections come first: a tab that is wrong is worse than no tab.",
    email: "contact@chordproof.com",
    assunto: "Tab correction: <song> — <artist>",
  },
  {
    icon: CreditCard,
    titulo: "Billing and ChordProof+",
    desc: "Charge you did not expect, trial that ended, or you want your subscription cancelled. You can also cancel yourself from the billing portal in your profile.",
    email: "contact@chordproof.com",
    assunto: "Billing: <what happened>",
  },
  {
    icon: ShieldAlert,
    titulo: "Copyright and takedowns",
    desc: "If you hold rights in a work published here and want it changed or removed, write to us. We act on valid notices — the formal route is on the DMCA page.",
    email: "contact@chordproof.com",
    assunto: "Copyright: <work and your role>",
    href: "/dmca",
    hrefLabel: "Read the DMCA policy",
  },
  {
    icon: Bug,
    titulo: "Something is broken",
    desc: "A page that will not load, the tuner not hearing your guitar, playback in the wrong tempo. Say which device and browser — it saves a round trip.",
    email: "contact@chordproof.com",
    assunto: "Bug: <page> on <device/browser>",
  },
];

export default function ContactPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="space-y-3">
        <h1 className="text-4xl font-bold">Contact</h1>
        <p className="text-brand-muted text-sm">
          A person reads every message. No ticket number, no bot.
        </p>
      </div>

      <section className="bg-brand-card rounded-3xl p-8 border border-[var(--c-hairline)] space-y-4 text-sm leading-relaxed">
        <p className="text-brand-muted">
          Everything goes to one address:{" "}
          <a
            href="mailto:contact@chordproof.com"
            className="text-brand-gold font-semibold hover:underline"
          >
            contact@chordproof.com
          </a>
          . Put the subject line below so it lands in the right place — it is not
          required, but it is the difference between one day and one week.
        </p>
        <p className="text-brand-muted">
          We answer in English. Expect a reply within a few business days;
          copyright and billing questions are answered first.
        </p>
      </section>

      <div className="space-y-4">
        {CANAIS.map((c) => (
          <div
            key={c.titulo}
            className="bg-brand-card rounded-2xl p-6 border border-[var(--c-hairline)] space-y-3"
          >
            <div className="flex items-center gap-3">
              <c.icon size={20} className="text-brand-gold shrink-0" />
              <h2 className="font-bold text-base">{c.titulo}</h2>
            </div>
            <p className="text-brand-muted text-sm leading-relaxed">{c.desc}</p>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 pt-1">
              <a
                href={`mailto:${c.email}?subject=${encodeURIComponent(c.assunto)}`}
                className="inline-flex items-center gap-2 text-sm font-bold text-brand-gold hover:underline"
              >
                <Mail size={14} />
                {c.email}
              </a>
              <span className="text-xs text-[var(--c-text-tertiary)] font-mono break-all">
                Subject: {c.assunto}
              </span>
            </div>
            {c.href && (
              <Link
                href={c.href}
                className="inline-block text-sm text-brand-muted hover:text-brand-gold hover:underline"
              >
                {c.hrefLabel} →
              </Link>
            )}
          </div>
        ))}
      </div>

      <section className="bg-brand-card rounded-3xl p-8 border border-[var(--c-hairline)] space-y-3 text-sm leading-relaxed">
        <h2 className="font-bold text-base">Who runs this site</h2>
        <p className="text-brand-muted">
          ChordProof is an independent project, run by one person rather than a
          company with a support team. That is also why there is no phone number
          and no chat widget: e-mail is the channel that actually gets answered.
        </p>
        <p className="text-brand-muted">
          For anything about your data — access, correction, deletion — see the{" "}
          <Link href="/privacy" className="text-brand-gold hover:underline">
            Privacy Policy
          </Link>
          . For the rules of using the site, see the{" "}
          <Link href="/terms" className="text-brand-gold hover:underline">
            Terms of Service
          </Link>
          .
        </p>
      </section>

      <div className="flex gap-4 text-sm">
        <Link href="/dmca" className="text-brand-gold hover:underline">
          DMCA policy
        </Link>
        <Link href="/" className="text-brand-muted hover:underline">
          Back to ChordProof
        </Link>
      </div>
    </div>
  );
}
