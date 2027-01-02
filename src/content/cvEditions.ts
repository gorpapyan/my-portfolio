// Update the fingerprints only after independently reviewing each English PDF.
// The hosted identity is the signed-out M0.4 capture.
export const cvEditions = {
  hosted: {
    name: 'Gor_Papyan_CV.pdf',
    bytes: 6388,
    sha256: '14e27e2a7f37d27cddf43e02738227f9994d24109350ce0bb7f7617988c48b31',
  },
  compact: {
    name: 'Gor_Papyan_CV_compact_en.pdf',
    bytes: 6388,
    sha256: '0ed93925f1e9ab88e2b068a6f89c37397949a10cb1e2cc0abbe4e23a2be8a797',
  },
} as const;

export type Edition = keyof typeof cvEditions;

// Gor approved this compact PDF for the M0.4 hosted edition at M1.6.
// Keep this decision separate from the manifest so changing either file retires it.
export function compactApproved(hosted: string, compact: string, configured?: string) {
  return hosted === '14e27e2a7f37d27cddf43e02738227f9994d24109350ce0bb7f7617988c48b31'
    && compact === '0ed93925f1e9ab88e2b068a6f89c37397949a10cb1e2cc0abbe4e23a2be8a797'
    && (configured === undefined || configured === compact);
}
