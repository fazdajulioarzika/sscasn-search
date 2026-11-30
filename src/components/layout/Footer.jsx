export default function Footer() {
  return (
    <footer>
      <span>FormasiFinder</span>
      <span>
        Data 2026 dari API portal rekrutmen BKN. Data 2024 dari{" "}
        <a
          href="https://www.kaggle.com/datasets/linkgish/full-formasi-cpns-2024-website-sscasn"
          target="_blank"
          rel="noreferrer"
        >
          dataset linkgish di Kaggle
        </a>
        . Data pelamar dan nilai SKD 2024 dari{" "}
        <a
          href="https://github.com/MBNug/cpns2024-dashboard"
          target="_blank"
          rel="noreferrer"
        >
          MBNug/cpns2024-dashboard
        </a>{" "}
        (
        <a href="/lisensi-data-pelamar.txt" target="_blank" rel="noreferrer">
          lisensi MIT
        </a>
        ), bersumber dari SSCASN. Bukan situs resmi BKN. Periksa informasi resmi
        sebelum mendaftar.
      </span>
      <span className="footer-credit">
        Dibuat oleh{" "}
        <strong>
          <a
            href="https://instagram.com/fazdajulio"
            target="_blank"
            rel="noreferrer"
          >
            fazdajulio
          </a>
        </strong>
      </span>
    </footer>
  );
}
