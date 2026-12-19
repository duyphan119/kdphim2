import { TaxonomyCatalogPage } from "../../components/taxonomy-catalog-page";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

export default function CountryPage({ params, searchParams }: PageProps) {
  return (
    <TaxonomyCatalogPage
      apiPath="quoc-gia"
      kicker="QUỐC GIA"
      description="Khám phá những câu chuyện điện ảnh từ khắp nơi trên thế giới."
      params={params}
      searchParams={searchParams}
    />
  );
}
