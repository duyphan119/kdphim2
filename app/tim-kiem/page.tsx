import { Suspense } from "react";
import { MovieCatalog, MovieCatalogLoading } from "../components/movie-catalog";
import { fetchMoviePage, normalizePage } from "../lib/movies";

type SearchParams = Promise<{
  keyword?: string | string[];
  page?: string | string[];
}>;

export default function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<MovieCatalogLoading />}>
      <SearchResults searchParams={searchParams} />
    </Suspense>
  );
}

async function SearchResults({ searchParams }: { searchParams: SearchParams }) {
  const { keyword, page } = await searchParams;
  const query = (Array.isArray(keyword) ? keyword[0] : keyword)?.trim() ?? "";

  if (!query) {
    return (
      <main className="catalog-page">
        <section className="catalog-empty search-empty">
          <span aria-hidden="true">☯</span>
          <p className="catalog-kicker">TÌM KIẾM ĐẠO DUYÊN</p>
          <h1>Tìm bộ phim tiếp theo</h1>
          <form action="/tim-kiem" className="catalog-search" method="get">
            <input
              aria-label="Từ khóa tìm kiếm"
              autoComplete="off"
              name="keyword"
              placeholder="Nhập tên phim..."
              type="search"
            />
            <button type="submit">Tìm kiếm <span aria-hidden="true">↗</span></button>
          </form>
        </section>
      </main>
    );
  }

  const currentPage = normalizePage(page);
  const result = await fetchMoviePage("tim-kiem", {
    keyword: query,
    limit: "12",
    page: String(currentPage),
  });

  if (!result) {
    throw new Error("Movie search API returned 404.");
  }

  return (
    <MovieCatalog
      kicker="KẾT QUẢ TÌM KIẾM"
      title={`“${query}”`}
      description="Những câu chuyện được tìm thấy trong vạn giới phim."
      movies={result.items}
      pagination={result.pagination}
      pathname="/tim-kiem"
      filters={{ keyword: query }}
    />
  );
}
