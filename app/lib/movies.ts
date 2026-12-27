export type MovieItem = {
  slug: string;
  name: string;
  originName: string;
  posterUrl: string;
  thumbUrl: string;
  year: number | string | null;
  type: string;
  episode: string;
};

export type MovieTaxonomy = {
  name: string;
  slug: string;
};

export type MovieEpisode = {
  name: string;
  link: string;
};

export type MovieEpisodeServer = {
  name: string;
  episodes: MovieEpisode[];
};

export type MovieDetail = {
  slug: string;
  name: string;
  originName: string;
  content: string;
  posterUrl: string;
  thumbUrl: string;
  year: number | string | null;
  type: string;
  status: string;
  time: string;
  episodeCurrent: string;
  episodeTotal: string;
  quality: string;
  language: string;
  rating: string;
  actors: string[];
  directors: string[];
  categories: MovieTaxonomy[];
  countries: MovieTaxonomy[];
  episodeServers: MovieEpisodeServer[];
};

export type MoviePagination = {
  currentPage: number;
  totalPages: number;
  totalItems: number;
};

export type MoviePageData = {
  items: MovieItem[];
  pagination: MoviePagination;
};

export type MovieType = "single" | "series" | "hoathinh" | "tvshows";
export type MovieStatus = "trailer" | "ongoing" | "completed";

export type MovieFilterValues = {
  limit: string;
  year: string;
  type: MovieType | "";
  status: MovieStatus | "";
  category: string;
  country: string;
};

export type MovieFilterSearchParams = Record<
  string,
  string | string[] | undefined
>;

type MovieFilterOptions = {
  includeYear?: boolean;
  includeCategory?: boolean;
  includeCountry?: boolean;
};

export const movieSlugList = [
  "nhat-au-xuan", // Hứa Khải, Châu Dã - cổ trang phục thù trên iQIYI (9/2026)
  "cho-hoang-va-xuong", // Tống Uy Long, Trương Tịnh Nghi - ngôn tình hiện đại gây sốt (7/2026)
  "thien-huong", // Tống Uy Long, Cúc Tịnh Y - tiên hiệp (7/2026), gây tranh luận kịch bản cũ nhưng vẫn hút khách
  "hoa-thuoc-duoc-tim", // Chủ đề kén khán giả hơn, chủ yếu nổi nhờ cảnh quay táo bạo
];

export const movieSlugHot = [
  "truc-ngoc", // "Siêu phẩm" 2026: Trương Lăng Hách, Điền Hi Vi — phá kỷ lục song nền tảng (31.248 Tencent / 10.604 iQIYI), >3.5 tỷ view
  "mac-ly", // Bạch Lộc, Thừa Lỗi — bom tấn hè 2026 (3.95 triệu đặt trước Tencent)
  "tu-da-quy", // Hứa Khải, Điền Hi Vi — gây sốt từ 2025 (mở màn 24.000 điểm Tencent)
  "trieu-tuyet-luc", // Lý Lan Địch, Ngao Thụy Bằng — cổ trang phá án ăn khách trên iQIYI/VieON
  "con-ra-the-thong-gi-nua", // Vương Sở Nhiên, Thừa Lỗi — xuyên sách hài hước rất được lòng giới trẻ
  "nguyet-lan-mat-an", // Nguyệt Lân Ỷ Kỷ: Cúc Tịnh Y, Tăng Thuấn Hy, Trần Đô Linh — phim Quách Kính Minh, tạo hình viral
  "tan-lieu-trai", // Trương Miểu Di, Thường Hoa Sâm — vừa lên sóng 12/2026, đang gây tranh luận/hot search
  "van-so-lenh", // Trương Vân Long — trọng sinh báo thù mới chiếu 12/2026 trên iQIYI
  "tuoc-cot", // Hầu Minh Hạo, Ngải Mễ — cổ trang ngược tâm phát hành 2026
  "bao-chau", // Đại Lộ Oa, Lại Vỹ Minh — phim nhỏ chiếu MangoTV (11/2026), giải trí nhẹ nhàng
];

const movieTypes: MovieType[] = ["single", "series", "hoathinh", "tvshows"];
const movieStatuses: MovieStatus[] = ["trailer", "ongoing", "completed"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function isSlug(value: string): boolean {
  return /^[a-z0-9-]+$/.test(value);
}

export function normalizeMovieFilters(
  params: MovieFilterSearchParams,
  options: MovieFilterOptions = {},
): MovieFilterValues {
  const limitValue = firstValue(params.limit);
  const yearValue = firstValue(params.year);
  const typeValue = firstValue(params.type);
  const statusValue = firstValue(params.status);
  const categoryValue = firstValue(params.category);
  const countryValue = firstValue(params.country);
  const limitNumber = Number(limitValue);

  return {
    limit:
      Number.isInteger(limitNumber) && limitNumber > 0 && limitNumber <= 100
        ? String(limitNumber)
        : "20",
    year:
      options.includeYear !== false &&
      /^\d{4}$/.test(yearValue) &&
      Number(yearValue) >= 1913
        ? yearValue
        : "",
    type: movieTypes.find((type) => type === typeValue) ?? "",
    status: movieStatuses.find((status) => status === statusValue) ?? "",
    category:
      options.includeCategory && isSlug(categoryValue) ? categoryValue : "",
    country: options.includeCountry && isSlug(countryValue) ? countryValue : "",
  };
}

export function serializeMovieFilters(
  filters: MovieFilterValues,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== ""),
  );
}

