const truss = Array.from({ length: 9 }, (_, i) => `
  <g transform="translate(0 ${122 + i * 22})">
    <path d="M171 0h52M173 0l30 22-1-22-29 22M205 0l15 22V0l-15 22" stroke-width="2.6"/>
    <path d="M168 0h58" stroke-width="4"/>
    <path d="M179 4h7m-7 4h7m-7 4h7m-7 4h7" stroke-width="1"/>
  </g>`).join('')

const tower = `
  <g stroke="currentColor" fill="none" stroke-width="3">
    <path d="M175 112 115 324m65-208L56 325m142-230 50 234" stroke-width="1"/>
    <path d="M173 111v213m30-211v211m17-209v209M179 125v196m7-196v196" stroke-width="4"/>
    ${truss}
    <path d="M176 108V66m0 12h43l42 17H164l12-17 18 17 13-17 11 17 8-13m30 12v16" stroke-width="2"/>
    <path d="M164 98h97m-92 13h56v9h-56z" fill="currentColor"/>
    <path d="M183 111v-12h20v12m22 4v-11h31v10m-15 1v-11m-43-26V57m-3 8h6" stroke-width="1.6"/>
    <path d="M213 118h58m-58 83h56m-56 79h54" stroke-width="6"/>
    <path d="M219 136l36-18m-36 102 36-18m-36 96 36-18"/>
    <path d="M195 121v199m17-110v110" stroke="var(--orange)"/>
    <path d="M174 68h4" stroke="var(--orange)" stroke-width="4"/>
  </g>`

const desert = `
  <path fill="#b1c2c4" d="M0 264l58-24 26 6 35-10 32 11 98-11 44 7 49 7 20-9 11 2 23-14 18-2 52-41 12-4 20 14 16 3 27 21 36 6 63-35v170H0Z"/>
  <path fill="#749298" d="M0 276l68-20 12 3 52-14 53 18 79-5 91 8 116-77-25 28 34-17-26 30 36-15 36 3-48 6 30 8 24-5 24 15 84-34v131H0Z"/>
  <path fill="url(#shade)" d="M0 264l127-18 86 34 64-17 75-3 120-74-53 53 97-26 39 28 85-22v106H0Z"/>
  <path fill="#496671" d="M0 271l47-4 76 7 24 9 65-5 71 13 76-16 66-8 60-21 53 1 37-12 65 16v91H0Z"/>
  <path fill="#e6dfcb" d="M0 299l122-8 21 3 141 8 146-12 134 1 76-11v70H0Z"/>
  <path fill="#91a7a7" d="m0 304 103-4-48 6 252 1 123-11 136-2-80 6 154-9v35H0Z"/>
  <path fill="currentColor" d="M0 324l119-3 67-5 63 6 391-14v78H0Z"/>
  <path fill="#63828a" d="M0 335l247-6 105 2-267 7 330 7-354 6 83-4-144-2zm640-17-215 6 119 1-52 5 148-5z"/>
  <path fill="#c9c5ad" d="m0 369 151-7 90 3-189 6zm426-7 214-13v4z"/>
  <path fill="currentColor" d="M0 363l55-14 8-5 11-1 8 3 36 1 6 4 49 3-24 5L0 376zm640-19-71-1-12 6-20 2-31 14 134-9z"/>
  <g stroke="currentColor" fill="none">
    <path d="m516 312 16-116 13 117m-19-83h11m-15 30h18m-21 26h23m-22 0 19-26h-16l13-30M532 202v-28m-6 12h12m-18 11h24m-12 13-65 110m65-110 63 110" stroke-width="1.8"/>
    <path d="M491 313v-40h-10v40m2-51h7m-4-13v26" stroke-width="2"/>
    <path d="M343 323v-31q0-21 14-21h19q14 0 14 21v31m-24-52v-22h12v13m24 59v-26h20v26" fill="var(--paper)" stroke-width="3"/>
    <path d="M370 273q18 0 18 18v31h-12v-33q0-14-6-16M344 297h45v5h-45zM419 322v-22h46v21" fill="currentColor"/>
    <path d="M345 286h44m-52 34v-35h9m-22 33h78m-52 0v-45m6 45v-45" stroke-width="1.8"/>
  </g>`

const rocket = `
  <g id="rocket">
    <g class="exhaust">
      <path fill="var(--orange)" d="m275 297-11 64 14-11 13 85 10-88 15 23-12-73"/>
      <path fill="#fff3c0" d="m281 303 9 68 10-68z"/>
    </g>
    <g stroke="currentColor" stroke-width="2">
      <path d="m277 289-5 16h36l-5-16M290 48v23" fill="currentColor"/>
      <path d="M290 60q-16 26-16 51v131l-7 23v28h46v-28l-7-23V111q0-25-16-51Z" fill="#fff8e6"/>
      <path fill="#b1c5c6" stroke="none" d="M290 63q7 26 6 49v132l3 20v27h13v-25l-7-22V104q-2-24-15-41"/>
      <path d="M290 60q-11 18-14 35h28q-3-17-14-35" fill="var(--orange)"/>
      <path d="M275 111h30v12h-30zm0 83h30v9h-30zm-5 68h40v14h-40z" fill="currentColor"/>
      <path d="M274 130h32v6h-32zm0 83h32v26h-32z" stroke="none" fill="var(--orange)"/>
      <path d="M277 243h27m-36 40h44m-38-105h32m-32 6h32M300 138v54m-21 20v28"/>
      <path d="m274 238-23 40v22l23-10zm32 0 23 40v22l-23-10z" fill="#fff8e6"/>
      <path d="m251 289 22-10v11l-22 10zm78 0-22-10v11l22 10zM290 247l-3 50h6z" fill="var(--orange)"/>
      <circle cx="290" cy="154" r="7" fill="currentColor"/>
      <path d="m280 159 20-10" stroke="var(--paper)" stroke-width="2.4"/>
    </g>
  </g>`

export function range() {
  return `
    <rect width="640" height="386" fill="#d3ded8"/>
    <circle cx="461" cy="132" r="79" fill="var(--orange)"/>
    <path fill="url(#shade)" d="M0 0h640v63L0 168Z" opacity=".38"/>
    <g fill="#fff9e8">
      <path d="M0 157h125l-8-4H97l-5-6-28-3-6-12-24-4-12-15H0Zm0 10h66v2H0Z"/>
      <path d="M350 158h132l-28-3-22-11-18 2-12 7zm55 6h123v2H405zm63-52h172V79l-27 6-20 10-43 2-14 9zm-13 7h99v2h-99Z"/>
      <path d="M637 179h-90l21-4h19l18-7h35v11zM15 213h121l-20-5-15-9-35 8z"/>
    </g>
    ${desert}
    ${tower}
    <path fill="currentColor" d="M228 305h111v20H216zm-119 16v-24h30l12 24H93v-16h16"/>
    <path fill="var(--orange)" d="M238 310h91v4h-91z"/>
    ${rocket}
    <g class="smoke" fill="#fff8e6">
      <path d="M46 342q31-22 67-19 4-22 48-19 10-22 54-3 17-21 52-8l24 15 25-11q17-16 62-10 30-9 45 18 49-18 60 15l104 17Z"/>
      <path fill="url(#shade)" d="M64 343q68-23 92-20 29-26 68-7 21-10 51 4l50-2q47-25 63-4 66-10 85 12l117 15Z"/>
    </g>
  `
}
