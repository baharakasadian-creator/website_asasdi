export default function Home() {
  return (
    <main className="login-wrap">
      <div className="login-card">
        <h1>Masoud. A.F</h1>
        <p>Welcome to Masoud A.F Official Website</p>

        <a className="button button-primary" href="/fa">
          فارسی
        </a>

        <a
          className="button button-outline"
          style={{ color: "var(--navy)", borderColor: "var(--line)" }}
          href="/en"
        >
          English
        </a>
      </div>
    </main>
  );
}
