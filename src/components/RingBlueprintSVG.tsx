import { useId } from 'react';
import type { GemstoneCut, GemstoneSpecies, MetalAlloy, RingConfiguration } from '../types/jewellery';

export type StudioViewAngle = 'top' | 'profile' | 'scale';

interface RingBlueprintSVGProps {
  config: Omit<RingConfiguration, 'id' | 'name'> | RingConfiguration;
  viewAngle?: StudioViewAngle;
  className?: string;
}

function getMetalPalette(metal: MetalAlloy) {
  switch (metal) {
    case 'yellow-gold':
      return {
        light: '#F7E7B4',
        mid: '#D8B15C',
        dark: '#977225',
        stroke: '#7A5918',
        inner: '#B8913F',
      };
    case 'rose-gold':
      return {
        light: '#F6DDD1',
        mid: '#DDA28B',
        dark: '#9D624C',
        stroke: '#7E4A37',
        inner: '#B87B64',
      };
    case 'white-gold':
      return {
        light: '#FAFAFC',
        mid: '#D9DCE2',
        dark: '#989EA8',
        stroke: '#6D737D',
        inner: '#B2B7C0',
      };
    case 'platinum':
    default:
      return {
        light: '#FFFFFF',
        mid: '#D5D8DE',
        dark: '#8C929C',
        stroke: '#5E646E',
        inner: '#AAB0BA',
      };
  }
}

function getGemPalette(species: GemstoneSpecies) {
  switch (species) {
    case 'ceylon-sapphire':
      return {
        core: '#1D4ED8',
        bright: '#60A5FA',
        deep: '#1E2A5E',
        facetStroke: '#93C5FD',
        tableTint: '#2563EB',
      };
    case 'colombian-emerald':
      return {
        core: '#0F6B4B',
        bright: '#4ADE80',
        deep: '#063B27',
        facetStroke: '#86EFAC',
        tableTint: '#15803D',
      };
    case 'lab-diamond':
      return {
        core: '#F4F8FC',
        bright: '#FFFFFF',
        deep: '#BCCBD9',
        facetStroke: '#7C90A3',
        tableTint: '#E9F2FA',
      };
    case 'natural-diamond':
    default:
      return {
        core: '#F8FAFC',
        bright: '#FFFFFF',
        deep: '#C3CCD6',
        facetStroke: '#7E8A97',
        tableTint: '#EDF2F7',
      };
  }
}

