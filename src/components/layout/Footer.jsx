export default function Footer() {
  return (
    <footer>
      <span>FormasiFinder</span>
      <span>
        Data formasi 2026, data 2024, jumlah pelamar, serta nilai SKD dan SKB dari{" "}
        <a href="https://github.com/MBNug/cpns2024-dashboard" target="_blank" rel="noreferrer">
          MBNug/cpns2024-dashboard
        </a>{" "}
        (<a href="/lisensi-data-pelamar.txt" target="_blank" rel="noreferrer">lisensi MIT</a>),
        bersumber dari SSCASN. Bukan situs resmi BKN. Periksa informasi resmi sebelum mendaftar.
      </span>
      <span className="footer-credit">
        Dibuat oleh <strong>fazdajulio</strong>
      </span>
    </footer>
  );
}
