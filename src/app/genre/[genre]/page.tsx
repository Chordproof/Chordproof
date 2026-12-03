// src/app/genre/[genre]/page.tsx
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { Music } from "lucide-react";
import ArtistAvatar from "@/components/ArtistAvatar";

export const dynamic = "force-dynamic";

/**
 * TÍTULO E CANONICAL PRÓPRIOS.
 *
 * Esta página não tinha metadata nenhuma, então herdava a do layout raiz — que
 * apontava o canonical para a HOME. O Google era instruído a não indexar
 * /genre/<gênero>, embora seja exatamente a busca de cauda longa
 * ("rock guitar tabs").
 *
 * O texto da página também estava em PORTUGUÊS ("N cifra(s) de X", "Nenhuma
 * cifra encontrada") num site que é inteiro em inglês — corrigido junto.
 */
export async function generateMetadata({ params }: { params: { genre: string } }) {
  const g = decodeURIComponent(params.genre);
  return {
    title: `${g} guitar tabs — free, verified | ChordProof`,
    description: `Free verified ${g.toLowerCase()} guitar tabs and chords. Read the whole tab without an account, with playback, chord diagrams and a difficulty worked out from the chart.`,
    alternates: { canonical: `/genre/${params.genre}` },
    openGraph: {
      title: `${g} guitar tabs — free, verified | ChordProof`,
      description: `Free verified ${g.toLowerCase()} guitar tabs and chords.`,
      url: `https://chordproof.com/genre/${params.genre}`,
      type: "website",
    },
  };
}

export default async function GenrePage({ params }: { params: { genre: string } }) {
  const { data: tabs } = await supabase
    .from("tabs")
    .select("song, artist, slug_artist, slug_song, is_verified, views, artist_image_url")
    .eq("genre", params.genre)
    .order("views", { ascending: false });
  const allTabs = tabs || [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="text-center py-6">
        <h1 className="text-4xl font-bold">{params.genre} Tabs</h1>
        <p className="text-brand-muted mt-2">
          {allTabs.length} {params.genre.toLowerCase()} tab{allTabs.length === 1 ? "" : "s"} — free to read
        </p>
      </div>

      {allTabs.length === 0 ? (
        <p className="text-brand-muted text-center py-16">
          No tabs found for &quot;{params.genre}&quot; yet.
        </p>
      ) : (
        <div className="columns-1 md:columns-2 xl:columns-3 gap-4">
          {allTabs.map((tab, idx) => (
            <div
              key={`${tab.slug_artist}-${tab.slug_song}`}
              className="break-inside-avoid flex items-center gap-3 px-4 py-3 mb-3 bg-brand-card rounded-xl border border-[var(--c-hairline)] hover:border-brand-gold/30 hover:bg-[var(--c-overlay-soft)] transition group"
            >
              <span className={`text-xl font-bold w-8 text-center flex-shrink-0 ${idx < 3 ? "text-brand-gold" : "text-brand-muted"}`}>
                {idx + 1}
              </span>
              {/* Foto do artista */}
              <ArtistAvatar
                name={tab.artist}
                slug={tab.slug_artist}
                imageUrl={tab.artist_image_url}
                size="xs"
              />
              <div className="min-w-0 flex-1">
                <Link
                  href={`/tab/${tab.slug_artist}/${tab.slug_song}`}
                  className="font-semibold truncate group-hover:text-brand-gold transition block"
                >
                  {tab.song}
                </Link>
                <Link
                  href={`/artist/${tab.slug_artist}`}
                  className="text-sm text-brand-muted truncate block hover:text-brand-gold hover:underline transition-colors"
                >
                  {tab.artist}
                </Link>
              </div>
              <Music size={16} className="text-brand-muted flex-shrink-0" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
