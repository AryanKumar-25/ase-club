import type { Metadata } from "next";
import { getPublicContent } from "@/lib/db";
import PageHeader from "@/components/PageHeader";
import GalleryExplorer from "@/components/GalleryExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Photos from ASE Club events at NMIT: hackathons, workshops and technical sessions.",
};

export default async function Gallery() {
  const { albums, photos } = await getPublicContent();
  return (
    <>
      <PageHeader title="Gallery">
        <p>Moments from ASE events. Select a photo to view it full size.</p>
      </PageHeader>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <GalleryExplorer initialAlbums={albums} initialPhotos={photos} />
      </div>
    </>
  );
}
