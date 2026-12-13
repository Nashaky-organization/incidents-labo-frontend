export default function GrilleKpi({ items }) {
  return (
    <div className="grille-kpi">
      {items.map((item) => (
        <div key={item.label} className={`carte-kpi ${item.variante ? `carte-kpi--${item.variante}` : ''}`}>
          <span className="carte-kpi__label">{item.label}</span>
          <strong className="carte-kpi__valeur">{item.valeur}</strong>
        </div>
      ))}
    </div>
  );
}