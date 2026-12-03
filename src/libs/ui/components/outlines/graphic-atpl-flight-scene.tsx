import { cn } from "../../utils/cn";
import type { FC, ReactNode, SVGProps } from "react";

const airfieldGround = 668;

const lensClassName = "fill-(--scene-fill,var(--paper))";

const aircraft = (
  <g transform="translate(257 195) scale(.69)" strokeWidth="2.1">
    <g className={lensClassName}>
      <path d="M204 238q-11 8-11 24-1 14 9 21l56 32q12 6 22 2l9-5 8 1 4-6 7 3 2-8-28-39Z" />
      <path d="M557 303q39 9 76 12 16 1 29-8l128-87q4-3 8 0l22 13-98 163-47-21Z" />
      <path d="m409 225 12-10 2 2-7 12Zm149 81 7-8 3 1-4 9Z" />
      <path d="M115 140q4-9 22-10l20 1q8-10 26-9 38 1 80 22 49 23 108 57l178 98q54 31 98 54l65 36q11 6 14 14 4 11-2 20l-7 9q-2 2-9 2-71-2-138-18-66-16-136-47L223 244q-46-23-73-48-18-18-29-36-8-12-6-20Z" />
    </g>
    <path
      d="M130 176q75 19 145 48l210 91q95 42 152 67l87 34q-3 10-10 16-78-2-144-18-70-17-136-47L223 244q-69-34-93-68Z"
      fill="currentColor"
      fillOpacity=".10"
      stroke="none"
    />
    <g fill="currentColor" strokeWidth=".8">
      <path d="m156 131 10-6 17 6-7 8Z" />
      <path d="m179 140 7-8 9 4-5 11Z" />
      <path d="m193 148 5-10 10 5-.5 7Z" />
    </g>
    <g strokeWidth="1.15">
      <path d="M121 138q6 15 32 28m5-4 4-1" />
      <path d="m242 144 15 6q6 3 5 10l-8 36q-1 6-5 5l-13-6q-4-2-3-7l7-21q3-10 2-23Z" />
      <path d="m246 168 5 2m374 230 9 5q2 1 4-3l9-19" />
      <path d="M654 322q5-7 13-12l126-85m-32 98 52-87" />
      <path d="m233 253 54 32m-28 4 5-21" />
    </g>
    <g fill="currentColor" stroke="none">
      {Array.from({ length: 27 }, (_, index) => (
        <rect
          key={index}
          x={index * 10.1}
          y="0"
          width="4.3"
          height="8"
          rx="1.8"
          transform="translate(273 181) rotate(28)"
        />
      ))}
    </g>
    <path
      d="M211 244q8-3 14 3 5 7 0 21-5 13-15 13-11 0-13-11-2-16 14-26Z"
      fill="currentColor"
      fillOpacity=".2"
    />
    <path
      d="M682 389q13 2 25 6l163 36 18 7-183-25-31-7Z"
      className={lensClassName}
    />
    <path d="m694 396 170 36" strokeWidth="1" />
    <path
      d="M451 303q17 3 28 6l163 26 152 27 38 5q12 1 20-6l45-34 9-1-40 48q-7 8-21 8l-135-12-89-6-76-11-55-1-24-9Z"
      className={lensClassName}
    />
    <path
      d="M486 316q76 12 139 24l160 25 43 5m-276-20 57 8 76 7m-167-19 18 15-6-12m91 14 27 17-11-16"
      strokeWidth="1.35"
    />
    <path
      d="M411 277q25 4 45 15l24 17 34 10-1 6-46-8-34-18Z"
      className={lensClassName}
    />
    <path
      d="M389 275q10-2 19 2l40 18q21 10 25 22 3 14-4 25-6 10-17 10-27-10-66-30-13-6-15-13-3-19 9-30Z"
      className={lensClassName}
    />
    <path
      d="M389 277q11-4 15 4 5 9-1 24-5 12-14 15-11 3-16-6-5-10 2-24 5-10 14-13Z"
      fill="currentColor"
      fillOpacity=".22"
    />
    <path d="M402 312q26 12 62 29m-7-40q13 16 5 31" strokeWidth="1.15" />
  </g>
);

const clouds = (
  <g>
    <path
      d="M518 71q1-18 25-20 8-29 36-26 13-21 39-16 20 3 28 20 28-5 41 16 24-1 35 17 26-3 39 15 24 1 32 15-32 10-63 7l-157-5Z"
      fill="currentColor"
      fillOpacity=".08"
      strokeOpacity=".65"
    />
    <path
      d="M366 107q-4-18 18-25 3-23 27-25 10-25 34-20 16-23 42-16 20 3 30 25 25-5 40 14 29-8 43 14 29-1 43 18 21 0 32 12-23 10-55 8-27 8-57 3-39 9-74 2-37 8-66 0-35 6-57-10Z"
      className={lensClassName}
    />
    <path
      d="M367 107q23 3 38-5 24 7 47-3 34 8 54-5 27 9 54-3 24 10 54 3 25 8 57 10-22 10-51 8-27 8-57 3-39 9-74 2-37 8-66 0-35 6-56-10Z"
      fill="currentColor"
      fillOpacity=".15"
      stroke="none"
    />
    <path
      d="m402 132-12 22m39-27-16 30m42-24-11 20m39-23-15 27"
      opacity=".65"
    />
  </g>
);

