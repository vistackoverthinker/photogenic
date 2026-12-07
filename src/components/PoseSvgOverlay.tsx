import React from 'react';
import type { OverlayColor, PoseFrameKey } from '../types';

interface PoseSvgOverlayProps {
  frameKey: PoseFrameKey;
  color?: OverlayColor;
  opacity?: number;
  mirrored?: boolean;
  compact?: boolean;
  className?: string;
}

const COLOR_MAP: Record<OverlayColor, { stroke: string; accent: string; fill: string }> = {
  light: {
    stroke: '#FFFFFF',
    accent: '#D92B2B',
    fill: 'rgba(255,255,255,0.06)',
  },
  vermilion: {
    stroke: '#EF4444',
    accent: '#FFFFFF',
    fill: 'rgba(239,68,68,0.08)',
  },
  gold: {
    stroke: '#F5D07B',
    accent: '#FFFFFF',
    fill: 'rgba(245,208,123,0.07)',
  },
};

function AnchorPoint({
  cx,
  cy,
  accent,
}: {
  cx: number | string;
  cy: number | string;
  accent: string;
}) {
  return (
    <g>
      <circle cx={cx} cy={cy} r="3.5" fill="none" stroke={accent} strokeWidth="1.4" />
      <circle cx={cx} cy={cy} r="1.2" fill={accent} />
    </g>
  );
}

function GazeArrow({
  x1,
  y1,
  x2,
  y2,
  accent,
}: {
  x1: number | string;
  y1: number | string;
  x2: number | string;
  y2: number | string;
  accent: string;
}) {
  const nx1 = Number(x1);
  const ny1 = Number(y1);
  const nx2 = Number(x2);
  const ny2 = Number(y2);
  const angle = Math.atan2(ny2 - ny1, nx2 - nx1);
  const headLen = 6;
  const ax1 = nx2 - headLen * Math.cos(angle - Math.PI / 6);
  const ay1 = ny2 - headLen * Math.sin(angle - Math.PI / 6);
  const ax2 = nx2 - headLen * Math.cos(angle + Math.PI / 6);
  const ay2 = ny2 - headLen * Math.sin(angle + Math.PI / 6);

  return (
    <g stroke={accent} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <line x1={nx1} y1={ny1} x2={nx2} y2={ny2} strokeDasharray="3 3" />
      <polyline points={`${ax1},${ay1} ${nx2},${ny2} ${ax2},${ay2}`} fill="none" />
    </g>
  );
}

