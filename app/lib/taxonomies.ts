export type TaxonomyOption = {
  name: string;
  slug: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function fetchTaxonomyOptions(
  apiPath: "the-loai" | "quoc-gia",
): Promise<TaxonomyOption[]> {
  const url = new URL(apiPath, "https://vsmov.com/api/");
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Taxonomy API request failed (${response.status}): ${url.pathname}`);
  }

  const payload: unknown = await response.json();
  const data = isRecord(payload) && isRecord(payload.data) ? payload.data : null;
  if (!data || !Array.isArray(data.items)) {
    throw new Error(`Taxonomy API returned an invalid response: ${url.pathname}`);
  }

  return data.items.filter(
    (item): item is TaxonomyOption =>
      isRecord(item) && typeof item.name === "string" && typeof item.slug === "string",
  );
}
