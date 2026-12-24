import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { site, testimonials } from "../data/site";
import gymClip from "../assets/reviews/v2-gym.mp4";
import gymPoster from "../assets/reviews/v2-gym.webp";
import kitchenV3Clip from "../assets/reviews/v2-kitchen-v3.mp4";
import kitchenV3Poster from "../assets/reviews/v2-kitchen-v3.webp";
import parkClip from "../assets/reviews/v2-park.mp4";
import parkPoster from "../assets/reviews/v2-park.webp";
import restaurantV3Clip from "../assets/reviews/v2-restaurant-v3.mp4";
import restaurantV3Poster from "../assets/reviews/v2-restaurant-v3.webp";
import studioClip from "../assets/reviews/v2-studio.mp4";
import studioPoster from "../assets/reviews/v2-studio.webp";
import apartmentClip from "../assets/reviews/v2-apartment.mp4";
import apartmentPoster from "../assets/reviews/v2-apartment.webp";
import officeClip from "../assets/reviews/v2-office.mp4";
import officePoster from "../assets/reviews/v2-office.webp";
import kitchenClip from "../assets/reviews/v2-kitchen.mp4";
import kitchenPoster from "../assets/reviews/v2-kitchen.webp";
import parkV3Clip from "../assets/reviews/v2-park-v3.mp4";
import parkV3Poster from "../assets/reviews/v2-park-v3.webp";
import restaurantV2Clip from "../assets/reviews/v2-restaurant-v2.mp4";
import restaurantV2Poster from "../assets/reviews/v2-restaurant-v2.webp";
import hotelClip from "../assets/reviews/v2-hotel.mp4";
import hotelPoster from "../assets/reviews/v2-hotel.webp";

type Review = (typeof testimonials)[number];

/* The client's eleven customer clips (2026-11-30), replacing the four from
   2026-10-16. Each is a 6s silent loop cut from 1s into the drop in
   `assets/reviews-video/`, which stays untouched as the source of truth.
   Ordered so neighbouring cards never share a setting.

   **Eleven clips, six reviews.** The clip follows the card's position modulo
   12 — half the track, i.e. two copies — so the marquee's `x % -half` wrap
   lands on identical frames and every clip still gets a card. */
const REVIEW_CLIPS = [
  { src: gymClip, poster: gymPoster },
  { src: kitchenV3Clip, poster: kitchenV3Poster },
  { src: parkClip, poster: parkPoster },
  { src: restaurantV3Clip, poster: restaurantV3Poster },
  { src: studioClip, poster: studioPoster },
  { src: apartmentClip, poster: apartmentPoster },
  { src: officeClip, poster: officePoster },
  { src: kitchenClip, poster: kitchenPoster },
  { src: parkV3Clip, poster: parkV3Poster },
  { src: restaurantV2Clip, poster: restaurantV2Poster },
  { src: hotelClip, poster: hotelPoster },
];
const CLIP_PERIOD = testimonials.length * 2;

/* **One card per column** (2026-10-16, requested). The rail used to alternate
   a tall portrait with a column of two stacked short ones — the reference's
   masonry — and `buildColumns()` is gone with it, along with the `short` card
   size. Every review is now its own full-height card, so the rail reads as a
   single row and no review is half the size of its neighbour. The stagger
   that masonry gave the row is carried by `--lift` alone now.

   Fixed lifts, not random: the two marquee copies have to land identically. */
const COLUMN_LIFTS = [1.5, -1, 2.25, 0, 1, -1.75];