function toMovie(value: unknown): MovieItem | null {
  if (
    !isRecord(value) ||
    typeof value.slug !== "string" ||
    typeof value.name !== "string"
  ) {
    return null;
  }

  const tmdb = isRecord(value.tmdb) ? value.tmdb : {};

  return {
    slug: value.slug,
    name: value.name,
    originName: typeof value.origin_name === "string" ? value.origin_name : "",
    posterUrl: typeof value.poster_url === "string" ? value.poster_url : "",
    thumbUrl: typeof value.thumb_url === "string" ? value.thumb_url : "",
    year:
      typeof value.year === "number" || typeof value.year === "string"
        ? value.year
        : null,
    type: typeof tmdb.type === "string" ? tmdb.type : "",
    episode:
      typeof value.episode_current === "string" ? value.episode_current : "",
  };
}

function toStringList(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function toTaxonomyList(value: unknown): MovieTaxonomy[] {
  return Array.isArray(value)
    ? value.filter(
        (item): item is MovieTaxonomy =>
          isRecord(item) &&
          typeof item.name === "string" &&
          typeof item.slug === "string",
      )
    : [];
}

function toEpisodeServers(value: unknown): MovieEpisodeServer[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter(
      (
        server,
      ): server is Record<string, unknown> & { server_data: unknown[] } =>
        isRecord(server) && Array.isArray(server.server_data),
    )
    .map((server) => {
      const serverData = server.server_data;
      return {
        name:
          typeof server.server_name === "string"
            ? server.server_name.trim()
            : "",
        episodes: serverData
          .filter(
            (episode): episode is Record<string, unknown> =>
              isRecord(episode) &&
              typeof episode.name === "string" &&
              typeof episode.link_embed === "string",
          )
          .flatMap((episode) => {
            const name = episode.name;
            const embedUrl = episode.link_embed;
            if (typeof name !== "string" || typeof embedUrl !== "string") {
              return [];
            }

            try {
              const link = new URL(embedUrl);
              return link.protocol === "https:"
                ? [{ name, link: link.toString() }]
                : [];
            } catch {
              return [];
            }
          }),
      };
    })
    .filter((server) => server.episodes.length > 0);
}

export async function fetchMovieDetail(
  slug: string,
): Promise<MovieDetail | null> {
  const url = new URL(
    `phim/${encodeURIComponent(slug)}`,
    "https://vsmov.com/api/",
  );
  const response = await fetch(url);
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(
      `Movie API request failed (${response.status}): ${url.pathname}`,
    );
  }

  const payload: unknown = await response.json();
  if (isRecord(payload) && payload.status === false) {
    return null;
  }
  if (
    !isRecord(payload) ||
    payload.status !== true ||
    !isRecord(payload.movie)
  ) {
    throw new Error(`Movie API returned an invalid response: ${url.pathname}`);
  }

  const movie = payload.movie;
  if (typeof movie.slug !== "string" || typeof movie.name !== "string") {
    throw new Error(`Movie API returned an invalid response: ${url.pathname}`);
  }

  const tmdb = isRecord(movie.tmdb) ? movie.tmdb : {};
  return {
    slug: movie.slug,
    name: movie.name,
    originName: typeof movie.origin_name === "string" ? movie.origin_name : "",
    content: typeof movie.content === "string" ? movie.content : "",
    posterUrl: typeof movie.poster_url === "string" ? movie.poster_url : "",
    thumbUrl: typeof movie.thumb_url === "string" ? movie.thumb_url : "",
    year:
      typeof movie.year === "number" || typeof movie.year === "string"
        ? movie.year
        : null,
    type: typeof movie.type === "string" ? movie.type : "",
    status: typeof movie.status === "string" ? movie.status : "",
    time: typeof movie.time === "string" ? movie.time : "",
    episodeCurrent:
      typeof movie.episode_current === "string" ? movie.episode_current : "",
    episodeTotal:
      typeof movie.episode_total === "string" ||
      typeof movie.episode_total === "number"
        ? String(movie.episode_total)
        : "",
    quality: typeof movie.quality === "string" ? movie.quality : "",
    language: typeof movie.lang === "string" ? movie.lang : "",
    rating:
      typeof tmdb.vote_average === "string" ||
      typeof tmdb.vote_average === "number"
        ? String(tmdb.vote_average)
        : "",
    actors: toStringList(movie.actor),
    directors: toStringList(movie.director),
    categories: toTaxonomyList(movie.category),
    countries: toTaxonomyList(movie.country),
    episodeServers: toEpisodeServers(payload.episodes),
  };
}

function toNumber(value: unknown, fallback: number): number {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : fallback;
}

export async function fetchMoviePage(
  endpoint: string,
  params: Record<string, string>,
): Promise<MoviePageData | null> {
  const url = new URL(endpoint, "https://vsmov.com/api/");
  Object.entries(params).forEach(([key, value]) =>
    url.searchParams.set(key, value),
  );

  const response = await fetch(url);
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(
      `Movie API request failed (${response.status}): ${url.pathname}`,
    );
  }

  const payload: unknown = await response.json();
  if (
    !isRecord(payload) ||
    payload.status !== true ||
    !Array.isArray(payload.items) ||
    !isRecord(payload.pagination)
  ) {
    throw new Error(`Movie API returned an invalid response: ${url.pathname}`);
  }

  const pagination = payload.pagination;
  return {
    items: payload.items
      .map(toMovie)
      .filter((movie): movie is MovieItem => movie !== null),
    pagination: {
      currentPage: Math.max(1, toNumber(pagination.currentPage, 1)),
      totalPages: Math.max(1, toNumber(pagination.totalPages, 1)),
      totalItems: toNumber(pagination.totalItems, 0),
    },
  };
}

export function normalizePage(value: string | string[] | undefined): number {
  const parsed = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}
