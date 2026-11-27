/**
 * HeroIllustration: Matches the exact 3D visual from the MID reference screenshot.
 * Features the translucent glass-like panel with the official MID logo,
 * the glossy blue cylindrical platform with soft cyan reflections,
 * and delicate pale blue ambient glow.
 */
export default function HeroIllustration() {
  return (
    <div className="relative w-full max-w-[540px] mx-auto flex items-center justify-center select-none" aria-hidden="true">
      {/* Background ambient radial glow */}
      <div
        className="absolute inset-0 pointer-events-none rounded-full blur-3xl opacity-60"
        style={{
          background: 'radial-gradient(circle at 65% 50%, rgba(191, 219, 254, 0.45) 0%, rgba(219, 234, 254, 0.2) 50%, transparent 75%)',
        }}
      />

      {/* Exact reference hero visual */}
      <img
        src="/hero-illustration.png"
        alt="MID Technology Platform Illustration"
        className="relative z-10 w-full h-auto object-contain drop-shadow-sm transition-transform duration-500 hover:scale-[1.01]"
        width={540}
        height={540}
        loading="eager"
        decoding="async"
      />
    </div>
  );
}
