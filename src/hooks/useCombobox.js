import { useEffect, useState } from "react";

// Mengatur buka/tutup daftar saran dan navigasi keyboard.
export function useCombobox({ listId, onChoose }) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const activeId = open && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined;

  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  const show = () => {
    setOpen(true);
    setActiveIndex(-1);
  };

  const hide = () => {
    setOpen(false);
    setActiveIndex(-1);
  };

  const choose = (value) => {
    onChoose(value);
    hide();
  };

  const handleKeyDown = (event, items) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setOpen(true);
        setActiveIndex((index) => Math.min(index + 1, items.length - 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((index) => Math.max(index - 1, 0));
        break;
      case "Enter":
        // Enter pada saran mengisi kolom. Selain itu, form dikirim (filter diterapkan).
        if (open && items[activeIndex]) {
          event.preventDefault();
          choose(items[activeIndex]);
        } else {
          hide();
        }
        break;
      case "Escape":
        hide();
        break;
      default:
    }
  };

  return { open, activeIndex, activeId, show, hide, choose, handleKeyDown };
}
