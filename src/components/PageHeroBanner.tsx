import type { ReactNode } from 'react';

export interface HeroStat {
  value: string | number;
  label: string;
}

interface PageHeroBannerProps {
  imageSrc: string;
  imageAlt: string;
  badge: string;
  badgeIcon?: ReactNode;
  title: string;
  description: string;
  actions?: ReactNode;
  stats?: HeroStat[];
  imagePositionClass?: string;
}

/**
 * Floating deep-navy (#16233B) hero banner with smooth cursor-responsive
 * parallax depth on the right-side 3D artwork (razor-sharp at rest, glides
 * smoothly on mouse movement — real-app interactive polish).
 */
export function PageHeroBanner({
  imageSrc,
  imageAlt,
  badge,
  badgeIcon,
  title,
  description,
  actions,
  stats,
  imagePositionClass = 'object-center',
}: PageHeroBannerProps) {
  return (
    <div className="animate-fade-up relative overflow-hidden rounded-[28px] border border-white/60 bg-ink shadow-floating">
      {/* Drifting ambient light-navy glow orbs */}
      <div
        className="animate-orb-a pointer-events-none absolute -left-16 -top-16 h-60 w-60 rounded-full blur-3xl"
        style={{ background: 'rgba(96, 155, 232, 0.30)' }}
      />
      <div
        className="animate-orb-b pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full blur-3xl"
        style={{ background: 'rgba(147, 197, 253, 0.20)' }}
      />
      {/* Subtle moving diagonal shimmer sweep */}
      <div
        className="animate-light-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3"
        style={{
          background:
            'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(214,232,255,0.22) 50%, rgba(255,255,255,0) 100%)',
        }}
      />

      <div className="relative z-10 grid grid-cols-1 items-stretch md:grid-cols-[1.08fr_0.92fr]">
        {/* Left: Crisp Typography, CTAs & Stat Pills */}
        <div className="flex flex-col justify-center p-6 sm:p-8">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#DCE8F8] backdrop-blur-md">
              {badgeIcon}
              {badge}
            </span>

            <h2 className="mt-3 font-display text-xl font-extrabold leading-snug text-white sm:text-2xl">
              {title}
            </h2>

            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-white/80 sm:text-[13px]">
              {description}
            </p>
          </div>

          {(actions || (stats && stats.length > 0)) && (
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {actions}
              {stats && stats.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {stats.map((stat) => (
                    <div
                      key={stat.label}
                      className="inline-flex items-baseline gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 backdrop-blur-md"
                    >
                      <span className="font-display text-sm font-extrabold text-white">
                        {stat.value}
                      </span>
                      <span className="text-[10.5px] font-medium text-[#DCE8F8]">
                        {stat.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Crisp uncropped artwork with continuous cinematic Ken Burns drift */}
        <div className="relative min-h-[210px] overflow-hidden md:min-h-[250px]">
          <img
            src={imageSrc}
            alt={imageAlt}
            className={`animate-ken-burns-banner h-full w-full object-cover ${imagePositionClass}`}
            style={{
              WebkitMaskImage:
                'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.45) 14%, black 32%, black 100%)',
              maskImage:
                'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.45) 14%, black 32%, black 100%)',
            }}
          />
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-10 md:hidden"
            style={{
              background: 'linear-gradient(180deg, #16233B 0%, rgba(22,35,59,0) 100%)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
