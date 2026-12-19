import { TaxonomyCatalogPage } from "../../components/taxonomy-catalog-page";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

export default function YearPage({ params, searchParams }: PageProps) {
  return (
    <TaxonomyCatalogPage
      apiPath="nam"
      kicker="PHIM THEO NĂM"
      description="Những bộ phim được ra mắt trong năm này."
      params={params}
      searchParams={searchParams}
    />
  );
}