function renderGemCutTop(
  cut: GemstoneCut,
  species: GemstoneSpecies,
  scale: number,
  isBezel: boolean,
  metalPalette: ReturnType<typeof getMetalPalette>,
  uid: string
) {
  const gem = getGemPalette(species);
  const cx = 220;
  const cy = 148;
  const gemGradId = `gemGrad-${uid}`;
  const metalGradId = `metalGrad-${uid}`;

  const rxBase =
    cut === 'round' || cut === 'asscher'
      ? 28
      : cut === 'cushion'
        ? 30
        : cut === 'oval'
          ? 24
          : cut === 'emerald'
            ? 23
            : 23;
  const ryBase =
    cut === 'round' || cut === 'asscher'
      ? 28
      : cut === 'cushion'
        ? 27
        : cut === 'oval'
          ? 34
          : cut === 'emerald'
            ? 33
            : 35;

  const rx = rxBase * scale;
  const ry = ryBase * scale;

  return (
    <g>
      <defs>
        <radialGradient id={gemGradId} cx="38%" cy="32%" r="70%">
          <stop offset="0%" stopColor={gem.bright} />
          <stop offset="55%" stopColor={gem.core} />
          <stop offset="100%" stopColor={gem.deep} />
        </radialGradient>
      </defs>

      {isBezel && (
        <>
          {cut === 'round' || cut === 'oval' ? (
            <ellipse
              cx={cx}
              cy={cy}
              rx={rx + 6}
              ry={ry + 6}
              fill={`url(#${metalGradId})`}
              stroke={metalPalette.stroke}
              strokeWidth="1.4"
            />
          ) : cut === 'pear' ? (
            <path
              d={`M ${cx} ${cy - ry - 7} C ${cx + rx + 9} ${cy - ry * 0.25}, ${cx + rx + 8} ${cy + ry + 6}, ${cx} ${cy + ry + 6} C ${cx - rx - 8} ${cy + ry + 6}, ${cx - rx - 9} ${cy - ry * 0.25}, ${cx} ${cy - ry - 7} Z`}
              fill={`url(#${metalGradId})`}
              stroke={metalPalette.stroke}
              strokeWidth="1.4"
            />
          ) : (
            <rect
              x={cx - rx - 6}
              y={cy - ry - 6}
              width={(rx + 6) * 2}
              height={(ry + 6) * 2}
              rx={cut === 'cushion' ? 14 : 6}
              fill={`url(#${metalGradId})`}
              stroke={metalPalette.stroke}
              strokeWidth="1.4"
            />
          )}
        </>
      )}

      {/* Main Gemstone Body */}
      {cut === 'round' && (
        <g>
          <circle
            cx={cx}
            cy={cy}
            r={rx}
            fill={`url(#${gemGradId})`}
            stroke={gem.facetStroke}
            strokeWidth="1.2"
          />
          <polygon
            points={`${cx},${cy - rx * 0.56} ${cx + rx * 0.4},${cy - rx * 0.4} ${cx + rx * 0.56},${cy} ${cx + rx * 0.4},${cy + rx * 0.4} ${cx},${cy + rx * 0.56} ${cx - rx * 0.4},${cy + rx * 0.4} ${cx - rx * 0.56},${cy} ${cx - rx * 0.4},${cy - rx * 0.4}`}
            fill={gem.tableTint}
            fillOpacity="0.45"
            stroke={gem.facetStroke}
            strokeWidth="0.9"
          />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={cx + Math.cos(rad) * rx * 0.56}
                y1={cy + Math.sin(rad) * rx * 0.56}
                x2={cx + Math.cos(rad) * rx}
                y2={cy + Math.sin(rad) * rx}
                stroke={gem.facetStroke}
                strokeWidth="0.75"
              />
            );
          })}
          {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={cx + Math.cos(rad) * rx * 0.35}
                y1={cy + Math.sin(rad) * rx * 0.35}
                x2={cx + Math.cos(rad) * rx * 0.96}
                y2={cy + Math.sin(rad) * rx * 0.96}
                stroke={gem.facetStroke}
                strokeWidth="0.55"
                strokeOpacity="0.7"
              />
            );
          })}
        </g>
      )}

      {cut === 'oval' && (
        <g>
          <ellipse
            cx={cx}
            cy={cy}
            rx={rx}
            ry={ry}
            fill={`url(#${gemGradId})`}
            stroke={gem.facetStroke}
            strokeWidth="1.2"
          />
          <ellipse
            cx={cx}
            cy={cy}
            rx={rx * 0.54}
            ry={ry * 0.56}
            fill={gem.tableTint}
            fillOpacity="0.45"
            stroke={gem.facetStroke}
            strokeWidth="0.9"
          />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={cx + Math.cos(rad) * rx * 0.54}
                y1={cy + Math.sin(rad) * ry * 0.56}
                x2={cx + Math.cos(rad) * rx}
                y2={cy + Math.sin(rad) * ry}
                stroke={gem.facetStroke}
                strokeWidth="0.75"
              />
            );
          })}
        </g>
      )}

      {(cut === 'emerald' || cut === 'asscher') && (
        <g>
          <polygon
            points={`${cx - rx + 6},${cy - ry} ${cx + rx - 6},${cy - ry} ${cx + rx},${cy - ry + 6} ${cx + rx},${cy + ry - 6} ${cx + rx - 6},${cy + ry} ${cx - rx + 6},${cy + ry} ${cx - rx},${cy + ry - 6} ${cx - rx},${cy - ry + 6}`}
            fill={`url(#${gemGradId})`}
            stroke={gem.facetStroke}
            strokeWidth="1.2"
          />
          <polygon
            points={`${cx - rx * 0.72 + 4},${cy - ry * 0.75} ${cx + rx * 0.72 - 4},${cy - ry * 0.75} ${cx + rx * 0.72},${cy - ry * 0.75 + 4} ${cx + rx * 0.72},${cy + ry * 0.75 - 4} ${cx + rx * 0.72 - 4},${cy + ry * 0.75} ${cx - rx * 0.72 + 4},${cy + ry * 0.75} ${cx - rx * 0.72},${cy + ry * 0.75 - 4} ${cx - rx * 0.72},${cy - ry * 0.75 + 4}`}
            fill="none"
            stroke={gem.facetStroke}
            strokeWidth="0.85"
          />
          <polygon
            points={`${cx - rx * 0.52 + 3},${cy - ry * 0.56} ${cx + rx * 0.52 - 3},${cy - ry * 0.56} ${cx + rx * 0.52},${cy - ry * 0.56 + 3} ${cx + rx * 0.52},${cy + ry * 0.56 - 3} ${cx + rx * 0.52 - 3},${cy + ry * 0.56} ${cx - rx * 0.52 + 3},${cy + ry * 0.56} ${cx - rx * 0.52},${cy + ry * 0.56 - 3} ${cx - rx * 0.52},${cy - ry * 0.56 + 3}`}
            fill={gem.tableTint}
            fillOpacity="0.45"
            stroke={gem.facetStroke}
            strokeWidth="0.85"
          />
          <line x1={cx - rx} y1={cy - ry + 6} x2={cx - rx * 0.52} y2={cy - ry * 0.56 + 3} stroke={gem.facetStroke} strokeWidth="0.7" />
          <line x1={cx + rx} y1={cy - ry + 6} x2={cx + rx * 0.52} y2={cy - ry * 0.56 + 3} stroke={gem.facetStroke} strokeWidth="0.7" />
          <line x1={cx - rx} y1={cy + ry - 6} x2={cx - rx * 0.52} y2={cy + ry * 0.56 - 3} stroke={gem.facetStroke} strokeWidth="0.7" />
          <line x1={cx + rx} y1={cy + ry - 6} x2={cx + rx * 0.52} y2={cy + ry * 0.56 - 3} stroke={gem.facetStroke} strokeWidth="0.7" />
        </g>
      )}

      {cut === 'cushion' && (
        <g>
          <rect
            x={cx - rx}
            y={cy - ry}
            width={rx * 2}
            height={ry * 2}
            rx={11 * scale}
            fill={`url(#${gemGradId})`}
            stroke={gem.facetStroke}
            strokeWidth="1.2"
          />
          <rect
            x={cx - rx * 0.58}
            y={cy - ry * 0.58}
            width={rx * 1.16}
            height={ry * 1.16}
            rx={5 * scale}
            fill={gem.tableTint}
            fillOpacity="0.45"
            stroke={gem.facetStroke}
            strokeWidth="0.9"
          />
          <line x1={cx - rx + 4} y1={cy - ry + 4} x2={cx - rx * 0.58} y2={cy - ry * 0.58} stroke={gem.facetStroke} strokeWidth="0.75" />
          <line x1={cx + rx - 4} y1={cy - ry + 4} x2={cx + rx * 0.58} y2={cy - ry * 0.58} stroke={gem.facetStroke} strokeWidth="0.75" />
          <line x1={cx - rx + 4} y1={cy + ry - 4} x2={cx - rx * 0.58} y2={cy + ry * 0.58} stroke={gem.facetStroke} strokeWidth="0.75" />
          <line x1={cx + rx - 4} y1={cy + ry - 4} x2={cx + rx * 0.58} y2={cy + ry * 0.58} stroke={gem.facetStroke} strokeWidth="0.75" />
          <line x1={cx} y1={cy - ry} x2={cx} y2={cy - ry * 0.58} stroke={gem.facetStroke} strokeWidth="0.75" />
          <line x1={cx} y1={cy + ry} x2={cx} y2={cy + ry * 0.58} stroke={gem.facetStroke} strokeWidth="0.75" />
          <line x1={cx - rx} y1={cy} x2={cx - rx * 0.58} y2={cy} stroke={gem.facetStroke} strokeWidth="0.75" />
          <line x1={cx + rx} y1={cy} x2={cx + rx * 0.58} y2={cy} stroke={gem.facetStroke} strokeWidth="0.75" />
        </g>
      )}

      {cut === 'pear' && (
        <g>
          <path
            d={`M ${cx} ${cy - ry} C ${cx + rx * 1.05} ${cy - ry * 0.2}, ${cx + rx * 1.05} ${cy + ry}, ${cx} ${cy + ry} C ${cx - rx * 1.05} ${cy + ry}, ${cx - rx * 1.05} ${cy - ry * 0.2}, ${cx} ${cy - ry} Z`}
            fill={`url(#${gemGradId})`}
            stroke={gem.facetStroke}
            strokeWidth="1.2"
          />
          <path
            d={`M ${cx} ${cy - ry * 0.56} C ${cx + rx * 0.58} ${cy - ry * 0.1}, ${cx + rx * 0.58} ${cy + ry * 0.58}, ${cx} ${cy + ry * 0.58} C ${cx - rx * 0.58} ${cy + ry * 0.58}, ${cx - rx * 0.58} ${cy - ry * 0.1}, ${cx} ${cy - ry * 0.56} Z`}
            fill={gem.tableTint}
            fillOpacity="0.45"
            stroke={gem.facetStroke}
            strokeWidth="0.85"
          />
          <line x1={cx} y1={cy - ry} x2={cx} y2={cy - ry * 0.56} stroke={gem.facetStroke} strokeWidth="0.7" />
          <line x1={cx} y1={cy + ry} x2={cx} y2={cy + ry * 0.58} stroke={gem.facetStroke} strokeWidth="0.7" />
          <line x1={cx - rx * 0.72} y1={cy + ry * 0.3} x2={cx - rx * 0.42} y2={cy + ry * 0.2} stroke={gem.facetStroke} strokeWidth="0.7" />
          <line x1={cx + rx * 0.72} y1={cy + ry * 0.3} x2={cx + rx * 0.42} y2={cy + ry * 0.2} stroke={gem.facetStroke} strokeWidth="0.7" />
        </g>
      )}
    </g>
  );
}

