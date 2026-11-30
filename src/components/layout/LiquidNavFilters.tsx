/**
 * Figma Glass → SVG approximation
 * Light 80% @ -123° | Refraction 100 | Depth 67 | Dispersion 100 | Frost 0 | Shiny 28 | Spray 79
 */
export function LiquidNavFilters() {
  return (
    <svg className="pointer-events-none absolute h-0 w-0 overflow-hidden" aria-hidden focusable="false">
      <defs>
        <filter
          id="glass-distortion"
          x="-5%"
          y="-20%"
          width="110%"
          height="140%"
          filterUnits="objectBoundingBox"
          colorInterpolationFilters="sRGB"
        >
          {/* Spray / surface map */}
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.008 0.02"
            numOctaves="2"
            seed="79"
            result="turbulence"
          />

          {/* Soft depth map (Depth ~67) */}
          <feGaussianBlur in="turbulence" stdDeviation="2.2" result="softMap" />

          {/* Specular light from top-left (~-123°, intensity 80%, shiny 28) */}
          <feSpecularLighting
            in="softMap"
            surfaceScale="6.7"
            specularConstant="0.8"
            specularExponent="28"
            lightingColor="#ffffff"
            result="specLight"
          >
            <fePointLight x="-180" y="-140" z="280" />
          </feSpecularLighting>

          <feComposite
            in="specLight"
            in2="SourceGraphic"
            operator="arithmetic"
            k1="0"
            k2="0.28"
            k3="1"
            k4="0"
            result="lit"
          />

          {/* Refraction — softened from Figma max */}
          <feDisplacementMap
            in="lit"
            in2="softMap"
            scale="42"
            xChannelSelector="R"
            yChannelSelector="G"
            result="refracted"
          />

          {/* Dispersion — light RGB split */}
          <feOffset in="refracted" dx="0.6" dy="0" result="rShift" />
          <feOffset in="refracted" dx="-0.5" dy="0.2" result="bShift" />
          <feColorMatrix
            in="rShift"
            type="matrix"
            values="1 0 0 0 0
                    0 0 0 0 0
                    0 0 0 0 0
                    0 0 0 1 0"
            result="red"
          />
          <feColorMatrix
            in="refracted"
            type="matrix"
            values="0 0 0 0 0
                    0 1 0 0 0
                    0 0 0 0 0
                    0 0 0 1 0"
            result="green"
          />
          <feColorMatrix
            in="bShift"
            type="matrix"
            values="0 0 0 0 0
                    0 0 0 0 0
                    0 0 1 0 0
                    0 0 0 1 0"
            result="blue"
          />
          <feBlend in="red" in2="green" mode="screen" result="rg" />
          <feBlend in="rg" in2="blue" mode="screen" />
        </filter>
      </defs>
    </svg>
  )
}
