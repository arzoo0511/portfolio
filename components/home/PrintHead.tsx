// The first set of inks, for the moment before ink.ts takes over.
const INKS = ":root{--hi:#ffe59a;--mid:#c4124f;--hot:#e8265f;--lo:#2f0f39;--paper:#fff5d6}body{background:var(--hi)}";

/** Goes first on every printed page: the colours, and the typeface before anything asks for it. */
export default function PrintHead() {
  return (
    <>
      <style>{INKS}</style>
      <link rel="preload" href="/fonts/archivo.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
    </>
  );
}
