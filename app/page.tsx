import Link from "next/link";
import { Suspense } from "react";
import HomeHero, { type HeroMovie } from "./components/home-hero";
import { MovieCard } from "./components/movie-catalog";
import TopMoviesSlider from "./components/top-movies-slider";
import {
  fetchMovieDetail,
  fetchMoviePage,
  movieSlugHot,
  movieSlugList,
  type MovieDetail,
  type MovieItem,
} from "./lib/movies";

// const browseLinks = [
//   { title: "Phim lẻ", description: "Trọn vẹn câu chuyện trong một bộ phim.", href: "/danh-sach/phim-le", number: "01" },
//   { title: "Phim bộ", description: "Các bộ phim dài tập đáng theo dõi.", href: "/danh-sach/phim-bo", number: "02" },
//   { title: "Thể loại", description: "Tìm phim đúng với sở thích của bạn.", href: "/the-loai/hanh-dong", number: "03" },
// ];

const countrySections = [
  { slug: "trung-quoc", kicker: "PHIM TRUNG QUỐC", title: "Phim Trung Quốc" },
  { slug: "han-quoc", kicker: "PHIM HÀN QUỐC", title: "Phim Hàn Quốc" },
  { slug: "nhat-ban", kicker: "PHIM NHẬT BẢN", title: "Phim Nhật Bản" },
] as const;

function toMovieItem(movie: MovieDetail): MovieItem {
  return {
    slug: movie.slug,
    name: movie.name,
    originName: movie.originName,
    posterUrl: movie.posterUrl,
    thumbUrl: movie.thumbUrl,
    year: movie.year,
    type: movie.type,
    episode: movie.episodeCurrent,
  };
}

async function CountryMovieSection({
  slug,
  kicker,
  title,
}: {
  slug: string;
  kicker: string;
  title: string;
}) {
  const result = await fetchMoviePage(`quoc-gia/${slug}`, {
    page: "1",
    limit: "10",
  });

  const movies = result?.items ?? [];
  if (movies.length === 0) {
    return null;
  }

  return (
    <section className="home-movie-section" key={slug}>
      <div className="home-movie-section-inner">
        <header className="home-movie-heading">
          <div>
            <p className="section-kicker">{kicker}</p>
            <h2>{title}</h2>
          </div>
          <Link className="home-movie-view-all" href={`/quoc-gia/${slug}`}>
            Xem tất cả <span aria-hidden="true">↗</span>
          </Link>
        </header>
        <div className="movie-grid">
          {movies.map((movie) => (
            <MovieCard key={movie.slug} movie={movie} />
          ))}
        </div>
      </div>
    </section>
  );
}

async function CountryMovieSections() {
  const sections = await Promise.all(
    countrySections.map((section) => CountryMovieSection(section)),
  );

  return <>{sections}</>;
}

async function FeaturedMovieSections() {
  const slugs = [...new Set([...movieSlugList, ...movieSlugHot])];
  const details = await Promise.all(slugs.map((slug) => fetchMovieDetail(slug)));
  const detailsBySlug = new Map(
    details
      .filter((movie): movie is MovieDetail => movie !== null)
      .map((movie) => [movie.slug, movie]),
  );
  const featuredMovies = movieSlugList
    .map((slug) => detailsBySlug.get(slug))
    .filter((movie): movie is MovieDetail => movie !== undefined);
  const hotMovies = [...new Set(movieSlugHot)]
    .map((slug) => detailsBySlug.get(slug))
    .filter((movie): movie is MovieDetail => movie !== undefined);
  const heroMovies: HeroMovie[] = featuredMovies.map((movie) => ({
    slug: movie.slug,
    name: movie.name,
    originName: movie.originName,
    thumbUrl: movie.thumbUrl,
    posterUrl: movie.posterUrl,
    content: movie.content,
    year: movie.year,
    rating: movie.rating,
  }));

  return (
    <>
      <HomeHero movies={heroMovies} />
      {hotMovies.length > 0 && (
        <section className="home-movie-section top-movies-section">
          <div className="home-movie-section-inner">
            <header className="home-movie-heading">
              <div>
                <p className="section-kicker">ĐƯỢC YÊU THÍCH</p>
                <h2>Top 10 phim hot</h2>
              </div>
              {/* <Link className="home-movie-view-all" href="/danh-sach/phim-moi">
                Khám phá thêm <span aria-hidden="true">↗</span>
              </Link> */}
            </header>
            <TopMoviesSlider movies={hotMovies.map(toMovieItem)} />
          </div>
        </section>
      )}
    </>
  );
}

export default function Home() {
  return (
    <main className="home-page">
      <Suspense fallback={<HomeHero movies={[]} />}>
        <FeaturedMovieSections />
      </Suspense>
      {/* <section className="realm-section" id="kham-pha">
        <div className="realm-section-inner">
          <div className="realm-intro">
            <p className="section-kicker">KHÁM PHÁ KHO PHIM</p>
            <h2>Chọn phim theo cách của bạn</h2>
            <p className="section-description">
              Từ phim lẻ đến phim bộ, luôn có một câu chuyện dành cho bạn.
            </p>
          </div>
          <div className="path-grid">
            {browseLinks.map((item) => (
              <Link className="path-card" href={item.href} key={item.number}>
                <span className="path-number">{item.number}</span>
                <span className="path-label">KHÁM PHÁ</span>
                <span className="path-title">{item.title}</span>
                <span className="path-description">{item.description}</span>
                <span className="path-arrow" aria-hidden="true">↗</span>
              </Link>
            ))}
          </div>
        </div>
      </section> */}

      <Suspense
        fallback={
          <section className="home-movie-section" aria-busy="true">
            <div className="home-movie-section-inner">
              <div className="home-movie-loading" />
            </div>
          </section>
        }
      >
        <CountryMovieSections />
      </Suspense>
    </main>
  );
}
