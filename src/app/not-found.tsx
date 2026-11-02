export default function NotFound() {
  return (
    <div className="page">
      <div className="empty-state">
        <span className="eyebrow" style={{ justifyContent: 'center' }}>
          404
        </span>
        <h1>Цієї сторінки ще немає</h1>
        <p>Поверніться до бібліотеки та оберіть доступний курс.</p>
        <a href="/" className="button primary">
          До бібліотеки
        </a>
      </div>
    </div>
  );
}
