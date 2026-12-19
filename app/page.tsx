import Link from "next/link";
import { Suspense } from "react";
import { MovieCard } from "./components/movie-catalog";
import { fetchMoviePage, type MovieItem } from "./lib/movies";

const paths = [
  {
    number: "01",
    symbol: "劍",
    title: "Độc hành vạn giới",
    label: "PHIM LẺ",
    description: "Một chuyến du hành, một kiếm khai thiên.",
    href: "/danh-sach/phim-le",
  },
  {
    number: "02",
    symbol: "道",
    title: "Kết đạo lữ đồng hành",
    label: "PHIM BỘ",
    description: "Cùng nhau vượt qua từng tầng cảnh giới.",
    href: "/danh-sach/phim-bo",
  },
  {
    number: "03",
    symbol: "仙",
    title: "Khám phá tiên môn",
    label: "THỂ LOẠI",
    description: "Tìm thế giới kỳ ảo hợp với tâm cảnh của bạn.",
    href: "/the-loai/tien-hiep",
  },
];

const countrySections = [
  {
    slug: "trung-quoc",
    kicker: "PHIM TRUNG QUỐC",
    title: "Cổ trang · Tiên hiệp",
  },
  {
    slug: "han-quoc",
    kicker: "PHIM HÀN QUỐC",
    title: "Truyện tình · Tâm lý",
  },
  {
    slug: "nhat-ban",
    kicker: "PHIM NHẬT BẢN",
    title: "Hoạt hình · Điện ảnh",
  },
] as const;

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
    <section className="home-movie-section">
      <div className="home-movie-section-inner">
        <header className="home-movie-heading">
          <div>
            <p className="section-kicker">
              <span>✦</span> {kicker}
            </p>
            <h2>{title}</h2>
          </div>
          <Link className="home-movie-view-all" href={`/quoc-gia/${slug}`}>
            Xem tất cả <span aria-hidden="true">↗</span>
          </Link>
        </header>
        <div className="movie-grid">
          {movies.map((movie: MovieItem, index) => (
            <MovieCard key={movie.slug + index + Math.random()} movie={movie} />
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

export default function Home() {
  return (
    <main className="home-page">
      <section className="hero">
        <div className="hero-scene" aria-hidden="true">
          <div className="hero-moon" />
          <div className="hero-stars">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          <svg
            className="mountain-art"
            viewBox="0 0 1200 760"
            preserveAspectRatio="xMidYMax slice"
          >
            <defs>
              <linearGradient id="mountain-back" x1="0" x2="0.8" y1="0" y2="1">
                <stop offset="0" stopColor="#263c3a" />
                <stop offset="1" stopColor="#101a22" />
              </linearGradient>
              <linearGradient id="mountain-front" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0" stopColor="#1c3430" />
                <stop offset="1" stopColor="#0b121a" />
              </linearGradient>
            </defs>
            <path
              d="M0 465 112 370l60 48 111-163 111 164 83-77 109 139 104-203 92 116 102-151 92 127 106-91 118 105v315H0Z"
              fill="url(#mountain-back)"
              opacity=".74"
            />
            <path
              d="m0 554 128-116 74 61 139-153 85 121 105-83 109 121 82-84 104 68 113-153 95 125 82-53 84 54v298H0Z"
              fill="url(#mountain-front)"
            />
            <path
              d="m0 635 124-85 94 49 117-104 108 90 104-48 114 66 124-101 111 82 100-53 108 60v169H0Z"
              fill="#0b1118"
            />
          </svg>
          <div className="hero-mist hero-mist-one" />
          <div className="hero-mist hero-mist-two" />
        </div>

        <div className="hero-content">
          <p className="hero-kicker">
            <span className="kicker-seal">✦</span>
            TIÊN HIỆP · KIẾM HIỆP · HUYỀN HUYỄN
          </p>
          <h1>
            Một niệm nhập tiên đồ,
            <span> vạn giới mở ra.</span>
          </h1>
          <p className="hero-description">
            Gác lại bụi trần, bước vào những câu chuyện kỳ ảo. Tìm bộ phim
            khiến tâm cảnh của bạn rung động.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/danh-sach/phim-le">
              Khai mở hành trình <span aria-hidden="true">↗</span>
            </Link>
            <a className="button button-secondary" href="#dao-lo">
              Chọn đạo lộ
            </a>
          </div>
          <div className="hero-verse">
            <span className="verse-rule" />
            <p>Đường xa vạn dặm, khởi từ một niệm.</p>
          </div>
        </div>

        <div className="cultivation-seal" aria-hidden="true">
          <span className="seal-orbit seal-orbit-outer" />
          <span className="seal-orbit seal-orbit-inner" />
          <span className="seal-glyph">仙</span>
          <span className="seal-caption">TU TÂM · LUYỆN Ý</span>
        </div>

        <div className="hero-coordinate" aria-hidden="true">
          <span>東方幻境</span>
          <i />
          <span>01 — TIÊN LỘ</span>
        </div>
      </section>

      <section className="realm-section" id="dao-lo">
        <div className="realm-section-inner">
          <div className="realm-intro">
            <p className="section-kicker">
              <span>✦</span> VẠN CẢNH GIỚI, MỘT TÂM DUYÊN
            </p>
            <h2>
              Chọn đạo lộ
              <span> của riêng bạn.</span>
            </h2>
            <p className="section-description">
              Mỗi thế giới là một chuyến đi. Hãy chọn nơi câu chuyện của bạn
              bắt đầu.
            </p>
          </div>

          <div className="path-grid">
            {paths.map((path) => {
              const content = (
                <>
                  <span className="path-number">{path.number} / ĐẠO LỘ</span>
                  <span className="path-symbol" aria-hidden="true">
                    {path.symbol}
                  </span>
                  <span className="path-label">{path.label}</span>
                  <span className="path-title">{path.title}</span>
                  <span className="path-description">{path.description}</span>
                  <span className="path-arrow" aria-hidden="true">
                    ↗
                  </span>
                </>
              );

              return (
                <Link className="path-card" href={path.href} key={path.number}>
                  {content}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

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
