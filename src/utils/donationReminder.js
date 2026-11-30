import { DONATION_REMIND_HOURS } from "../constants/donation";

const KEY = "formasi-donasi-terakhir";

// localStorage bisa diblokir browser, jadi selalu dibungkus try.
export function shouldShowDonation() {
  try {
    const last = Number(localStorage.getItem(KEY)) || 0;
    return Date.now() - last >= DONATION_REMIND_HOURS * 60 * 60 * 1000;
  } catch {
    return true;
  }
}

export function markDonationShown() {
  try {
    localStorage.setItem(KEY, String(Date.now()));
  } catch {
    // Tidak masalah: modal hanya akan muncul lagi saat dimuat ulang.
  }
}
