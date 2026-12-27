"use client";

import { useRef } from "react";
import type { MovieItem } from "../lib/movies";
import { MovieCard } from "./movie-catalog";

export default function TopMoviesSlider({ movies }: { movies: MovieItem[] }) {
  const trackRef = useRef<HTMLDivElement>(null);

  function scroll(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track) {
      return;
    }

    track.scrollBy({
      left: direction * track.clientWidth * 0.8,
      behavior: "smooth",
    });
  }

  return (
    <div className="top-movies-slider">
      <div className="top-movies-track" id="top-movies-track" ref={trackRef}>
        {movies.map((movie, index) => (
          <article className="top-movie-item" key={movie.slug}>
            <span className="top-movie-rank" aria-label={`Hạng ${index + 1}`}>
              {String(index + 1).padStart(2, "0")}
            </span>
            <MovieCard movie={movie} />
          </article>
        ))}
      </div>
      {movies.length > 1 && (
        <div className="top-movies-controls">
          <button
            aria-controls="top-movies-track"
            aria-label="Phim xếp hạng trước"
            className="top-movies-previous"
            onClick={() => scroll(-1)}
            type="button"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <button
            aria-controls="top-movies-track"
            aria-label="Phim xếp hạng tiếp theo"
            className="top-movies-next"
            onClick={() => scroll(1)}
            type="button"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
