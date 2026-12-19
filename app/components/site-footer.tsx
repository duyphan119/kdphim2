import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link className="footer-brand" href="/">
        KD<span>PHIM</span>
      </Link>
      <p>Chốn dừng chân giữa vạn giới phim.</p>
      <span className="footer-seal" aria-hidden="true">
        道
      </span>
    </footer>
  );
}
