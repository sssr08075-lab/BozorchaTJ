const legacyUrl = "/legacy/index.html";
export default function HomePage() {
  return <main className="marketplace-shell" aria-label="BOZORCHA TJ">
    <iframe className="legacy-marketplace" src={legacyUrl} title="BOZORCHA TJ — версияи амалкунанда" allow="camera; geolocation; clipboard-read; clipboard-write" />
  </main>;
}