function FrameShapes({
  frameKey,
  stroke,
  accent,
  fill,
}: {
  frameKey: PoseFrameKey;
  stroke: string;
  accent: string;
  fill: string;
}) {
  switch (frameKey) {
    case 'over-shoulder':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Head turned back */}
          <ellipse cx="186" cy="112" rx="20" ry="25" fill={fill} strokeWidth="2" />
          <path d="M174 114 Q182 117 190 114" strokeWidth="1.2" strokeDasharray="2 3" />
          <GazeArrow x1="162" y1="112" x2="132" y2="112" accent={accent} />
          {/* Neck & angled shoulders */}
          <path d="M178 136 L176 149 M194 136 L197 148" strokeWidth="1.8" />
          <path
            d="M150 156 Q184 144 218 160 L226 268 Q186 276 144 268 Z"
            fill={fill}
            strokeWidth="2"
          />
          {/* Front arm hanging cleanly along side */}
          <path d="M152 158 L138 220 L146 278" strokeWidth="2" />
          <path d="M216 162 L230 218 L212 246" strokeWidth="1.8" strokeDasharray="5 4" />
          {/* Lower body & stride stance */}
          <path d="M154 270 L148 370 L138 424" strokeWidth="2" />
          <path d="M212 270 L216 364 L228 420" strokeWidth="2" />
          <path d="M126 424 L154 424 M214 420 L242 420" strokeWidth="1.8" />
          <AnchorPoint cx="152" cy="158" accent={accent} />
          <AnchorPoint cx="146" cy="278" accent={accent} />
        </g>
      );

    case 'cafe-lean':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Table horizon line */}
          <line x1="36" y1="364" x2="324" y2="364" strokeWidth="1.6" strokeDasharray="6 4" />
          {/* Espresso cup guide */}
          <path d="M242 342 L268 342 L264 362 L246 362 Z" strokeWidth="1.4" opacity="0.7" />
          {/* Head gently tilted */}
          <ellipse
            cx="178"
            cy="148"
            rx="28"
            ry="35"
            transform="rotate(-7 178 148)"
            fill={fill}
            strokeWidth="2.1"
          />
          <GazeArrow x1="146" y1="144" x2="106" y2="138" accent={accent} />
          {/* Shoulders leaning forward */}
          <path
            d="M116 232 Q178 206 244 232 L254 364 L106 364 Z"
            fill={fill}
            strokeWidth="2"
          />
          {/* Bent arm propped to chin */}
          <path d="M122 238 L108 358 L142 358 L156 266 L154 186" strokeWidth="2.1" />
          {/* Resting horizontal forearm */}
          <path d="M238 238 L254 338 L174 358" strokeWidth="2" />
          <AnchorPoint cx="154" cy="186" accent={accent} />
          <AnchorPoint cx="108" cy="358" accent={accent} />
        </g>
      );

    case 'couple-sunset':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Horizon guide */}
          <line x1="24" y1="208" x2="336" y2="208" strokeWidth="1.2" strokeDasharray="6 6" opacity="0.65" />
          {/* Partner 1 (left, slightly leading) */}
          <ellipse cx="122" cy="134" rx="18" ry="22" fill={fill} strokeWidth="2" />
          <GazeArrow x1="142" y1="134" x2="168" y2="140" accent={accent} />
          <path d="M96 174 Q122 162 148 176 L146 276 L98 276 Z" fill={fill} strokeWidth="2" />
          <path d="M98 178 L86 244 L92 276" strokeWidth="1.8" />
          <path d="M146 178 L166 248 L182 270" strokeWidth="2" />
          <path d="M108 276 L88 394 M134 276 L148 398" strokeWidth="2" />

          {/* Partner 2 (right, half-step behind) */}
          <ellipse cx="236" cy="150" rx="17" ry="21" fill={fill} strokeWidth="2" />
          <GazeArrow x1="216" y1="150" x2="192" y2="144" accent={accent} />
          <path d="M210 186 Q236 176 260 190 L268 308 L202 308 Z" fill={fill} strokeWidth="2" />
          <path d="M212 190 L194 246 L182 270" strokeWidth="2" />
          <path d="M258 192 L272 252 L268 286" strokeWidth="1.8" />
          <path d="M216 308 L200 398 M250 308 L266 394" strokeWidth="2" />

          {/* Hand clasp center anchor */}
          <AnchorPoint cx="182" cy="270" accent={accent} />
        </g>
      );

    case 'trio-triangle':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Triangle apex composition guide */}
          <polygon
            points="232,86 76,392 292,392"
            stroke={accent}
            strokeWidth="1.2"
            strokeDasharray="4 4"
            opacity="0.7"
          />
          {/* Step horizontal cues */}
          <line x1="28" y1="352" x2="332" y2="352" strokeWidth="1.1" strokeDasharray="6 5" opacity="0.5" />
          <line x1="28" y1="406" x2="332" y2="406" strokeWidth="1.1" strokeDasharray="6 5" opacity="0.5" />

          {/* Right tall anchor */}
          <ellipse cx="236" cy="108" rx="16" ry="20" fill={fill} strokeWidth="2" />
          <path d="M210 144 Q236 134 264 146 L270 286 L208 286 Z" fill={fill} strokeWidth="1.9" />
          <path d="M222 286 L220 352 M254 286 L258 352" strokeWidth="1.9" />

          {/* Left mid-height standing */}
          <ellipse cx="122" cy="144" rx="16" ry="20" fill={fill} strokeWidth="2" />
          <path d="M96 180 Q122 168 150 182 L152 292 L94 292 Z" fill={fill} strokeWidth="1.9" />
          <path d="M106 292 L98 352 M138 292 L144 352" strokeWidth="1.9" />

          {/* Foreground seated focal subject */}
          <ellipse cx="180" cy="218" rx="17" ry="21" fill={fill} strokeWidth="2.2" />
          <path d="M150 254 Q180 242 212 256 L220 342 L142 342 Z" fill={fill} strokeWidth="2.1" />
          {/* Angled seated legs */}
          <path d="M154 342 L124 380 L102 414 M206 342 L182 378 L156 410" strokeWidth="2.1" />
          <AnchorPoint cx="236" cy="108" accent={accent} />
          <AnchorPoint cx="122" cy="144" accent={accent} />
          <AnchorPoint cx="180" cy="218" accent={accent} />
        </g>
      );

    case 'gala-portrait':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Vertical center spine guide */}
          <line x1="180" y1="62" x2="180" y2="438" strokeWidth="1.1" strokeDasharray="4 6" opacity="0.55" />
          {/* Head & poised gaze */}
          <ellipse cx="180" cy="104" rx="19" ry="24" fill={fill} strokeWidth="2" />
          {/* Elongated neck & angled gala shoulders */}
          <path d="M172 128 L171 144 M188 128 L190 144" strokeWidth="1.8" />
          <path
            d="M144 154 Q180 142 218 156 L210 248 L228 424 L138 424 L152 248 Z"
            fill={fill}
            strokeWidth="2"
          />
          {/* Arm resting lightly at natural waist */}
          <path d="M216 158 L236 208 L188 232" strokeWidth="2.1" />
          <path d="M144 158 L134 226 L138 280" strokeWidth="1.9" />
          <AnchorPoint cx="188" cy="232" accent={accent} />
          <AnchorPoint cx="180" cy="104" accent={accent} />
        </g>
      );

    case 'urban-stride':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Dynamic motion vector */}
          <GazeArrow x1="208" y1="98" x2="246" y2="98" accent={accent} />
          <ellipse cx="184" cy="98" rx="19" ry="23" fill={fill} strokeWidth="2" />
          <path
            d="M150 140 Q184 128 218 142 L226 266 L142 266 Z"
            fill={fill}
            strokeWidth="2"
          />
          {/* Mid-stride arms */}
          <path d="M152 144 L126 206 L116 254" strokeWidth="2" />
          <path d="M216 144 L236 206 L224 252" strokeWidth="2" />
          {/* Striding legs: front planted, rear heel lifted */}
          <path d="M168 266 L144 352 L114 422 L144 422" strokeWidth="2.1" />
          <path d="M204 266 L222 346 L252 408 L272 416" strokeWidth="2.1" />
          <AnchorPoint cx="114" cy="422" accent={accent} />
          <AnchorPoint cx="252" cy="408" accent={accent} />
        </g>
      );

    case 'window-chin':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Window light edge guide */}
          <line x1="48" y1="44" x2="48" y2="436" strokeWidth="1.6" strokeDasharray="6 4" opacity="0.65" />
          {/* Large intimate portrait oval */}
          <ellipse
            cx="188"
            cy="176"
            rx="46"
            ry="58"
            transform="rotate(6 188 176)"
            fill={fill}
            strokeWidth="2.2"
          />
          {/* Eye line on upper third */}
          <line x1="148" y1="168" x2="226" y2="174" stroke={accent} strokeWidth="1.3" strokeDasharray="3 3" />
          {/* Angled close shoulder */}
          <path
            d="M84 328 Q144 268 184 266 Q244 268 290 338 L304 446 L68 446 Z"
            fill={fill}
            strokeWidth="2.1"
          />
          {/* Hand lightly grazing collarbone/jaw */}
          <path d="M116 446 L138 326 L160 242 L176 230" strokeWidth="2.1" />
          <AnchorPoint cx="176" cy="230" accent={accent} />
          <AnchorPoint cx="176" cy="170" accent={accent} />
        </g>
      );

    case 'staircase-drop':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Diagonal step risers */}
          <line x1="34" y1="304" x2="326" y2="304" strokeWidth="1.2" strokeDasharray="5 5" opacity="0.55" />
          <line x1="34" y1="364" x2="326" y2="364" strokeWidth="1.2" strokeDasharray="5 5" opacity="0.55" />
          <line x1="34" y1="422" x2="326" y2="422" strokeWidth="1.2" strokeDasharray="5 5" opacity="0.55" />
          {/* Head & torso */}
          <ellipse cx="192" cy="126" rx="20" ry="24" fill={fill} strokeWidth="2" />
          <path d="M156 168 Q192 154 228 170 L236 286 L154 286 Z" fill={fill} strokeWidth="2" />
          {/* Elevated bent knee */}
          <path d="M164 286 L124 226 L134 328" strokeWidth="2.2" />
          {/* Draped forearm on raised knee */}
          <path d="M158 172 L134 224 L172 232" strokeWidth="2" />
          {/* Braced rear arm */}
          <path d="M226 174 L256 238 L248 296" strokeWidth="2" />
          {/* Elongated lower diagonal leg */}
          <path d="M214 286 L178 358 L112 426 L142 430" strokeWidth="2.2" />
          <AnchorPoint cx="124" cy="226" accent={accent} />
          <AnchorPoint cx="112" cy="426" accent={accent} />
        </g>
      );

    case 'couple-embrace':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Back taller partner */}
          <ellipse cx="156" cy="138" rx="24" ry="30" transform="rotate(8 156 138)" fill={fill} strokeWidth="2" />
          <path d="M94 214 Q146 184 204 206 L216 426 L88 426 Z" fill={fill} strokeWidth="2" />
          {/* Front partner angled into chest */}
          <ellipse cx="204" cy="170" rx="23" ry="29" transform="rotate(-6 204 170)" fill={fill} strokeWidth="2.2" />
          <path d="M154 238 Q208 214 264 246 L272 426 L144 426 Z" fill={fill} strokeWidth="2.1" />
          {/* Wrapping arm + hand resting over forearm */}
          <path d="M104 228 L138 320 L224 316" strokeWidth="2.2" />
          <path d="M254 252 L242 322 L192 316" strokeWidth="2.1" />
          <AnchorPoint cx="182" cy="154" accent={accent} />
          <AnchorPoint cx="202" cy="316" accent={accent} />
        </g>
      );

    case 'couple-editorial-gap':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Center negative-space vertical guide */}
          <line x1="180" y1="68" x2="180" y2="424" stroke={accent} strokeWidth="1.2" strokeDasharray="4 4" opacity="0.7" />
          {/* Left subject square */}
          <ellipse cx="118" cy="116" rx="18" ry="22" fill={fill} strokeWidth="2" />
          <path d="M88 154 Q118 144 148 156 L150 282 L86 282 Z" fill={fill} strokeWidth="2" />
          <path d="M90 158 L80 226 L98 258 M146 158 L154 226 L138 258" strokeWidth="1.8" />
          <path d="M102 282 L98 416 M134 282 L138 416" strokeWidth="2" />

          {/* Right subject subtle inward lean */}
          <ellipse cx="238" cy="128" rx="17" ry="22" fill={fill} strokeWidth="2" />
          <GazeArrow x1="258" y1="128" x2="294" y2="128" accent={accent} />
          <path d="M210 166 Q238 156 266 170 L272 292 L208 292 Z" fill={fill} strokeWidth="2" />
          <path d="M212 170 L204 248 M264 172 L274 248" strokeWidth="1.8" />
          <path d="M224 292 L218 416 M254 292 L262 416" strokeWidth="2" />
          <AnchorPoint cx="180" cy="220" accent={accent} />
        </g>
      );

    case 'group-four-stagger':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Back standing left */}
          <ellipse cx="112" cy="126" rx="15" ry="19" fill={fill} strokeWidth="1.9" />
          <path d="M88 160 Q112 150 136 162 L138 294 L86 294 Z" fill={fill} strokeWidth="1.8" />
          <path d="M98 294 L94 388 M124 294 L126 388" strokeWidth="1.8" />

          {/* Back standing right */}
          <ellipse cx="248" cy="122" rx="15" ry="19" fill={fill} strokeWidth="1.9" />
          <path d="M224 156 Q248 146 272 158 L274 294 L222 294 Z" fill={fill} strokeWidth="1.8" />
          <path d="M234 294 L232 388 M260 294 L264 388" strokeWidth="1.8" />

          {/* Front seated left-center */}
          <ellipse cx="150" cy="204" rx="16" ry="20" fill={fill} strokeWidth="2.1" />
          <path d="M124 238 Q150 228 176 240 L180 338 L120 338 Z" fill={fill} strokeWidth="2" />
          <path d="M134 338 L116 410 M166 338 L156 410" strokeWidth="2" />

          {/* Front seated right-center */}
          <ellipse cx="212" cy="212" rx="16" ry="20" fill={fill} strokeWidth="2.1" />
          <path d="M186 246 Q212 236 238 248 L242 342 L182 342 Z" fill={fill} strokeWidth="2" />
          <path d="M196 342 L188 410 M228 342 L244 410" strokeWidth="2" />

          <AnchorPoint cx="112" cy="126" accent={accent} />
          <AnchorPoint cx="248" cy="122" accent={accent} />
          <AnchorPoint cx="150" cy="204" accent={accent} />
          <AnchorPoint cx="212" cy="212" accent={accent} />
        </g>
      );

    case 'group-four-walk':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Four staggered walking figures */}
          {[
            { cx: 74, cy: 146, stride: -12 },
            { cx: 144, cy: 132, stride: 14 },
            { cx: 214, cy: 138, stride: -10 },
            { cx: 286, cy: 148, stride: 12 },
          ].map((p, idx) => (
            <g key={idx}>
              <ellipse cx={p.cx} cy={p.cy} rx="14" ry="18" fill={fill} strokeWidth="1.9" />
              <path
                d={`M${p.cx - 22} ${p.cy + 30} Q${p.cx} ${p.cy + 20} ${p.cx + 22} ${p.cy + 30} L${p.cx + 24} ${p.cy + 140} L${p.cx - 24} ${p.cy + 140} Z`}
                fill={fill}
                strokeWidth="1.8"
              />
              <path
                d={`M${p.cx - 10} ${p.cy + 140} L${p.cx - 14 + p.stride} ${p.cy + 246} M${p.cx + 10} ${p.cy + 140} L${p.cx + 14 - p.stride} ${p.cy + 242}`}
                strokeWidth="1.9"
              />
            </g>
          ))}
          {/* Linked arm connector */}
          <path d="M166 198 Q180 218 192 200" stroke={accent} strokeWidth="2" />
          <AnchorPoint cx="179" cy="210" accent={accent} />
        </g>
      );

    case 'trio-candid-lean':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <line x1="34" y1="386" x2="326" y2="386" strokeWidth="1.4" strokeDasharray="6 4" opacity="0.6" />
          {/* Left leaning inward */}
          <ellipse cx="104" cy="178" rx="22" ry="27" transform="rotate(14 104 178)" fill={fill} strokeWidth="2" />
          <path d="M46 254 Q96 226 144 252 L148 386 L42 386 Z" fill={fill} strokeWidth="1.9" />
          {/* Right leaning inward */}
          <ellipse cx="256" cy="178" rx="22" ry="27" transform="rotate(-14 256 178)" fill={fill} strokeWidth="2" />
          <path d="M216 252 Q264 226 314 254 L318 386 L212 386 Z" fill={fill} strokeWidth="1.9" />
          {/* Center upright slightly forward */}
          <ellipse cx="180" cy="156" rx="24" ry="30" fill={fill} strokeWidth="2.3" />
          <path d="M126 232 Q180 206 234 232 L242 386 L118 386 Z" fill={fill} strokeWidth="2.1" />
          <AnchorPoint cx="180" cy="156" accent={accent} />
        </g>
      );

    case 'wall-arch-lean':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Architectural vertical wall edge */}
          <line x1="112" y1="48" x2="112" y2="432" strokeWidth="2" strokeDasharray="8 5" opacity="0.7" />
          <ellipse cx="154" cy="108" rx="19" ry="24" fill={fill} strokeWidth="2" />
          <GazeArrow x1="178" y1="108" x2="220" y2="104" accent={accent} />
          {/* Leaning shoulder against wall */}
          <path
            d="M116 154 Q154 140 194 156 L204 274 L132 274 Z"
            fill={fill}
            strokeWidth="2"
          />
          {/* Hands in pockets */}
          <path d="M120 158 L126 226 L146 258 M192 160 L206 224 L188 258" strokeWidth="1.9" />
          {/* Crossed casual ankle stance */}
          <path d="M150 274 L164 418 M188 274 L176 352 L144 412" strokeWidth="2.1" />
          <AnchorPoint cx="116" cy="154" accent={accent} />
          <AnchorPoint cx="154" cy="414" accent={accent} />
        </g>
      );

    case 'night-flash-tilt':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Dynamic diagonal shoulder axis */}
          <line x1="118" y1="186" x2="246" y2="152" stroke={accent} strokeWidth="1.3" strokeDasharray="4 4" />
          <ellipse
            cx="182"
            cy="118"
            rx="24"
            ry="30"
            transform="rotate(-10 182 118)"
            fill={fill}
            strokeWidth="2.1"
          />
          {/* Twisted torso with hip pop */}
          <path
            d="M132 182 Q184 152 232 160 L248 318 Q194 334 134 316 Z"
            fill={fill}
            strokeWidth="2.1"
          />
          {/* Raised editorial hand toward temple/hair */}
          <path d="M230 162 L266 132 L214 106" strokeWidth="2.2" />
          <path d="M134 184 L116 264 L136 312" strokeWidth="2" />
          <path d="M154 318 L142 426 M220 320 L236 426" strokeWidth="2" />
          <AnchorPoint cx="214" cy="106" accent={accent} />
        </g>
      );

    case 'balcony-profile':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Horizontal railing bar */}
          <line x1="28" y1="274" x2="332" y2="274" strokeWidth="2" strokeDasharray="8 4" />
          <line x1="28" y1="284" x2="332" y2="284" strokeWidth="1" opacity="0.5" />
          {/* Profile head facing sunset */}
          <ellipse cx="198" cy="126" rx="20" ry="25" fill={fill} strokeWidth="2" />
          <GazeArrow x1="222" y1="126" x2="266" y2="122" accent={accent} />
          {/* Forward-leaning diagonal torso */}
          <path
            d="M144 176 Q188 158 214 174 L196 296 L124 296 Z"
            fill={fill}
            strokeWidth="2"
          />
          {/* Forearms resting on balustrade */}
          <path d="M196 176 L218 268 L266 268" strokeWidth="2.1" />
          <path d="M148 180 L166 268 L224 268" strokeWidth="1.9" />
          <path d="M138 296 L124 422 M180 296 L174 422" strokeWidth="2" />
          <AnchorPoint cx="242" cy="268" accent={accent} />
        </g>
      );

    case 'power-seated-stool':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Center symmetry axis */}
          <line x1="180" y1="54" x2="180" y2="432" strokeWidth="1.1" strokeDasharray="4 5" opacity="0.55" />
          {/* Minimalist studio stool */}
          <line x1="128" y1="306" x2="232" y2="306" strokeWidth="1.8" opacity="0.7" />
          <path d="M142 306 L132 426 M218 306 L228 426 M136 372 L224 372" strokeWidth="1.3" opacity="0.55" />
          {/* Upright seated torso */}
          <ellipse cx="180" cy="108" rx="20" ry="25" fill={fill} strokeWidth="2.1" />
          <path d="M138 152 Q180 140 222 152 L214 282 L146 282 Z" fill={fill} strokeWidth="2" />
          {/* Arms clasping softly at knee */}
          <path d="M140 156 L132 232 L176 286 M220 156 L228 232 L184 286" strokeWidth="2" />
          {/* Staggered stool legs: one hooked, one planted */}
          <path d="M154 282 L146 350 L158 372" strokeWidth="2.1" />
          <path d="M206 282 L216 356 L204 426" strokeWidth="2.1" />
          <AnchorPoint cx="180" cy="286" accent={accent} />
        </g>
      );

    case 'beach-silhouette-sway':
      return (
        <g stroke={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Lower third beach horizon */}
          <line x1="24" y1="336" x2="336" y2="336" strokeWidth="1.2" strokeDasharray="6 5" opacity="0.6" />
          {/* Head lifted gently */}
          <ellipse cx="176" cy="108" rx="19" ry="24" transform="rotate(8 176 108)" fill={fill} strokeWidth="2" />
          <GazeArrow x1="198" y1="98" x2="232" y2="80" accent={accent} />
          {/* S-curve torso */}
          <path
            d="M148 150 Q180 138 208 154 C216 196 226 232 214 274 L148 274 C146 232 152 194 148 150 Z"
            fill={fill}
            strokeWidth="2"
          />
          {/* Arm lifted gracefully to hair */}
          <path d="M150 152 L116 126 L154 96" strokeWidth="2.1" />
          {/* Breezy relaxed extended arm */}
          <path d="M208 156 L246 218 L254 268" strokeWidth="2" />
          {/* Weight on hip, opposite knee soft */}
          <path d="M164 274 L152 350 L166 420 M202 274 L212 356 L202 424" strokeWidth="2.1" />
          <AnchorPoint cx="154" cy="96" accent={accent} />
          <AnchorPoint cx="216" cy="252" accent={accent} />
        </g>
      );
  }
}

export const PoseSvgOverlay: React.FC<PoseSvgOverlayProps> = ({
  frameKey,
  color = 'light',
  opacity = 0.85,
  mirrored = false,
  compact = false,
  className = '',
}) => {
  const palette = COLOR_MAP[color];

  return (
    <svg
      viewBox="0 0 360 480"
      className={`pointer-events-none select-none ${className}`}
      style={{
        opacity,
        transform: mirrored ? 'scaleX(-1)' : undefined,
        transition: 'opacity 150ms ease, transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      aria-hidden="true"
    >
      {/* Subtle Leica viewfinder corner framing brackets */}
      {!compact && (
        <g stroke={palette.stroke} strokeWidth="1.2" opacity="0.48">
          <polyline points="20,40 20,20 40,20" fill="none" />
          <polyline points="320,20 340,20 340,40" fill="none" />
          <polyline points="20,440 20,460 40,460" fill="none" />
          <polyline points="320,460 340,460 340,440" fill="none" />
        </g>
      )}
      <FrameShapes
        frameKey={frameKey}
        stroke={palette.stroke}
        accent={palette.accent}
        fill={palette.fill}
      />
    </svg>
  );
};