const satellite = (
  <g transform="translate(850 110) rotate(24)">
    <rect x="-9" y="-11" width="18" height="22" className={lensClassName} />
    <path d="M-39-8h24v16h-24ZM15-8h24v16H15ZM-15 0h6M9 0h6" />
    <path d="M-31-8V8m8-16V8M23-8V8m8-16V8" />
  </g>
);

const vorStation = (
  <g>
    <path
      d={`M808 ${airfieldGround}v-14h46v14M814 654l5-10h24l5 10`}
      className={lensClassName}
    />
    <path d="M831 644v-18" />
    <circle cx="831" cy="623" r="3" className="fill-current" />
  </g>
);

const features: Record<string, ReactNode> = {
  "010": (
    <g>
      <path
        d={`M345 ${airfieldGround}l5-82h14l5 82M347 640h20M346 656l21-16`}
        className={lensClassName}
      />
      <path d="M332 562h50l-7 24h-36Z" className={lensClassName} />
      <path d="M328 562h58M336 562l6-9h30l6 9M357 553v-18" />
      <path d="M345 562l3 24M357 562v24M369 562l-3 24" />
      <circle cx="357" cy="533" r="3" className="fill-current" />
    </g>
  ),
  "021": aircraft,
  "022": (
    <g>
      <circle cx="510" cy="225" r="52" className={lensClassName} />
      <rect x="474" y="189" width="72" height="72" rx="10" />
      <circle cx="510" cy="225" r="29" />
      <path d="M482 232q28-8 56-13M497 215l22-4M501 205l13-2M502 245l18-3" />
      <path d="M489 225h13l8 7 8-7h13" strokeWidth="3" />
      <path d="M505 197l5 8 5-8Z" />
      <path d="M481 269 400 294" strokeDasharray="4 5" />
    </g>
  ),
  "031": (
    <g>
      <g transform="rotate(24 575 416)" strokeWidth="1.7">
        <path d="M329 416H685M337 416v45M575 430v31" strokeDasharray="5 5" />
        <path d="M337 455h238m-230-4-8 4 8 4m222-8 8 4-8 4" />
        <circle cx="337" cy="461" r="5" className={lensClassName} />
      </g>
      <path d="M575 428v76m-7-12 7 12 7-12" />
      <circle cx="575" cy="416" r="11" className={lensClassName} />
      <path
        d="M575 405a11 11 0 0 1 11 11h-11ZM575 427a11 11 0 0 1-11-11h11Z"
        className="fill-current"
      />
    </g>
  ),
  "032": (
    <g>
      <path d="M749 678H644Q598 678 533 644L438 590" strokeDasharray="8 6" />
      <path d="m444 603-6-13 14-1" />
      {[
        { x: 657, y: 678, label: "V₁" },
        { x: 533, y: 644, label: "V₂" },
      ].map(({ x, y, label }) => (
        <g key={label}>
          <circle cx={x} cy={y} r="5" className={lensClassName} />
          <text
            x={x + 8}
            y={y - 10}
            stroke="none"
            fill="currentColor"
            fontSize="16"
          >
            {label}
          </text>
        </g>
      ))}
    </g>
  ),
  "033": (
    <g>
      <polyline
        points="362,271 479,228 592,248 724,206 826,225"
        strokeDasharray="7 6"
      />
      <circle cx="362" cy="271" r="5" className={lensClassName} />
      {[
        [479, 228],
        [592, 248],
        [724, 206],
      ].map(([x, y]) => (
        <path
          key={x}
          d={`M${x} ${y - 7}l7 12h-14Z`}
          className={lensClassName}
        />
      ))}
      <path d="M826 225v-24l16 6-16 7" />
    </g>
  ),
  "040": (
    <g transform="translate(48 157)">
      <circle cx="390" cy="260" r="48" className={lensClassName} />
      <g transform="translate(0 10)">
        <path d="M374 252q-2-27 21-26 20 3 15 24l5 9-7 2q0 13-15 10l-1 8" />
        <path d="M374 252q1 12 8 18l-1 11" />
        <path d="M380 246q4-26 28-17" strokeWidth="3" />
        <rect x="376" y="242" width="11" height="18" rx="5" />
        <path d="M383 260q6 12 24 9" />
      </g>
      <path d="M381 291q-12 2-17 9m45-11q5 3 7 11" />
      <path d="M375 214 338 137" strokeDasharray="4 5" />
      <circle cx="338" cy="137" r="5" className={lensClassName} />
      <circle cx="342" cy="260" r="4" className="fill-current" />
    </g>
  ),
  "050": (
    <g>
      {clouds}
      <circle cx="792" cy="92" r="5" className={lensClassName} />
    </g>
  ),
  "061": (
    <g>
      <circle cx="710" cy="216" r="56" className={lensClassName} />
      <g strokeWidth="1.5">
        {Array.from({ length: 12 }, (_, index) => (
          <path
            key={index}
            d="M710 165v6"
            transform={`rotate(${index * 30} 710 216)`}
          />
        ))}
        <path d="M710 179v68m-31-31h62" strokeDasharray="2 5" />
      </g>
      <g transform="rotate(39 710 216)">
        <path d="m710 181 7 35-7 35-7-35Z" className={lensClassName} />
        <path d="m710 181 7 35h-14Z" className="fill-current" />
        <circle cx="710" cy="216" r="2" className="fill-paper" />
      </g>
      <text
        x="710"
        y="185"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontSize="13"
      >
        N
      </text>
    </g>
  ),
  "062": (
    <g>
      <g strokeDasharray="5 6" strokeWidth="1.6">
        <path d="M831 623 807 357M844 126 548 344" />
      </g>
      <circle cx="807" cy="357" r="4" className={lensClassName} />
      {vorStation}
      {[14, 27, 40].map((radius) => (
        <path
          key={radius}
          d={cn(
            `M${831 - radius * 0.8} ${623 - radius * 0.6}`,
            `a${radius} ${radius} 0 0 1 ${radius * 1.6} 0`,
          )}
        />
      ))}
      <path
        d="M539.2 350.3l8.3-6.9 1.4 1.4-4.8 8.3Z"
        className={lensClassName}
      />
      <g transform="translate(548 344) rotate(52)">
        {[8, 15, 22].map((radius) => (
          <path
            key={radius}
            d={cn(
              `M${radius * -0.5} ${radius * -0.87}`,
              `a${radius} ${radius} 0 0 1 ${radius} 0`,
            )}
          />
        ))}
      </g>
      <circle cx="548" cy="344" r="5" className={lensClassName} />
      {satellite}
      <circle cx="844" cy="126" r="5" className={lensClassName} />
      <circle cx="854" cy="661" r="5" className={lensClassName} />
    </g>
  ),
  "070": (
    <g>
      <path
        d={`M420 ${airfieldGround}h350l14 20H406Z`}
        className={lensClassName}
      />
      <path d="M432 678h324" strokeDasharray="22 14" />
      <path d="M426 672h18m-20 6h18m-20 6h18m310-12h18m-16 6h18m-16 6h18" />
      <path d="M782 668v-5m18 5v-8m18 8v-5m46 5v-5" />
    </g>
  ),
  "081": (
    <g>
      <g transform="translate(0 36)">
        <circle cx="790" cy="510" r="55" className={lensClassName} />
        <path
          d="M756 516c0-10 14-13 30-13 18 0 32 6 44 13-14 3-30 5-46 5-14 0-28-1-28-5Z"
          fill="currentColor"
          fillOpacity=".2"
        />
        <path d="M742 506c16 0 24-12 46-12s32 12 50 18" />
        <path d="M742 492c18 0 26-10 48-10s32 8 48 14" />
        <path d="M742 526c24 0 36 2 48 2s32-2 48-2" />
      </g>
      <g strokeWidth="1.6">
        <path d="M636 389q21 10 34 22t49 26M628 398q18 9 34 24t48 25M625 412q17 8 30 20t47 25" />
      </g>
      <path d="M744 517 679 433" strokeDasharray="4 5" />
      <circle cx="744" cy="517" r="4" className="fill-current" />
      <circle cx="679" cy="433" r="5" className={lensClassName} />
    </g>
  ),
  "090": (
    <g>
      <path d="m477 401 3 10 5 2-2-9" className={lensClassName} />
      <path d="M482 412 357 533" strokeDasharray="5 6" strokeWidth="1.6" />
      <path d="M466 414q1 10 12 13m-25-10q4 17 21 24m-36-17q6 22 28 30" />
      <path d="M360 518q11 1 14 12m-13-24q18 3 24 20" />
      <circle cx="482" cy="412" r="3" className="fill-current" />
      <circle cx="357" cy="533" r="4" className="fill-current" />
    </g>
  ),
};

export const GraphicAtplFlightScene: FC<
  SVGProps<SVGSVGElement> & { feature?: string }
> = ({ feature, ...props }) => (
  <svg
    aria-hidden="true"
    focusable="false"
    viewBox="300 0 600 720"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    {feature ? (
      features[feature]
    ) : (
      <>
        {clouds}
        <path
          opacity=".45"
          d="M350 552h64q14 0 26-8l42-27q8-5 16 0l17 10 57-40q8-6 17 0l65 43 23-12q8-4 16 1l41 26q11 7 25 7h88"
        />
        {aircraft}
        <path d="M320 668h560" opacity=".45" />
        {features["010"]}
        {features["070"]}
        {vorStation}
        {satellite}
      </>
    )}
  </svg>
);
