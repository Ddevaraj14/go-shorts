import logoIcon from '../assets/logo-icon.svg';

export default function Logo({ className = "" }) {
  return (
    <div className={`logo ${className}`}>
      <img src={logoIcon} alt="" className="logo-icon" />
      <div className="logo-text">
        <span className="logo-brand">Synamedia</span>
        <span className="logo-product">GO Shorts</span>
      </div>
    </div>
  );
}
