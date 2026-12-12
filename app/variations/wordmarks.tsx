// The lower-case mark has a 78-unit x-height and stepped cuts at the terminals.
const voxel = {
  b: "M0 0H28V31Q35 27 46 27H52C77 27 92 43 92 66S76 105 52 105H26V97H17V89H8V80H0Z M28 66Q28 54 41 54H52Q64 54 64 66T52 78H41Q28 78 28 66Z",
  r: "M0 105V64Q0 27 38 27H59V54H39Q28 54 28 65V105Z",
  a: "M89 105H62V99Q55 105 42 105H38C16 105 0 89 0 66S16 27 39 27H50C74 27 89 43 89 66Z M28 66Q28 54 40 54H49Q61 54 61 66T49 78H40Q28 78 28 66Z",
  n: "M0 105V65C0 40 16 27 40 27H44C68 27 84 40 84 65V105H56V66Q56 54 44 54H40Q28 54 28 66V105Z",
  d: "M91 0V66C91 90 75 105 51 105H40C16 105 0 89 0 66S16 27 40 27H46Q56 27 63 31V0Z M28 66Q28 54 40 54H51Q63 54 63 66T51 78H40Q28 78 28 66Z",
  o: "M40 27H50C74 27 90 43 90 66S74 105 50 105H40C16 105 0 89 0 66S16 27 40 27Z M28 66Q28 54 40 54H50Q62 54 62 66T50 78H40Q28 78 28 66Z",
  t: "M8 12H16V2H36V27H49V54H36V68Q36 78 46 78H49V105H43Q8 105 8 70V54H0V27H8Z",
  e: "M88 73H28Q31 80 42 80H66V87H60V93H54V99H48V105H40C16 105 0 89 0 66S16 27 40 27H48C72 27 88 43 88 66Z M28 59H60Q58 49 48 49H40Q30 49 28 59Z",
}

export function VoxelName() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1160 105" fill="currentColor" fillRule="evenodd">
      <path d={voxel.b} />
      <path d={voxel.r} transform="translate(100)" />
      <path d={voxel.a} transform="translate(161)" />
      <path d={voxel.n} transform="translate(256)" />
      <path d={voxel.d} transform="translate(343)" />
      <path d={voxel.o} transform="translate(437)" />
      <path d={voxel.n} transform="translate(530)" />

      <path d={voxel.d} transform="translate(724) scale(-1 1)" />
      <path d={voxel.a} transform="translate(727)" />
      <path d={voxel.r} transform="translate(822)" />
      <path d={voxel.t} transform="translate(884)" />
      <path d="M937 0H965V105H937Z" />
      <path d={voxel.e} transform="translate(969)" />
      <path d={voxel.t} transform="translate(1059)" />
      <path d={voxel.t} transform="translate(1111)" />
    </svg>
  )
}

// The instrument face uses square counters and chamfered outside corners.
const instrument = {
  B: "M0 0H28L35 7V22L30 27L35 32V48L28 55H0Z M10 9V23H23L25 21V11L23 9Z M10 32V46H23L25 44V34L23 32Z",
  R: "M0 0H29L36 7V27L29 34H27L38 55H26L16 34H10V55H0Z M10 9V25H24L26 23V11L24 9Z",
  A: "M0 55L16 0H28L44 55H33L30 44H14L11 55Z M16 35H28L22 12Z",
  N: "M0 55V0H10L28 34V0H38V55H28L10 21V55Z",
  D: "M0 0H28L36 8V47L28 55H0Z M10 9V46H23L26 43V12L23 9Z",
  O: "M0 7L7 0H30L37 7V48L30 55H7L0 48Z M10 11V44L12 46H25L27 44V11L25 9H12Z",
  T: "M0 0H36V9H23V55H13V9H0Z",
  L: "M0 0H10V46H33V55H0Z",
  E: "M0 0H33V9H10V23H30V32H10V46H33V55H0Z",
}

export function InstrumentName() {
  return (
    <svg aria-hidden="true" viewBox="0 0 315 121" fill="currentColor" fillRule="evenodd">
      <path d={instrument.B} />
      <path d={instrument.R} transform="translate(40)" />
      <path d={instrument.A} transform="translate(80)" />
      <path d={instrument.N} transform="translate(126)" />
      <path d={instrument.D} transform="translate(170)" />
      <path d={instrument.O} transform="translate(211)" />
      <path d={instrument.N} transform="translate(253)" />

      <g transform="translate(0 66)">
        <path d={instrument.B} />
        <path d={instrument.A} transform="translate(37)" />
        <path d={instrument.R} transform="translate(84)" />
        <path d={instrument.T} transform="translate(124)" />
        <path d={instrument.L} transform="translate(164)" />
        <path d={instrument.E} transform="translate(201)" />
        <path d={instrument.T} transform="translate(240)" />
        <path d={instrument.T} transform="translate(279)" />
      </g>
    </svg>
  )
}
