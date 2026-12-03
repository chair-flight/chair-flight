import type { FC, ReactNode, SVGProps } from "react";

const airfieldGround = 668;

const lensClassName = "fill-(--scene-fill,var(--paper))";

const aircraft = (
  <g transform="translate(290 215) scale(.365)" strokeWidth="4.3">
    <g className={lensClassName}>
      <path d="M66 180q13-8 43-5 75 7 211 40l307 63 126 36-36 24-180-36-150-33L95 197q-25-6-31-13Z" />
      <path d="m407 271 18 6 80 104-15 2Z" />
      <path d="m1217 397 138-192q4-8 12-8l48 14q9 3 2 9l-10 5-57 167q-2 7-10 9Z" />
      <path d="m1356 220 20 4-56 162m39-189 2-7q4-3 5 1l1 7" strokeWidth="3" />
      <path d="M531 545q-4 19 9 44l9 23q19 15 79 0 16-4 21-14l1-20-26-26Z" />
      <path
        d="M543 610q1 23 21 29 26 8 42-26"
        fill="currentColor"
        fillOpacity=".22"
      />
      <path d="m796 553 13-4 45 78-14 8Z" />
      <path
        d="M848 678q3 32 25 37 29 7 47-28Z"
        fill="currentColor"
        fillOpacity=".22"
      />
      <path d="M835 653q4-15 22-24 19-9 49-6l52 8q9 2 8 18l-5 22q-5 9-28 15-46 14-83 6-14-4-16-23Z" />
      <path d="M521 537l13 3-13 67-10 8Z" />
      <ellipse
        cx="502"
        cy="646"
        rx="29"
        ry="38"
        transform="rotate(15 502 646)"
        fill="currentColor"
        fillOpacity=".24"
      />
      <path d="M518 603q14 6 10 23l-10 27-9 3-4-7 12-27q5-10-2-12Z" />
      <ellipse
        cx="508"
        cy="651"
        rx="9"
        ry="13"
        transform="rotate(15 508 651)"
      />
      <path d="M402 416q8-30 42-32l115-7 28-68q5-15 24-18 25-2 65 7l77 17 177 53 73 35 259 22 63 17q14 9 5 25-8 25-50 34-82 14-236 32l-226 20q-91 15-176 7-107-6-164-29-44-13-61-44-12-24-15-71Z" />
    </g>
    <path
      d="M406 449q161 35 353 41l531 8q-61 17-250 36l-225 20q-143 22-276-10-101-17-122-57Z"
      fill="currentColor"
      fillOpacity=".08"
      stroke="none"
    />
    <g fill="currentColor" fillOpacity=".16" strokeWidth="3.3">
      <path d="m562 377 28-68q6-13 21-15l6 3-28 77Z" />
      <path d="m598 373 27-78 102 20q15 4 11 15l-25 81q-46-27-115-38Z" />
      <path d="m758 368q2-9 11-9l77 8q12 1 11 13l-2 44q0 11-8 11l-89-6q-8-1-7-10Z" />
      <path d="m891 375 56 10 21 18-56 19Z" />
    </g>
    <g strokeWidth="2.6">
      <path d="M411 408q16-26 56-23l106-8q61 0 135 36-112 6-210 3l-43-10" />
      <path d="M743 351q-12 32-19 69l-17 86m31-61 11-2m111-86 12 4 14 67" />
      <path d="M480 452q142 22 299 32l491 23M516 554l23 5 13 3m297 109q54 0 108-14" />
      <path d="M446 481q10 0 10 10-1 12-9 13-9 0-9-10t8-13Z" />
    </g>
    <g className={lensClassName}>
      <path d="M1208 450q16-7 54-3l62 3 194 44q-36 5-89 1l-194-32q-22-4-27-8Z" />
      <path d="M695 524q2-6 15-10L972 389l27-4-18 16-264 132q-15 8-24 0Z" />
      <path d="M730 320q9-10 39-8l124 19 587 98q66 4 98 18l39 10q11 4 16 11-60-1-112-6L954 388l-202-40q-31-6-22-28Z" />
      <path
        d="M451 405q21 0 42 13l-1 26q-1 10-13 11l-27-4Z"
        fill="currentColor"
        fillOpacity=".30"
      />
      <g transform="translate(446 424) rotate(-23)" strokeWidth="3.5">
        {[0, 180].map((angle) => (
          <g key={angle} transform={`rotate(${angle})`}>
            <path d="M-5-12q-9-11-18-43l-29-102q-2-8 3-10 5-1 8 6l37 96q9 23 10 51Z" />
            <path d="m-51-153 12-4" strokeWidth="5" />
          </g>
        ))}
      </g>
      <path d="M393 422q18-15 44-27 12-5 18 2 9 10 8 29-1 21-10 29-5 4-13 0-28-14-47-33Z" />
      <path d="M442 394q11 6 12 23 3 21-7 38" strokeWidth="2.4" />
    </g>
    <g strokeWidth="2.6">
      <path d="M760 343q115 20 270 42l453 68m-18-20 76 12q22 4 39 15" />
      <path d="m860 320 69-76m-74 78 13 1" />
    </g>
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

const features: Record<string, ReactNode> = {
  "01": (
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
  "02": (
    <g transform="translate(24 233)">
      <circle cx="390" cy="260" r="48" className={lensClassName} />
      <g transform="translate(0 10)">
        <path d="M374 252q-2-27 21-26 20 3 15 24l5 9-7 2q0 13-15 10l-1 8" />
        <path d="M374 252q1 12 8 18l-1 11" />
        <path d="M380 246q4-26 28-17" strokeWidth="3" />
        <rect x="376" y="242" width="11" height="18" rx="5" />
        <path d="M383 260q6 12 24 9" />
      </g>
      <path d="M381 291q-12 2-17 9m45-11q5 3 7 11" />
      <path d="M427 229 551 122" strokeDasharray="4 5" />
      <circle cx="551" cy="122" r="5" className={lensClassName} />
      <circle cx="342" cy="260" r="4" className="fill-current" />
    </g>
  ),
  "03": (
    <g>
      {clouds}
      <circle cx="372" cy="92" r="5" className={lensClassName} />
    </g>
  ),
  "04": (
    <g>
      <path d="M629 304 357 533" strokeDasharray="5 6" strokeWidth="1.6" />
      <path d="M612 305q1 9 12 13m-25-10q4 17 21 24m-36-17q6 22 28 30" />
      <path d="M360 518q11 1 14 12m-13-24q18 3 24 20" />
      <circle cx="629" cy="304" r="3" className="fill-current" />
      <circle cx="357" cy="533" r="4" className="fill-current" />
    </g>
  ),
  "05": (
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
      <path d="M759 501 735 360" strokeDasharray="4 5" />
      <circle cx="759" cy="501" r="4" className="fill-current" />
      <circle cx="735" cy="360" r="5" className={lensClassName} />
    </g>
  ),
  "06": (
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
  "07": (
    <g>
      <g>
        <path
          d="M744 677H650C614 677 593 669 567 654L470 598"
          strokeDasharray="7 6"
        />
        <path d="m475 610-5-12 13-1" />
        <circle cx="650" cy="677" r="5" className={lensClassName} />
      </g>
      <g>
        <polyline
          points="369,249 476,212 596,239 716,195 824,218"
          strokeDasharray="7 6"
        />
        <circle cx="369" cy="249" r="5" className={lensClassName} />
        {[
          [476, 212],
          [596, 239],
          [716, 195],
        ].map(([x, y]) => (
          <path
            key={x}
            d={`M${x} ${y - 7}l7 12h-14Z`}
            className={lensClassName}
          />
        ))}
        <path d="M824 218v-24l16 5-16 7" className={lensClassName} />
      </g>
    </g>
  ),
  "08": (
    <g>
      {aircraft}
      <circle cx="731" cy="385" r="5" className={lensClassName} />
    </g>
  ),
  "09": (
    <g>
      <circle cx="730" cy="216" r="56" className={lensClassName} />
      <g strokeWidth="1.5">
        {Array.from({ length: 12 }, (_, index) => (
          <path
            key={index}
            d="M730 165v6"
            transform={`rotate(${index * 30} 730 216)`}
          />
        ))}
        <path d="M730 179v68m-31-31h62" strokeDasharray="2 5" />
      </g>
      <path d="m709 242 45-53-16 56Z" className={lensClassName} />
      <path d="m709 242 45-53-23 42Z" className="fill-current" />
      <text
        x="730"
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
};

export const GraphicPplFlightScene: FC<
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
        {features["01"]}
        {features["06"]}
      </>
    )}
  </svg>
);
