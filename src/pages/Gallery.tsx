import { usePageMotion } from '../hooks/usePageMotion';
import { PageHero } from '../components/PageHero';
import { GalleryWall } from '../components/GalleryWall';
import { Closing } from '../components/Closing';

export default function Gallery() {
  const ref = usePageMotion();

  return (
    <div ref={ref} className="page-gallery">
      <PageHero
        eyebrow="Photo gallery"
        title={
          <>
            The moments <em>between.</em>
          </>
        }
        aside="A working archive of weddings, corporate functions, state occasions and private celebrations. Select any frame to view it larger."
        meta={['Tap or click to enlarge', '← → to browse']}
      />
      <GalleryWall id="gallery-page" />
      <Closing title={<>Be part of <em>the archive.</em></>} />
    </div>
  );
}