export function Testimonials() {
  const root = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  /* Touch has no hover, so on a phone a tap opens the review instead
     (2026-12-23). One open at a time; the marquee holds while it is. */
  const [openKey, setOpenKey] = useState<string | null>(null);

  useEffect(() => {
    if (!trackRef.current) return;
    const track = trackRef.current;

    const ctx = gsap.context(() => {
      const half = track.scrollWidth / 2;
      const tween = gsap.to(track, {
        x: -half,
        duration: 55,
        ease: "none",
        repeat: -1,
        modifiers: { x: (x) => `${parseFloat(x) % -half}px` },
      });
      tweenRef.current = tween;

      /* Pausing on hover is what makes the review readable — it is revealed by
         the same gesture that would otherwise carry it off screen. */
      const onEnter = () => gsap.to(tween, { timeScale: 0, duration: 0.5 });
      const onLeave = () => gsap.to(tween, { timeScale: 1, duration: 0.6 });
      track.addEventListener("mouseenter", onEnter);
      track.addEventListener("mouseleave", onLeave);

      return () => {
        track.removeEventListener("mouseenter", onEnter);
        track.removeEventListener("mouseleave", onLeave);
      };
    }, root);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const tween = tweenRef.current;
    if (!tween) return;
    gsap.to(tween, { timeScale: openKey ? 0 : 1, duration: openKey ? 0.4 : 0.6 });
    if (!openKey) return;
    /* A tap anywhere outside the open card closes it. */
    const close = (e: PointerEvent) => {
      if (!(e.target as Element).closest(".stories__card.is-open")) setOpenKey(null);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [openKey]);

  /* **Only the clips actually on screen are allowed to decode.** The rail
     renders 24 `<video>` elements and no browser will play that many at once;
     the marquee carries most of them far off either side of the viewport, and
     a plain `autoplay` would have every one of them decoding regardless. The
     observer watches each video's own box, so playback tracks the marquee.

     Network cost is unaffected either way — there are only eleven distinct
     sources, so the browser fetches eleven files however many elements point at
     them. This is purely about decode.

     Reduced motion gets no playback at all, only the posters: an autoplaying
     loop is motion, and `index.css` kills every other animation on the page
     under that preference. */
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const videos = [...el.querySelectorAll<HTMLVideoElement>(".stories__clip")];
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const video = entry.target as HTMLVideoElement;
          if (entry.isIntersecting) {
            /* Autoplay can still be refused (data saver, battery). The poster
               is the clip's own first frame, so a rejection degrades to a
               still rather than to an empty box. */
            /* **Each card starts at its own point in its loop** (requested
               2026-11-30), so the visible row never moves in step. The offset
               is a fraction of the clip set once, on the first play; after
               that the clip simply resumes where it paused. */
            if (!video.dataset.started) {
              video.dataset.started = "1";
              const seek = () => {
                const at = Number(video.dataset.offset) * video.duration;
                if (Number.isFinite(at)) video.currentTime = at;
              };
              if (video.readyState >= 1) seek();
              else video.addEventListener("loadedmetadata", seek, { once: true });
            }
            void video.play().catch(() => {});
          } else {
            video.pause();
          }
        }
      },
      { rootMargin: "100px" },
    );
    videos.forEach((video) => io.observe(video));

    return () => io.disconnect();
  }, []);

  /* The loop is `x % -half`, so HALF the track has to be at least a viewport
     wide or the wrap exposes blank space on the right. **Four copies, down
     from six since the cards became video** — half the track is then two
     copies, ~3100px at 1440 and ~3450px at 1920, which still clears any
     viewport, and it is a third fewer video elements to manage. */
  const loop = Array.from({ length: 4 }, () => testimonials).flat();

  const card = (
    review: Review,
    key: string,
    clipIndex: number,
    position: number,
  ) => {
    /* The period (12) is one longer than the clip list, so one slot needs a
       stand-in; a middle clip keeps it off its neighbours on either side of
       the wrap (a plain modulo put the first clip twice in a row there). */
    const clip =
      REVIEW_CLIPS[clipIndex] ??
      REVIEW_CLIPS[Math.floor(REVIEW_CLIPS.length / 2)];
    return (
      <article
        className={openKey === key ? "stories__card is-open" : "stories__card"}
        key={key}
        onClick={() => {
          if (window.matchMedia("(hover: hover)").matches) return;
          setOpenKey((k) => (k === key ? null : key));
        }}
      >
        {/* Replaced the portrait on 2026-10-16. Muted and silent by encode —
            these are spoken pieces to camera, but the rail is a marquee and
            the written quote is what the hover reveals. */}
        <video
          className="stories__photo stories__clip"
          src={clip.src}
          poster={clip.poster}
          muted
          loop
          playsInline
          preload="metadata"
          /* Golden-ratio steps spread the start points evenly with no two
             neighbours close together, and stay deterministic per card. */
          data-offset={((position * 0.618034) % 1).toFixed(3)}
          aria-label={`${review.name} — verified Lyfe Health customer`}
        />
        <span className="stories__name">{review.name}</span>

        {/* Sits over the clip, tilted, until a hover brings it up */}
        <div className="stories__review">
          <span className="stories__stars" aria-label="Five out of five">
            <span aria-hidden>★★★★★</span>
          </span>
          <p className="stories__quote">{review.quote}</p>
          <span className="stories__by">
            {/* The clip's own first frame, not `review.avatar` — the card
                behind this note is the clip now, and the portrait would put
                two different people a few pixels apart. */}
            <img src={clip.poster} alt="" loading="lazy" decoding="async" />
            <span>
              <span className="stories__by-name">{review.name}</span>
              <span className="stories__by-role">{review.role}</span>
            </span>
          </span>
        </div>
      </article>
    );
  };

  return (
    <section id="reviews" className="testimonials stories" ref={root}>
      <div className="container stories__head">
        <span className="eyebrow stories__eyebrow">{site.name} reviews</span>
        <h2 className="stories__title">Real customers. Real {site.name} orders.</h2>
        {/* The reference's own line under this heading, 2026-10-21. It says
            what the clips actually show — what arrived, how it was packed, how
            fast someone replied — and names the hover gesture, which is
            otherwise undiscoverable. */}
        <p className="stories__lead">
          Customers on what arrived, how it was packed, and how fast someone
          replied. <span className="stories__hint--hover">Hover over a card</span>
          <span className="stories__hint--tap">Tap a card</span> to read the review.
        </p>
      </div>

      <div className="stories__rail" ref={trackRef}>
        {loop.map((review, c) => (
          <div
            className="stories__col"
            key={`c-${c}`}
            style={
              {
                "--lift": `${COLUMN_LIFTS[c % COLUMN_LIFTS.length]}rem`,
              } as React.CSSProperties
            }
          >
            {/* Period = half the track, so the wrap is seamless. */}
            {card(review, `${c}-${review.name}`, c % CLIP_PERIOD, c)}
          </div>
        ))}
      </div>
    </section>
  );
}
