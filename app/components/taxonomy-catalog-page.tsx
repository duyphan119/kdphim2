import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MovieCatalog, MovieCatalogLoading } from "./movie-catalog";
import {
  fetchMoviePage,
  normalizeMovieFilters,
  normalizePage,
  serializeMovieFilters,
} from "../lib/movies";
import { fetchTaxonomyOptions } from "../lib/taxonomies";

type TaxonomyCatalogPageProps = {
  apiPath: "the-loai" | "quoc-gia" | "nam";
  kicker: string;
  description: string;
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

export function TaxonomyCatalogPage({
  apiPath,
  kicker,
  description,
  params,
  searchParams,
}: TaxonomyCatalogPageProps) {
  return (
    <Suspense fallback={<MovieCatalogLoading />}>
      <TaxonomyCatalog
        apiPath={apiPath}
        kicker={kicker}
        description={description}
        params={params}
        searchParams={searchParams}
      />
    </Suspense>
  );
}

async function TaxonomyCatalog({
  apiPath,
  kicker,
  description,
  params,
  searchParams,
}: TaxonomyCatalogPageProps) {
  const [{ slug }, filters] = await Promise.all([params, searchParams]);
  const currentPage = normalizePage(filters.page);
  const filterValues = normalizeMovieFilters(filters, {
    includeYear: apiPath !== "nam",
  });
  if (!/^[a-z0-9-]+$/.test(slug)) {
    notFound();
  }
  if (
    apiPath === "nam" &&
    (!/^\d{4}$/.test(slug) || Number(slug) < 1913)
  ) {
    notFound();
  }

  const [result, taxonomyOptions] = await Promise.all([
    fetchMoviePage(`${apiPath}/${encodeURIComponent(slug)}`, {
      ...serializeMovieFilters(filterValues),
      page: String(currentPage),
    }),
    apiPath === "nam" ? Promise.resolve(null) : fetchTaxonomyOptions(apiPath),
  ]);
  const taxonomyName =
    apiPath === "nam"
      ? slug
      : taxonomyOptions?.find((item) => item.slug === slug)?.name;
  if (!result || !taxonomyName) {
    notFound();
  }

  return (
    <MovieCatalog
      kicker={kicker}
      title={apiPath === "nam" ? `Phim năm ${taxonomyName}` : taxonomyName}
      description={description}
      movies={result.items}
      pagination={result.pagination}
      pathname={`/${apiPath}/${slug}`}
      filters={serializeMovieFilters(filterValues)}
      filterConfig={{
        values: filterValues,
        includeYear: apiPath !== "nam",
      }}
    />
  );
}
