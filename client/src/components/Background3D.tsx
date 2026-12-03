/** Fixed, decorative CSS-3D perspective grid backdrop (static for smooth compositing). */
export function Background3D() {
  return (
    <div className="bg-3d" aria-hidden="true">
      <div className="bg-3d-grid" />
    </div>
  );
}
