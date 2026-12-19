import { TaxonomyCatalogPage } from "../../components/taxonomy-catalog-page";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

export default function GenrePage({ params, searchParams }: PageProps) {
  return (
    <TaxonomyCatalogPage
      apiPath="the-loai"
      kicker="THỂ LOẠI"
      description="Khám phá những bộ phim thuộc thể loại bạn yêu thích."
      params={params}
      searchParams={searchParams}
    />
  );
}
