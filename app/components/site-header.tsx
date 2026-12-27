"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ThemeToggle from "./theme-toggle";

type Movie = {
  slug: string;
  name: string;
  originName: string;
  posterUrl: string;
  year: number | string | null;
  type: string;
};

type SearchStatus = "idle" | "loading" | "success" | "error";
type TaxonomyStatus = "loading" | "ready" | "error";
type TaxonomyType = "genres" | "countries" | "years";

type TaxonomyItem = {
  name: string;
  slug: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function toMovie(value: unknown): Movie | null {
  if (!isRecord(value) || typeof value.slug !== "string" || typeof value.name !== "string") {
    return null;
  }

  const tmdb = isRecord(value.tmdb) ? value.tmdb : {};
  const posterUrl = typeof value.poster_url === "string" ? value.poster_url : "";

  return {
    slug: value.slug,
    name: value.name,
    originName: typeof value.origin_name === "string" ? value.origin_name : "",
    posterUrl,
    year:
      typeof value.year === "number" || typeof value.year === "string"
        ? value.year
        : null,
    type: typeof tmdb.type === "string" ? tmdb.type : "",
  };
}

function toTaxonomyItem(value: unknown): TaxonomyItem | null {
  if (!isRecord(value) || typeof value.name !== "string" || typeof value.slug !== "string") {
    return null;
  }

  return { name: value.name, slug: value.slug };
}

function TaxonomyNavItem({
  type,
  label,
  path,
  items,
  status,
  isOpen,
  isDrawer = false,
  onOpen,
  onClose,
  onNavigate,
}: {
  type: TaxonomyType;
  label: string;
  path: string;
  items: TaxonomyItem[];
  status: TaxonomyStatus;
  isOpen: boolean;
  isDrawer?: boolean;
  onOpen: (type: TaxonomyType) => void;
  onClose: () => void;
  onNavigate?: () => void;
}) {
  const menuId = `${isDrawer ? "drawer-" : ""}${type}-menu`;

  return (
    <div
      className={`nav-item-menu ${type}-menu${isOpen ? " menu-open" : ""}${isDrawer ? " drawer-taxonomy" : ""}`}
      onMouseEnter={isDrawer ? undefined : () => onOpen(type)}
      onMouseLeave={isDrawer ? undefined : onClose}
    >
      <button
        aria-controls={menuId}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className="nav-link nav-menu-trigger"
        onClick={() => (isDrawer && isOpen ? onClose() : onOpen(type))}
        type="button"
      >
        {label}
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="m2.5 4.5 3.5 3 3.5-3" />
        </svg>
      </button>
      {isOpen && (
        <div className="nav-dropdown" id={menuId} role="menu">
          <div className="taxonomy-heading">
            <span>{label}</span>
            {status === "ready" && <span>{items.length}</span>}
          </div>
          {status === "loading" && (
            <p className="taxonomy-message">
              <span className="loading-dot" />
              Đang tải danh sách...
            </p>
          )}
          {status === "error" && (
            <p className="taxonomy-message taxonomy-error">
              Không thể tải danh sách. Vui lòng thử lại sau.
            </p>
          )}
          {status === "ready" && (
            <ul className="taxonomy-list">
              {items.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/${path}/${encodeURIComponent(item.slug)}`}
                    role="menuitem"
                    onClick={onNavigate}
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4.2 4.2" />
    </svg>
  );
}

function FilmIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M7 4v16M17 4v16M3 9h4m-4 6h4m10-6h4m-4 6h4" />
    </svg>
  );
}

export default function SiteHeader() {
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState<Movie[]>([]);
  const [status, setStatus] = useState<SearchStatus>("idle");
  const [isOpen, setIsOpen] = useState(false);
  const [genres, setGenres] = useState<TaxonomyItem[]>([]);
  const [countries, setCountries] = useState<TaxonomyItem[]>([]);
  const [years, setYears] = useState<TaxonomyItem[]>([]);
  const [taxonomyStatus, setTaxonomyStatus] = useState<TaxonomyStatus>("loading");
  const [openMenu, setOpenMenu] = useState<TaxonomyType | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const trimmedQuery = query.trim();

  useEffect(() => {
    const currentYear = new Date().getFullYear();
    setYears(
      Array.from({ length: Math.max(0, currentYear - 1912) }, (_, index) => {
        const year = String(currentYear - index);
        return {
          name: year,
          slug: year,
        };
      }),
    );
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTaxonomy() {
      try {
        const [genresResponse, countriesResponse] = await Promise.all([
          fetch("https://vsmov.com/api/the-loai", { signal: controller.signal }),
          fetch("https://vsmov.com/api/quoc-gia", { signal: controller.signal }),
        ]);

        if (!genresResponse.ok || !countriesResponse.ok) {
          throw new Error(
            `Không thể tải danh mục (${genresResponse.status}, ${countriesResponse.status}).`,
          );
        }

        const [genresPayload, countriesPayload]: unknown[] = await Promise.all([
          genresResponse.json(),
          countriesResponse.json(),
        ]);
        const genresData =
          isRecord(genresPayload) && isRecord(genresPayload.data)
            ? genresPayload.data
            : null;
        const countriesData =
          isRecord(countriesPayload) && isRecord(countriesPayload.data)
            ? countriesPayload.data
            : null;

        if (
          !genresData ||
          !countriesData ||
          !Array.isArray(genresData.items) ||
          !Array.isArray(countriesData.items)
        ) {
          throw new Error("Dữ liệu thể loại hoặc quốc gia không hợp lệ.");
        }

        setGenres(
          genresData.items
            .map(toTaxonomyItem)
            .filter((item): item is TaxonomyItem => item !== null),
        );
        setCountries(
          countriesData.items
            .map(toTaxonomyItem)
            .filter((item): item is TaxonomyItem => item !== null),
        );
        setTaxonomyStatus("ready");
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        console.error("Could not load movie categories:", error);
        setTaxonomyStatus("error");
      }
    }

    void loadTaxonomy();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!trimmedQuery) {
      setMovies([]);
      setStatus("idle");
      return;
    }

    setMovies([]);
    setStatus("loading");
    const controller = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          keyword: trimmedQuery,
          limit: "12",
          page: "1",
        });
        const response = await fetch(`https://vsmov.com/api/tim-kiem?${params}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Tìm kiếm không thành công (${response.status}).`);
        }

        const payload: unknown = await response.json();
        const items =
          isRecord(payload) && Array.isArray(payload.items) ? payload.items : [];
        setMovies(items.map(toMovie).filter((movie): movie is Movie => movie !== null));
        setStatus("success");
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        console.error("Movie search failed:", error);
        setMovies([]);
        setStatus("error");
      }
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [trimmedQuery]);

  useEffect(() => {
    if (!isDrawerOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isDrawerOpen]);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node) {
        if (!searchRef.current?.contains(event.target)) {
          setIsOpen(false);
        }
        if (
          !navRef.current?.contains(event.target) &&
          !drawerRef.current?.contains(event.target)
        ) {
          setOpenMenu(null);
        }
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setIsOpen(false);
    }
  }

  function handleHeaderKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") {
      setIsOpen(false);
      setOpenMenu(null);
      setIsDrawerOpen(false);
    }
  }

  function closeDrawer() {
    setOpenMenu(null);
    setIsDrawerOpen(false);
  }

  return (
    <header className="site-header" onKeyDown={handleHeaderKeyDown}>
      <div className="header-inner">
        <Link className="brand" href="/" aria-label="KDPHIM - Trang chủ">
          <span className="brand-name">
            KD<span>Phim</span>
          </span>
        </Link>

        <button
          aria-controls="mobile-navigation-drawer"
          aria-expanded={isDrawerOpen}
          aria-label={isDrawerOpen ? "Đóng menu" : "Mở menu"}
          className="mobile-menu-toggle"
          onClick={() => setIsDrawerOpen((current) => !current)}
          type="button"
        >
          <span />
          <span />
          <span />
        </button>

        <nav className="main-nav" aria-label="Điều hướng chính" ref={navRef}>
          <Link className="nav-link" href="/">
            Trang chủ
          </Link>
          <Link className="nav-link" href="/danh-sach/phim-le">
            Phim lẻ
          </Link>
          <Link className="nav-link" href="/danh-sach/phim-bo">
            Phim bộ
          </Link>
          <TaxonomyNavItem
            type="genres"
            label="Thể loại"
            path="the-loai"
            items={genres}
            status={taxonomyStatus}
            isOpen={openMenu === "genres"}
            onOpen={setOpenMenu}
            onClose={() => setOpenMenu(null)}
          />
          <TaxonomyNavItem
            type="countries"
            label="Quốc gia"
            path="quoc-gia"
            items={countries}
            status={taxonomyStatus}
            isOpen={openMenu === "countries"}
            onOpen={setOpenMenu}
            onClose={() => setOpenMenu(null)}
          />
          <TaxonomyNavItem
            type="years"
            label="Năm"
            path="nam"
            items={years}
            status="ready"
            isOpen={openMenu === "years"}
            onOpen={setOpenMenu}
            onClose={() => setOpenMenu(null)}
          />
        </nav>

        {isDrawerOpen && (
          <div className="mobile-drawer">
            <button
              aria-label="Đóng menu điều hướng"
              className="drawer-backdrop"
              onClick={closeDrawer}
              type="button"
            />
            <aside
              aria-label="Menu điều hướng"
              aria-modal="true"
              className="drawer-panel"
              id="mobile-navigation-drawer"
              ref={drawerRef}
              role="dialog"
            >
              <div className="drawer-heading">
                <Link
                  className="brand"
                  href="/"
                  onClick={closeDrawer}
                  aria-label="KDPHIM - Trang chủ"
                >
                  <span className="brand-name">
                    KD<span>Phim</span>
                  </span>
                </Link>
                <button
                  aria-label="Đóng menu"
                  className="drawer-close"
                  onClick={closeDrawer}
                  type="button"
                >
                  ×
                </button>
              </div>
              <p className="drawer-caption">KHÁM PHÁ THẾ GIỚI ĐIỆN ẢNH</p>
              <nav className="drawer-nav" aria-label="Điều hướng di động">
                <Link className="drawer-nav-link" href="/" onClick={closeDrawer}>
                  <span>01</span> Trang chủ
                </Link>
                <Link
                  className="drawer-nav-link"
                  href="/danh-sach/phim-le"
                  onClick={closeDrawer}
                >
                  <span>02</span> Phim lẻ
                </Link>
                <Link
                  className="drawer-nav-link"
                  href="/danh-sach/phim-bo"
                  onClick={closeDrawer}
                >
                  <span>03</span> Phim bộ
                </Link>
                <TaxonomyNavItem
                  type="genres"
                  label="Thể loại"
                  path="the-loai"
                  items={genres}
                  status={taxonomyStatus}
                  isOpen={openMenu === "genres"}
                  isDrawer
                  onOpen={setOpenMenu}
                  onClose={() => setOpenMenu(null)}
                  onNavigate={closeDrawer}
                />
                <TaxonomyNavItem
                  type="countries"
                  label="Quốc gia"
                  path="quoc-gia"
                  items={countries}
                  status={taxonomyStatus}
                  isOpen={openMenu === "countries"}
                  isDrawer
                  onOpen={setOpenMenu}
                  onClose={() => setOpenMenu(null)}
                  onNavigate={closeDrawer}
                />
                <TaxonomyNavItem
                  type="years"
                  label="Năm"
                  path="nam"
                  items={years}
                  status="ready"
                  isOpen={openMenu === "years"}
                  isDrawer
                  onOpen={setOpenMenu}
                  onClose={() => setOpenMenu(null)}
                  onNavigate={closeDrawer}
                />
              </nav>
              <div className="drawer-footnote">
                <span>✦</span> Phim hay, cập nhật mỗi ngày
              </div>
            </aside>
          </div>
        )}

        <div className="search-wrap" ref={searchRef}>
          <form
            action="/tim-kiem"
            method="get"
            className="search-box"
            role="search"
          >
            <button aria-label="Tìm kiếm" className="search-submit" type="submit">
              <SearchIcon />
            </button>
            <input
              aria-label="Tìm kiếm phim"
              aria-autocomplete="list"
              aria-controls="movie-search-results"
              aria-expanded={isOpen && Boolean(trimmedQuery)}
              autoComplete="off"
              onChange={(event) => {
                setQuery(event.target.value);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              onKeyDown={handleKeyDown}
              name="keyword"
              placeholder="Tìm phim, diễn viên..."
              role="combobox"
              value={query}
            />
            {query && (
              <button
                aria-label="Xóa nội dung tìm kiếm"
                className="search-clear"
                onClick={() => {
                  setQuery("");
                  setIsOpen(true);
                }}
                type="button"
              >
                ×
              </button>
            )}
          </form>

          {isOpen && trimmedQuery && (
            <div className="search-dropdown" id="movie-search-results">
              {status === "loading" && (
                <p className="search-message">
                  <span className="loading-dot" />
                  Đang tìm phim...
                </p>
              )}
              {status === "error" && (
                <p className="search-message search-error">
                  Không thể tải kết quả. Vui lòng thử lại.
                </p>
              )}
              {status === "success" && movies.length === 0 && (
                <p className="search-message">
                  Không tìm thấy phim phù hợp với “{trimmedQuery}”.
                </p>
              )}
              {status === "success" && movies.length > 0 && (
                <>
                  <p className="search-heading">Kết quả tìm kiếm</p>
                  <ul className="search-results">
                    {movies.map((movie) => (
                      <li key={movie.slug}>
                        <Link
                          className="search-result"
                          href={`/phim/${encodeURIComponent(movie.slug)}`}
                        >
                          {movie.posterUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img alt="" className="result-poster" src={movie.posterUrl} />
                          ) : (
                            <span className="result-poster poster-placeholder">
                              <FilmIcon />
                            </span>
                          )}
                          <span className="result-copy">
                            <span className="result-title">{movie.name}</span>
                            <span className="result-meta">
                              {movie.originName && <span>{movie.originName}</span>}
                              {movie.year && <span>{movie.year}</span>}
                              {movie.type && (
                                <span>{movie.type === "tv" ? "Phim bộ" : "Phim lẻ"}</span>
                              )}
                            </span>
                          </span>
                          <span className="result-arrow" aria-hidden="true">
                            ↗
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}