export function RingBlueprintSVG({
  config,
  viewAngle = 'top',
  className = '',
}: RingBlueprintSVGProps) {
  const rawUid = useId();
  const uid = rawUid.replace(/:/g, '');
  const metalGradId = `metalGrad-${uid}`;
  const bandInnerGradId = `bandInnerGrad-${uid}`;
  const draftGridId = `draftGrid-${uid}`;

  const metal = getMetalPalette(config.metal);
  const gem = getGemPalette(config.species);
  const caratScale = 0.78 + ((config.carat - 0.8) / 2.7) * 0.52;
  const isBezel = config.setting === 'architectural-bezel';
  const isSixProng = config.setting === 'six-prong-solitaire';
  const isThreeStone = config.setting === 'three-stone-baguette';
  const isHiddenHalo = config.setting === 'hidden-halo-pave';
  const isPaveBand = config.bandProfile === 'pave-half-eternity';
  const bandHalfWidth =
    config.bandProfile === 'flat-architectural'
      ? 14
      : config.bandProfile === 'comfort-fit'
        ? 11
        : 9;

  const cx = 220;
  const cy = 148;

  // Prong coordinates around center stone
  const rxProng = (config.cut === 'oval' || config.cut === 'emerald' || config.cut === 'pear' ? 24 : 28) * caratScale;
  const ryProng = (config.cut === 'oval' || config.cut === 'emerald' || config.cut === 'pear' ? 33 : 28) * caratScale;

  const prongs = isSixProng
    ? [30, 90, 150, 210, 270, 330]
    : [42, 138, 222, 318];

  return (
    <svg
      viewBox="0 0 440 310"
      className={`w-full h-full select-none ${className}`}
      role="img"
      aria-label={`Architectural blueprint of ${config.carat.toFixed(2)} carat ${config.cut} engagement ring in ${config.metal}`}
    >
      <defs>
        <linearGradient id={metalGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={metal.light} />
          <stop offset="48%" stopColor={metal.mid} />
          <stop offset="100%" stopColor={metal.dark} />
        </linearGradient>
        <linearGradient id={bandInnerGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={metal.dark} />
          <stop offset="50%" stopColor={metal.inner} />
          <stop offset="100%" stopColor={metal.light} />
        </linearGradient>
        <pattern id={draftGridId} width="22" height="22" patternUnits="userSpaceOnUse">
          <path
            d="M 22 0 L 0 0 0 22"
            fill="none"
            stroke="#E5E1D8"
            strokeWidth="0.6"
          />
        </pattern>
      </defs>

      {/* Architectural Alabaster Drafting Background */}
      <rect width="440" height="310" fill="#F7F5F0" />
      <rect width="440" height="310" fill={`url(#${draftGridId})`} opacity="0.65" />

      {/* Precision Crosshairs */}
      <line x1="220" y1="20" x2="220" y2="285" stroke="#D9D4C9" strokeWidth="0.8" strokeDasharray="4 4" />
      <line x1="40" y1={viewAngle === 'top' ? 148 : 168} x2="400" y2={viewAngle === 'top' ? 148 : 168} stroke="#D9D4C9" strokeWidth="0.8" strokeDasharray="4 4" />

      {viewAngle === 'top' && (
        <g>
          {/* Horizontal Band Shank */}
          <rect
            x="48"
            y={cy - bandHalfWidth}
            width="344"
            height={bandHalfWidth * 2}
            rx={bandHalfWidth}
            fill={`url(#${metalGradId})`}
            stroke={metal.stroke}
            strokeWidth="1.2"
          />
          {config.bandProfile === 'knife-edge' && (
            <line
              x1="54"
              y1={cy}
              x2="386"
              y2={cy}
              stroke={metal.light}
              strokeWidth="1.5"
              opacity="0.9"
            />
          )}

          {/* Pavé melee diamonds on band */}
          {isPaveBand &&
            [-115, -98, -81, -64, 64, 81, 98, 115].map((dx) => (
              <g key={dx}>
                <circle
                  cx={cx + dx}
                  cy={cy}
                  r="4.2"
                  fill="#FFFFFF"
                  stroke="#7E8A97"
                  strokeWidth="0.8"
                />
                <circle cx={cx + dx} cy={cy} r="2.1" fill="#E9F0F6" />
              </g>
            ))}

          {/* Three-Stone Baguette Shoulders */}
          {isThreeStone && (
            <g>
              <polygon
                points={`${cx - rxProng - 28},${cy - 8} ${cx - rxProng - 5},${cy - 11} ${cx - rxProng - 5},${cy + 11} ${cx - rxProng - 28},${cy + 8}`}
                fill="#FFFFFF"
                stroke="#7E8A97"
                strokeWidth="1"
              />
              <polygon
                points={`${cx + rxProng + 5},${cy - 11} ${cx + rxProng + 28},${cy - 8} ${cx + rxProng + 28},${cy + 8} ${cx + rxProng + 5},${cy + 11}`}
                fill="#FFFFFF"
                stroke="#7E8A97"
                strokeWidth="1"
              />
            </g>
          )}

          {/* Hidden Halo Subtle Collar Indicator */}
          {isHiddenHalo && (
            <ellipse
              cx={cx}
              cy={cy}
              rx={rxProng + 5}
              ry={ryProng + 5}
              fill="none"
              stroke="#9CA3AF"
              strokeWidth="1.5"
              strokeDasharray="2 3"
            />
          )}

          {/* Center Gemstone */}
          {renderGemCutTop(config.cut, config.species, caratScale, isBezel, metal, uid)}

          {/* Prongs */}
          {!isBezel &&
            prongs.map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const px = cx + Math.cos(rad) * (rxProng - 1);
              const py = cy + Math.sin(rad) * (ryProng - 1);
              return (
                <circle
                  key={deg}
                  cx={px}
                  cy={py}
                  r="4.4"
                  fill={`url(#${metalGradId})`}
                  stroke={metal.stroke}
                  strokeWidth="1"
                />
              );
            })}

          {/* Caliper Measurement Lines */}
          <line
            x1={cx - rxProng}
            y1={cy + ryProng + 24}
            x2={cx + rxProng}
            y2={cy + ryProng + 24}
            stroke="#575550"
            strokeWidth="0.9"
          />
          <line x1={cx - rxProng} y1={cy + ryProng + 20} x2={cx - rxProng} y2={cy + ryProng + 28} stroke="#575550" strokeWidth="0.9" />
          <line x1={cx + rxProng} y1={cy + ryProng + 20} x2={cx + rxProng} y2={cy + ryProng + 28} stroke="#575550" strokeWidth="0.9" />
          <text
            x={cx}
            y={cy + ryProng + 38}
            textAnchor="middle"
            className="fill-[#575550] text-[10px]"
            style={{ fontFamily: 'JetBrains Mono, monospace' }}
          >
            {(6.2 + (config.carat - 0.8) * 1.45).toFixed(2)} mm crown span · {config.carat.toFixed(2)} ct
          </text>
        </g>
      )}

      {viewAngle === 'profile' && (
        <g>
          {/* Ring Hoop Side Elevation */}
          <circle
            cx={cx}
            cy="192"
            r="74"
            fill="none"
            stroke={`url(#${metalGradId})`}
            strokeWidth={bandHalfWidth * 1.45}
          />
          <circle
            cx={cx}
            cy="192"
            r="74"
            fill="none"
            stroke={metal.stroke}
            strokeWidth="1"
          />
          <circle
            cx={cx}
            cy="192"
            r={74 - bandHalfWidth * 0.72}
            fill="none"
            stroke={metal.stroke}
            strokeWidth="0.9"
          />

          {/* Cathedral Shoulders if selected */}
          {config.setting === 'cathedral-trellis' && (
            <path
              d={`M ${cx - 56} 139 Q ${cx - 32} 102 ${cx - 22} 96 L ${cx + 22} 96 Q ${cx + 32} 102 ${cx + 56} 139`}
              fill="none"
              stroke={`url(#${metalGradId})`}
              strokeWidth="6"
              strokeLinecap="round"
            />
          )}

          {/* Basket / Gallery Collet */}
          <path
            d={`M ${cx - 28 * caratScale} 94 L ${cx + 28 * caratScale} 94 L ${cx + 15 * caratScale} 122 L ${cx - 15 * caratScale} 122 Z`}
            fill={`url(#${metalGradId})`}
            stroke={metal.stroke}
            strokeWidth="1.2"
          />

          {/* Hidden Halo Melee on Gallery */}
          {isHiddenHalo && (
            <g>
              {[-18, -9, 0, 9, 18].map((dx) => (
                <circle
                  key={dx}
                  cx={cx + dx * caratScale}
                  cy="98"
                  r="2.4"
                  fill="#FFFFFF"
                  stroke="#64748B"
                  strokeWidth="0.7"
                />
              ))}
            </g>
          )}

          {/* Gemstone Profile Pavilion & Crown */}
          <polygon
            points={`${cx - 29 * caratScale},93 ${cx - 18 * caratScale},79 ${cx + 18 * caratScale},79 ${cx + 29 * caratScale},93 ${cx},118`}
            fill={gem.core}
            fillOpacity="0.9"
            stroke={gem.facetStroke}
            strokeWidth="1.2"
          />
          <line
            x1={cx - 29 * caratScale}
            y1="93"
            x2={cx + 29 * caratScale}
            y2="93"
            stroke={gem.facetStroke}
            strokeWidth="1"
          />

          {/* Bezel Rim or Side Prongs */}
          {isBezel ? (
            <rect
              x={cx - 31 * caratScale}
              y="84"
              width={62 * caratScale}
              height="12"
              rx="2"
              fill={`url(#${metalGradId})`}
              stroke={metal.stroke}
              strokeWidth="1.1"
            />
          ) : (
            <>
              <path
                d={`M ${cx - 16 * caratScale} 121 Q ${cx - 30 * caratScale} 102 ${cx - 27 * caratScale} 84`}
                fill="none"
                stroke={metal.stroke}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d={`M ${cx + 16 * caratScale} 121 Q ${cx + 30 * caratScale} 102 ${cx + 27 * caratScale} 84`}
                fill="none"
                stroke={metal.stroke}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </>
          )}

          {/* Inside-Band Laser Engraving Preview */}
          <text
            x={cx}
            y="251"
            textAnchor="middle"
            className="fill-[#575550] text-[9px] tracking-[0.14em]"
            style={{ fontFamily: 'JetBrains Mono, monospace' }}
          >
            {config.engraving.trim() ? config.engraving.trim().toUpperCase() : 'NO ENGRAVING'}
          </text>
        </g>
      )}

      {viewAngle === 'scale' && (
        <g>
          {/* Minimalist Anatomical Finger Silhouette (US 6 reference = 16.5mm diameter) */}
          <path
            d="M 162 295 L 166 105 C 166 64, 274 64, 274 105 L 278 295 Z"
            fill="#EFECE6"
            stroke="#D6D1C7"
            strokeWidth="1.2"
          />
          {/* Knuckle Crease */}
          <path
            d="M 184 148 Q 220 156 256 148"
            fill="none"
            stroke="#D6D1C7"
            strokeWidth="1"
          />
          {/* Band Seated on Finger */}
          <rect
            x="164"
            y={184 - bandHalfWidth * 0.75}
            width="112"
            height={bandHalfWidth * 1.5}
            rx="4"
            fill={`url(#${metalGradId})`}
            stroke={metal.stroke}
            strokeWidth="1.1"
          />
          {/* Scaled Stone in Position */}
          <g transform={`translate(0, 36) scale(${0.72}) translate(${cx * 0.39}, ${cy * 0.39})`}>
            {renderGemCutTop(config.cut, config.species, caratScale, isBezel, metal, uid)}
          </g>
          <text
            x={cx}
            y="42"
            textAnchor="middle"
            className="fill-[#575550] text-[10px]"
            style={{ fontFamily: 'JetBrains Mono, monospace' }}
          >
            PROPORTION PREVIEW · {config.ringSize} · {config.carat.toFixed(2)} ct
          </text>
        </g>
      )}

      {/* Subtle Corner Drawing Stamp */}
      <text
        x="18"
        y="294"
        className="fill-[#7A766E] text-[9.5px]"
        style={{ fontFamily: 'JetBrains Mono, monospace' }}
      >
        MAISON AURELIA CAD · {config.metal.toUpperCase()} · {config.setting.toUpperCase()}
      </text>
    </svg>
  );
}
