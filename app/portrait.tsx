export function Portrait() {
  return (
    <div className="portrait">
      <div className="print" data-build="photo">
        {/* The portrait retains the photograph's full composition. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/Abhilash.jpeg"
          width={1086}
          height={1448}
          alt="Abhilash Maurya"
        />
      </div>
      <div className="reticle" data-build="frame" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}
