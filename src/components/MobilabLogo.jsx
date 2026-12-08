export default function MobilabLogo({ variant = 'dark', showSubtext = false }) {
  const isLight = variant === 'light';

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0 select-none">
      {/* Custom droplet logo inspired by the official Mobilab purple/magenta mark */}
      <svg
        width="36"
        height="36"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="mobilabDropOuter" x1="6" y1="4" x2="34" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D41486" />
            <stop offset="55%" stopColor="#351078" />
            <stop offset="100%" stopColor="#17105E" />
          </linearGradient>
          <linearGradient id="mobilabDropInner" x1="15" y1="10" x2="27" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8DDF0" />
            <stop offset="100%" stopColor="#D41486" />
          </linearGradient>
        </defs>
        <circle
          cx="20"
          cy="21"
          r="15.5"
          fill={isLight ? 'rgba(255,255,255,0.1)' : '#F8DDF0'}
          fillOpacity={isLight ? '0.14' : '0.45'}
        />
        <path
          d="M20 4C20 4 9.5 16.4 9.5 24.1C9.5 30.1 14.2 35 20 35C25.8 35 30.5 30.1 30.5 24.1C30.5 16.4 20 4 20 4Z"
          fill="url(#mobilabDropOuter)"
        />
        <path
          d="M20 9.8C20 9.8 14.2 17.6 14.2 22.8C14.2 26.2 16.8 29 20 29C23.2 29 25.8 26.2 25.8 22.8C25.8 17.6 20 9.8 20 9.8Z"
          fill="url(#mobilabDropInner)"
          fillOpacity="0.88"
        />
        <path
          d="M16.8 21.5C16.2 23.6 17.1 25.8 19 26.6"
          stroke="#FFFFFF"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`text-xl font-extrabold tracking-tight whitespace-nowrap ${
            isLight ? 'text-white' : 'text-[#17105E]'
          }`}
        >
          Mobilab<sup className="text-[10px] font-bold ml-0.5 opacity-80">™</sup>
        </span>
        {showSubtext && (
          <span
            className={`text-[11px] font-semibold tracking-tight mt-0.5 whitespace-nowrap ${
              isLight ? 'text-[#F8DDF0]' : 'text-[#351078]'
            }`}
          >
            Mobile Diagnostics Lab
          </span>
        )}
      </span>
    </span>
  );
}
