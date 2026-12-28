import { Khustup } from './Khustup';
import { HeroContent } from './HeroContent';

export function Hero() {
  return (
    <section className="summit">
      <div className="wrap summit-inner">
        <HeroContent />
        <div className="terrain">
          <svg className="contours" viewBox="-440 -330 880 660" fill="none" aria-hidden="true">
            {Array.from({ length: 26 }, (_, i) => (
              <path key={i} transform={`rotate(${i * 1.5}) scale(${0.65 + i * 0.052})`}
                d="M-308 20C-300-82-184-61-142-159S-14-199 68-197 155-258 235-192 202-71 269-26 377 69 282 124 199 251 110 205-2 102-79 175-196 233-210 149-318 122-308 20Z" />
            ))}
          </svg>
          <Khustup />
        </div>
      </div>
    </section>
  );
}
