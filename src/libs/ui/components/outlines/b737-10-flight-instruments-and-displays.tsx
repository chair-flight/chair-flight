import type { FC, SVGProps } from "react";

export const B737FlightInstrumentsAndDisplays: FC<SVGProps<SVGSVGElement>> = (
  props,
) => {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 160 160"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect x="28" y="24" width="104" height="111" rx="3" />

      <rect x="38" y="29" width="84" height="11" rx="1" strokeWidth="1.5" />
      <path d="M59 29v11m25-11v11" strokeWidth="1.4" />
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="6.5"
      >
        <text x="48.5" y="37">
          N1
        </text>
        <text x="71.5" y="37">
          LNAV
        </text>
        <text x="103" y="37">
          VNAV PTH
        </text>
      </g>
      <rect x="54.5" y="48" width="51" height="61" rx="6" strokeWidth="1.75" />
      <path
        d="M80 50.5l-3 5.5h6ZM60 57l3 3m5-9 1.5 3.5M100 57l-3 3m-5-9-1.5 3.5M72 62h16m-12 5.5h8M55 73h50M72 89h16m-12 5.5h8"
        strokeWidth="1.5"
      />
      <path d="M60 79h11v4m29-4H89v4m-10-4h2" strokeWidth="2.5" />
      <path
        d="M34 73V46h14v22m-14 17v29h14V90m64-22V46h14v27m-14 17v24h14V85"
        strokeWidth="1.5"
      />
      {[51, 58, 65, 93, 100, 107].map((y) => {
        return <path key={y} d={`M44 ${y}h4m64 0h4`} strokeWidth="1.5" />;
      })}
      <path d="M32 73h14l5 6-5 6H32Zm97 0h-15l-5 6 5 6h15Z" strokeWidth="1.6" />
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="7.5"
      >
        <text x="39.5" y="81.5">
          250
        </text>
        <text x="120" y="81.5" fontSize="6.4">
          9000
        </text>
      </g>
      <path
        d="M52 128q28-30 56 0m-28-15v6m-14-2 2 4m26-4-2 4"
        strokeWidth="1.6"
      />
      <g
        fill="currentColor"
        stroke="none"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="bold"
        fontSize="7.5"
      >
        <text x="80" y="130">
          130
        </text>
      </g>
    </svg>
  );
};
