import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link className="footer-brand" href="/">
        KD<span>PHIM</span>
      </Link>
      <p>Khám phá bộ phim dành cho bạn.</p>
      <span className="footer-seal" aria-hidden="true">✦</span>
    </footer>
  );
}
