import mark from './lantern.svg';

export function Brand() {
  return (
    <div className="tp-brand">
      <img src={mark} alt="" width="36" height="36" />
      <span>First Lantern</span>
    </div>
  );
}
