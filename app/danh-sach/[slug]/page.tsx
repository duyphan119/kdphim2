import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MovieCatalog, MovieCatalogLoading } from "../../components/movie-catalog";
import {
  fetchMoviePage,
  normalizeMovieFilters,
  normalizePage,
  serializeMovieFilters,
} from "../../lib/movies";
import { fetchTaxonomyOptions } from "../../lib/taxonomies";

type ListingParams = Promise<{ slug: string }>;
type ListingSearchParams = Promise<Record<string, string | string[] | undefined>>;

const listingTitles: Record<string, string> = {
  "4k": "Phim 4K",
  "dang-chieu": "Phim đang chiếu",
  "long-tieng": "Phim lồng tiếng",
  "phim-bo": "Phim bộ",
  "phim-chieu-rap": "Phim chiếu rạp",
  "phim-le": "Phim lẻ",
  "phim-moi": "Phim mới",
  subteam: "Phim Subteam",
  "thuyet-minh": "Phim thuyết minh",
};

export default function MovieListPage({
  params,
  searchParams,
}: {
  params: ListingParams;
  searchParams: ListingSearchParams;
}) {
  return (
    <Suspense fallback={<MovieCatalogLoading />}>
      <MovieList params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function MovieList({
  params,
  searchParams,
}: {
  params: ListingParams;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ slug }, filters] = await Promise.all([params, searchParams]);
  const currentPage = normalizePage(filters.page);
  const filterValues = normalizeMovieFilters(filters, {
    includeCategory: true,
    includeCountry: true,
  });

  if (!/^[a-z0-9-]+$/.test(slug)) {
    notFound();
  }

  const [result, categories, countries] = await Promise.all([
    fetchMoviePage(`danh-sach/${encodeURIComponent(slug)}`, {
      ...serializeMovieFilters(filterValues),
      page: String(currentPage),
    }),
    fetchTaxonomyOptions("the-loai"),
    fetchTaxonomyOptions("quoc-gia"),
  ]);
  if (!result) {
    notFound();
  }

  const title =
    listingTitles[slug] ??
    slug
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

  return (
    <MovieCatalog
      kicker="DANH SÁCH PHIM"
      title={title}
      description="Những bộ phim đang chờ bạn khai mở hành trình."
      movies={result.items}
      pagination={result.pagination}
      pathname={`/danh-sach/${slug}`}
      filters={serializeMovieFilters(filterValues)}
      filterConfig={{
        values: filterValues,
        categories,
        countries,
      }}
    />
  );
}
