import Link from "next/link";
import type {
  MovieFilterValues,
  MovieItem,
  MoviePagination,
} from "../lib/movies";
import type { TaxonomyOption } from "../lib/taxonomies";

type MovieCatalogProps = {
  kicker: string;
  title: string;
  description: string;
  movies: MovieItem[];
  pagination: MoviePagination;
  pathname: string;
  filters?: Record<string, string>;
  filterConfig?: {
    values: MovieFilterValues;
    includeYear?: boolean;
    categories?: TaxonomyOption[];
    countries?: TaxonomyOption[];
  };
};

function pageHref(pathname: string, filters: Record<string, string>, page: number) {
  const params = new URLSearchParams({ ...filters, page: String(page) });
  return `${pathname}?${params.toString()}`;
}

export function MovieCard({ movie }: { movie: MovieItem }) {
  return (
    <Link
      className="movie-card"
      href={`/phim/${encodeURIComponent(movie.slug)}`}
    >
      <span className="movie-poster">
        {movie.thumbUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img alt="" loading="lazy" src={movie.thumbUrl} />
        ) : (
          <span className="movie-poster-fallback" aria-hidden="true">
            K
          </span>
        )}
        {movie.type && (
          <span className="movie-type">
            {movie.type === "tv" ? "PHIM BỘ" : "PHIM LẺ"}
          </span>
        )}
      </span>
      <span className="movie-card-copy">
        <span className="movie-title">{movie.name}</span>
        {movie.originName && <span className="movie-origin">{movie.originName}</span>}
        <span className="movie-meta">
          {movie.year && <span>{movie.year}</span>}
          {movie.episode && <span>{movie.episode}</span>}
        </span>
      </span>
    </Link>
  );
}

function MovieFilters({
  pathname,
  values,
  includeYear = true,
  categories,
  countries,
}: NonNullable<MovieCatalogProps["filterConfig"]> & { pathname: string }) {
  return (
    <form action={pathname} className="catalog-filters" method="get">
      <label className="catalog-filter">
        <span>Số phim</span>
        <select defaultValue={values.limit} name="limit">
          <option value="">Mặc định (20)</option>
          <option value="10">10 phim</option>
          <option value="20">20 phim</option>
          <option value="40">40 phim</option>
          <option value="60">60 phim</option>
        </select>
      </label>

      {includeYear && (
        <label className="catalog-filter">
          <span>Năm</span>
          <input
            defaultValue={values.year}
            max="9999"
            min="1913"
            name="year"
            placeholder="Tất cả"
            type="number"
          />
        </label>
      )}

      <label className="catalog-filter">
        <span>Loại phim</span>
        <select defaultValue={values.type} name="type">
          <option value="">Tất cả</option>
          <option value="single">Phim lẻ</option>
          <option value="series">Phim bộ</option>
          <option value="hoathinh">Hoạt hình</option>
          <option value="tvshows">TV Shows</option>
        </select>
      </label>

      <label className="catalog-filter">
        <span>Trạng thái</span>
        <select defaultValue={values.status} name="status">
          <option value="">Tất cả</option>
          <option value="trailer">Trailer</option>
          <option value="ongoing">Đang chiếu</option>
          <option value="completed">Hoàn thành</option>
        </select>
      </label>

      {categories && (
        <label className="catalog-filter">
          <span>Thể loại</span>
          <select defaultValue={values.category} name="category">
            <option value="">Tất cả</option>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
      )}

      {countries && (
        <label className="catalog-filter">
          <span>Quốc gia</span>
          <select defaultValue={values.country} name="country">
            <option value="">Tất cả</option>
            {countries.map((country) => (
              <option key={country.slug} value={country.slug}>
                {country.name}
              </option>
            ))}
          </select>
        </label>
      )}

      <div className="catalog-filter-actions">
        <button type="submit">Lọc phim</button>
        <Link href={pathname}>Xóa lọc</Link>
      </div>
    </form>
  );
}

export function MovieCatalog({
  kicker,
  title,
  description,
  movies,
  pagination,
  pathname,
  filters = {},
  filterConfig,
}: MovieCatalogProps) {
  const sectionLabels: Record<string, string> = {
    "danh-sach": "Danh sách phim",
    "the-loai": "Thể loại",
    "quoc-gia": "Quốc gia",
    nam: "Phim theo năm",
    "tim-kiem": "Tìm kiếm",
  };
  const section = pathname.split("/")[1] ?? "";

  return (
    <main className="catalog-page">
      <nav aria-label="Đường dẫn" className="catalog-breadcrumb">
        <Link href="/">Trang chủ</Link>
        <span aria-hidden="true">/</span>
        <span>{sectionLabels[section] ?? "Danh sách phim"}</span>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{title}</span>
      </nav>
      <header className="catalog-heading">
        <p className="catalog-kicker">
          <span>✦</span> {kicker}
        </p>
        <h1>{title}</h1>
        <p className="catalog-description">{description}</p>
        {pagination.totalItems > 0 && (
          <p className="catalog-count">
            {pagination.totalItems.toLocaleString("vi-VN")} bộ phim trong danh sách
          </p>
        )}
      </header>

      {filterConfig && (
        <MovieFilters pathname={pathname} {...filterConfig} />
      )}

      {movies.length > 0 ? (
        <div className="movie-grid">
          {movies.map((movie) => (
            <MovieCard key={movie.slug} movie={movie} />
          ))}
        </div>
      ) : (
        <div className="catalog-empty">
          <span aria-hidden="true">⌕</span>
          <p>Chưa tìm thấy phim phù hợp trong danh sách này.</p>
        </div>
      )}

      {pagination.totalPages > 1 && (
        <nav className="catalog-pagination" aria-label="Phân trang">
          {pagination.currentPage > 1 ? (
            <Link
              href={pageHref(pathname, filters, pagination.currentPage - 1)}
              rel="prev"
            >
              ← Trang trước
            </Link>
          ) : (
            <span className="pagination-disabled">← Trang trước</span>
          )}
          <span>
            Trang <strong>{pagination.currentPage}</strong> / {pagination.totalPages}
          </span>
          {pagination.currentPage < pagination.totalPages ? (
            <Link
              href={pageHref(pathname, filters, pagination.currentPage + 1)}
              rel="next"
            >
              Trang sau →
            </Link>
          ) : (
            <span className="pagination-disabled">Trang sau →</span>
          )}
        </nav>
      )}
    </main>
  );
}

export function MovieCatalogLoading() {
  return (
    <main className="catalog-page" aria-busy="true">
      <div className="catalog-skeleton" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => (
          <div className="catalog-skeleton-card" key={index}>
            <span className="skeleton-poster" />
            <span className="skeleton-title" />
            <span className="skeleton-meta" />
          </div>
        ))}
      </div>
    </main>
  );
}
