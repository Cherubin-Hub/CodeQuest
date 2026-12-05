import { roadPoints } from "@/components/journey/roadGeometry";

/** Skeleton of the quest road: hero card, a chapter banner and a few road stops. */
export default function Loading() {
  const pts = roadPoints(5);
  return (
    <div aria-hidden>
      <div className="sk h-[118px] rounded-[22px]" />
      <div className="sk mb-[26px] mt-[34px] h-[74px] rounded-[18px]" />
      <div className="relative mx-auto h-[640px] w-full max-w-[420px]">
        {pts.map((p, i) => (
          <div
            key={i}
            className="sk absolute rounded-[50%]"
            style={{ left: `calc(${(p.x / 420) * 100}% - 35px)`, top: p.y - 32, width: i === 2 ? 86 : 70, height: i === 2 ? 78 : 64 }}
          />
        ))}
      </div>
    </div>
  );
}
