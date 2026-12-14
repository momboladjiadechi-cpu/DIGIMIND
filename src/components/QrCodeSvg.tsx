interface QrCodeSvgProps {
  value: string;
  size?: number;
}

export function QrCodeSvg({ value, size = 104 }: QrCodeSvgProps) {
  // Deterministic pseudo-QR matrix derived from booking reference
  const cells = 15;
  const matrix: boolean[][] = [];
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const isFinder = (r: number, c: number) => {
    const inTL = r < 4 && c < 4;
    const inTR = r < 4 && c >= cells - 4;
    const inBL = r >= cells - 4 && c < 4;
    return inTL || inTR || inBL;
  };

  for (let r = 0; r < cells; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < cells; c++) {
      if (isFinder(r, c)) {
        const lr = r < 4 ? r : r - (cells - 4);
        const lc = c < 4 ? c : c - (cells - 4);
        const border = lr === 0 || lr === 3 || lc === 0 || lc === 3;
        const center = lr >= 1 && lr <= 2 && lc >= 1 && lc <= 2;
        row.push(border || center);
      } else {
        const seed = Math.imul(hash ^ (r * 31 + c * 17), 2246822507);
        row.push(((seed >>> 0) % 10) > 4);
      }
    }
    matrix.push(row);
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${cells} ${cells}`}
      role="img"
      aria-label={`Code billet ${value}`}
      className="rounded-lg bg-[#FFFCF6] p-1.5"
    >
      {matrix.map((row, r) =>
        row.map((filled, c) =>
          filled ? (
            <rect
              key={`${r}-${c}`}
              x={c}
              y={r}
              width={0.92}
              height={0.92}
              rx={0.12}
              fill="#3B2212"
            />
          ) : null,
        ),
      )}
    </svg>
  );
}
