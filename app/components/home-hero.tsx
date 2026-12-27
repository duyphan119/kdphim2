"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export type HeroMovie = {
  slug: string;
  name: string;
  originName: string;
  thumbUrl: string;
  posterUrl: string;
  content: string;
  year: number | string | null;
  rating: string;
};

export default function HomeHero({ movies }: { movies: HeroMovie[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const movie = movies[activeIndex];

  useEffect(() => {
    if (movies.length < 2) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % movies.length);
    }, 60000);

    return () => window.clearInterval(intervalId);
  }, [movies.length]);

  if (!movie) {
    return (
      <section className="hero hero-empty">
        <div className="hero-content">
          <p className="hero-kicker">KHO PHIM TRỰC TUYẾN</p>
          <h1>Phim hay cho mọi khoảnh khắc.</h1>
          <p className="hero-description">
            Khám phá phim mới, phim nổi bật và những câu chuyện bạn yêu thích.
          </p>
          <Link className="button button-primary" href="/danh-sach/phim-moi">
            Khám phá phim <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>
    );
  }

  const background = movie.posterUrl || movie.thumbUrl;
  const rating = Number(movie.rating);
  const hasRating = Number.isFinite(rating) && rating > 0;
  const hasZeroRating = movie.rating.trim() !== "" && rating === 0;

  return (
    <section className="hero" aria-label="Phim nổi bật">
      {background && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="hero-background" src={background} alt="" />
      )}
      <div className="hero-content" key={movie.slug}>
        <p className="hero-kicker">
          <span className="kicker-seal" aria-hidden="true">●</span>
          PHIM NỔI BẬT{movie.year ? ` · ${movie.year}` : ""}
        </p>
        <h1>{movie.name}</h1>
        {movie.originName && (
          <p className="hero-origin">{movie.originName}</p>
        )}
        <p className="hero-description">
          {movie.content || "Khám phá bộ phim đang được yêu thích tại KDPHIM."}
        </p>
        <div className="hero-actions">
          <Link
            className="button button-primary"
            href={`/phim/${encodeURIComponent(movie.slug)}`}
          >
            Xem chi tiết <span aria-hidden="true">↗</span>
          </Link>
          <Link className="button button-secondary" href="/danh-sach/phim-moi">
            Khám phá kho phim
          </Link>
        </div>
        {!hasZeroRating && (hasRating || movie.year) && (
          <div className="hero-movie-meta">
            {hasRating && <span>★ {movie.rating}</span>}
            {movie.year && <span>{movie.year}</span>}
          </div>
        )}
      </div>
      {movies.length > 1 && (
        <div className="hero-thumbnails" aria-label="Chọn phim nổi bật">
          {movies.map((item, index) => (
            <button
              aria-label={`Hiển thị phim ${item.name}`}
              aria-pressed={index === activeIndex}
              className="hero-thumbnail"
              key={`${item.slug}-${index}`}
              onClick={() => setActiveIndex(index)}
              type="button"
            >
              {(item.posterUrl || item.thumbUrl) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img alt="" src={item.posterUrl || item.thumbUrl} />
              ) : (
                <span>{item.name}</span>
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
