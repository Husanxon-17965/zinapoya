// Quiet page background: a faint dot grid near the top and two very slow light washes
// (brand blue and cherry). Nothing moves fast or asks for attention. Hidden from screen readers.
export default function Backdrop() {
  return (
    <div className="backdrop" aria-hidden>
      <span className="backdrop__wash backdrop__wash--blue" />
      <span className="backdrop__wash backdrop__wash--cherry" />
      <span className="backdrop__grid" />
    </div>
  );
}
