import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { fetchMovieDetail } from "../../lib/movies";

type MoviePageParams = Promise<{ slug: string }>;

const movieTypeLabels: Record<string, string> = {
  single: "Phim lẻ",
  series: "Phim bộ",
  hoathinh: "Hoạt hình",
  tvshows: "TV Shows",
};

const movieStatusLabels: Record<string, string> = {
  trailer: "Sắp chiếu",
  ongoing: "Đang chiếu",
  completed: "Hoàn tất",
};

export default function MovieDetailPage({
  params,
}: {
  params: MoviePageParams;
}) {
  return (
    <Suspense fallback={<MovieDetailLoading />}>
      <MovieDetails params={params} />
    </Suspense>
  );
}

async function MovieDetails({ params }: { params: MoviePageParams }) {
  const { slug } = await params;
  if (!/^[a-z0-9-]+$/.test(slug)) {
    notFound();
  }

  const movie = await fetchMovieDetail(slug);
  if (!movie) {
    notFound();
  }

  const facts = [
    movie.year ? String(movie.year) : "",
    movieTypeLabels[movie.type] ?? "",
    movieStatusLabels[movie.status] ?? "",
    movie.quality,
    movie.language,
    movie.time,
    movie.episodeCurrent,
    movie.rating ? `★ ${movie.rating}` : "",
  ].filter(Boolean);

  return (
    <main className="movie-detail-page">
      <nav aria-label="Đường dẫn" className="movie-detail-breadcrumb">
        <Link href="/">Trang chủ</Link>
        <span aria-hidden="true">/</span>
        <span>{movie.name}</span>
      </nav>

      <article>
        <header className="movie-detail-hero">
          {movie.thumbUrl && (
            <div className="movie-detail-backdrop" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" src={movie.thumbUrl} />
            </div>
          )}
          <div className="movie-detail-poster">
            {movie.posterUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img alt={`Poster phim ${movie.name}`} src={movie.posterUrl} />
            ) : (
              <span className="movie-poster-fallback" aria-hidden="true">
                影
              </span>
            )}
          </div>

          <div className="movie-detail-copy">
            <p className="movie-detail-kicker">CHI TIẾT PHIM</p>
            <h1>{movie.name}</h1>
            {movie.originName && (
              <p className="movie-detail-origin">{movie.originName}</p>
            )}
            {facts.length > 0 && (
              <div className="movie-detail-facts" aria-label="Thông tin phim">
                {facts.map((fact, index) => (
                  <span
                    className={fact.startsWith("★ ") ? "movie-detail-rating" : ""}
                    key={`${fact}-${index}`}
                  >
                    {fact}
                  </span>
                ))}
              </div>
            )}
            {movie.content && (
              <p className="movie-detail-synopsis">{movie.content}</p>
            )}
          </div>
        </header>

        {(movie.categories.length > 0 || movie.countries.length > 0) && (
          <section className="movie-detail-section" aria-label="Phân loại phim">
            <h2>Thể loại &amp; quốc gia</h2>
            <div className="movie-detail-tags">
              {movie.categories.map((category) => (
                <Link
                  href={`/the-loai/${encodeURIComponent(category.slug)}`}
                  key={`category-${category.slug}`}
                >
                  {category.name}
                </Link>
              ))}
              {movie.countries.map((country) => (
                <Link
                  href={`/quoc-gia/${encodeURIComponent(country.slug)}`}
                  key={`country-${country.slug}`}
                >
                  {country.name}
                </Link>
              ))}
            </div>
          </section>
        )}

        {(movie.directors.length > 0 || movie.actors.length > 0) && (
          <dl className="movie-detail-credits movie-detail-section">
            {movie.directors.length > 0 && (
              <div>
                <dt>Đạo diễn</dt>
                <dd>{movie.directors.join(", ")}</dd>
              </div>
            )}
            {movie.actors.length > 0 && (
              <div>
                <dt>Diễn viên</dt>
                <dd>{movie.actors.join(", ")}</dd>
              </div>
            )}
          </dl>
        )}

        <section className="movie-detail-section">
          <h2>Các tập phim</h2>
          {movie.episodeServers.length > 0 ? (
            <div className="movie-episode-servers">
              {movie.episodeServers.map((server, serverIndex) => (
                <div
                  className="movie-episode-server"
                  key={`${server.name}-${serverIndex}`}
                >
                  <h3>{server.name || `Máy chủ ${serverIndex + 1}`}</h3>
                  <div className="movie-episode-list">
                    {server.episodes.map((episode, episodeIndex) => (
                      <a
                        href={episode.link}
                        key={`${episode.link}-${episodeIndex}`}
                        rel="noreferrer"
                        target="_blank"
                      >
                        Tập {episode.name}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="movie-detail-empty">Phim chưa có tập để xem.</p>
          )}
        </section>
      </article>
    </main>
  );
}

function MovieDetailLoading() {
  return (
    <main className="movie-detail-page" aria-busy="true">
      <div className="movie-detail-loading">
        <span />
        <div>
          <i />
          <i />
          <i />
        </div>
      </div>
    </main>
  );
}
