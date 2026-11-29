import { ChevronLeft, ChevronRight } from "lucide-react";
import { PAGE_SIZE_OPTIONS } from "../../constants/config";
import { formatNumber } from "../../utils/format";
import { GAP, getPageItems } from "../../utils/pagination";

export default function Pagination({
  page, pageSize, totalPages, totalItems, firstItem, lastItem, onPageChange, changePageSize
}) {
  return (
    <div className="pagination">
      <div className="pagination-info">
        <span>
          Menampilkan {formatNumber(firstItem)}–{formatNumber(lastItem)} dari {formatNumber(totalItems)}
        </span>
        <label>
          Per halaman
          <select value={pageSize} onChange={(event) => changePageSize(Number(event.target.value))}>
            {PAGE_SIZE_OPTIONS.map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>
      </div>

      {totalPages > 1 && (
        <nav className="pagination-pages" aria-label="Halaman hasil">
          <button
            type="button"
            aria-label="Halaman sebelumnya"
            disabled={page === 1}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft size={15} />
          </button>
          {getPageItems(page, totalPages).map((item, index) =>
            item === GAP ? (
              <span key={`${GAP}-${index}`}>…</span>
            ) : (
              <button
                key={item}
                type="button"
                className={item === page ? "active" : ""}
                aria-current={item === page ? "page" : undefined}
                onClick={() => onPageChange(item)}
              >
                {formatNumber(item)}
              </button>
            )
          )}
          <button
            type="button"
            aria-label="Halaman berikutnya"
            disabled={page === totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            <ChevronRight size={15} />
          </button>
        </nav>
      )}
    </div>
  );
}
