import { marqueeItems } from '../data/portfolioData';
import './TechStrip.css';
export default function TechStrip() {
  const doubled = [...marqueeItems, ...marqueeItems];
  return (
    <div className="tech-strip">
      <div className="strip-track">
        {doubled.map(({ label, Icon, color }, i) => (
          <div key={i} className="strip-item">
            <Icon style={{ color, fontSize: '1.1rem', flexShrink: 0 }} />
            <span>{label}</span>
            <span className="strip-sep">&#10022;</span>
          </div>
        ))}
      </div>
    </div>
  );
}
