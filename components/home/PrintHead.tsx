// The first set of inks, for the moment before ink.ts takes over.
const INKS = ":root{--hi:#ffe59a;--mid:#c4124f;--hot:#e8265f;--lo:#2f0f39;--paper:#fff5d6}body{background:var(--hi)}";

// Every Japanese character the printed pages use; only these are downloaded, so add new ones here.
// One list for all pages: two different ones would replace each other when moving between pages.
const KANJI = "技術経歴音作品論文活動読物連絡採択掲載";

/** Fonts load at runtime like the site fonts in app/layout.tsx, so builds never wait on them. */
export default function PrintHead({ pencil = false }: { pencil?: boolean }) {
  const fonts = [
    "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&display=swap",
    `https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@900&text=${encodeURIComponent(KANJI)}&display=swap`,
    ...(pencil ? ["https://fonts.googleapis.com/css2?family=Nanum+Pen+Script&display=swap"] : []),
  ];
  return (
    <>
      <style>{INKS}</style>
      {fonts.map((href) => (
        <link key={href} rel="stylesheet" href={href} precedence="default" />
      ))}
    </>
  );
}
