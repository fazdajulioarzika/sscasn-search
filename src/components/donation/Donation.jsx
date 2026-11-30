import { useEffect, useState } from "react";
import { DONATION_DELAY_MS } from "../../constants/donation";
import { markDonationShown, shouldShowDonation } from "../../utils/donationReminder";
import { loadTrakteerButton, openTrakteer } from "../../utils/trakteer";
import DonationModal from "./DonationModal";
import "./donation.css";

export default function Donation() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let active = true;
    let timer;

    // Modal baru ditampilkan setelah tombol Trakteer siap dipakai.
    loadTrakteerButton()
      .then(() => {
        if (!active || !shouldShowDonation()) return;

        timer = setTimeout(() => {
          // Jangan menimpa modal lain, misalnya detail formasi.
          if (document.querySelector("dialog[open]")) return;
          markDonationShown();
          setOpen(true);
        }, DONATION_DELAY_MS);
      })
      // Misalnya diblokir pemblokir iklan: web tetap jalan tanpa donasi.
      .catch(() => {});

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  const handleDonate = () => {
    setOpen(false);
    openTrakteer();
  };

  if (!open) return null;

  return <DonationModal onClose={() => setOpen(false)} onDonate={handleDonate} />;
}
