// One light, scalable outline per topic, drawn on the same 24-unit grid.
const paths = {
  Engine: 'M5 7h3l2-2h6l2 3h2v2h2v7h-2l-2 2H9l-3-3H4V7ZM1.5 9v6M2 12h2m8-7V2m-3 0h6',
  Gear: 'M10 2h4l.6 2.6 2.1 1.2 2.6-.8 2 3.5-2 2V13l2 2.2-2 3.5-2.7-.8-2.1 1.2L14 22h-4l-.6-2.9-2.1-1.2-2.6.8-2-3.5 2-2.2v-2.5l-2-2 2-3.5 2.6.8 2.1-1.2ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  Gauge: 'M20 17a9 9 0 1 0-16 0ZM12 13l4-5M12 4v2m-6 4 1 1m10 0 1-1M9 21h6',
  Drop: 'M12 2C9 6 5 10 5 15a7 7 0 1 0 14 0c0-5-4-9-7-13ZM8 15q0 3 3 4',
  Fan: 'M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M10 11C3 3 15 0 16 4c1 3-4 3-3 6m1 1c10-4 9 10 4 9-3-1-1-5-5-6m-2 0c-2 11-13 1-7-2 2-1 3 2 6 0',
  Thermometer: 'M9 13V5a3 3 0 0 1 6 0v8a5 5 0 1 1-6 0ZM12 8v10m6-12h3m-3 4h2',
  SteeringWheel: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 11Q12 7 22 11M2 13q8 0 8 9m4 0q0-9 8-9M13 13a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  Wrench: 'M14 11a6 6 0 0 1 7-8l-4 4 1 3 3 1 1-1a6 6 0 0 1-8 5l-7 7a3 3 0 0 1-4-4Z',
  WaveSine: 'M2 12c2 0 2-7 5-7s3 14 6 14 3-14 6-14c2 0 2 7 3 7',
  Disc: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M5 12a7 7 0 0 1 7-7m0 14a7 7 0 0 0 7-7',
  Key: 'M10 10a6 6 0 1 1 4 4l-3 3H8v3H5v2H2v-4ZM17 7l.4-.4',
  GasPump: 'M3 21h13M5 21V4q0-1 1-1h7q1 0 1 1v17M5 10h9m0 3h2q1 0 1 1v3a2 2 0 0 0 4 0V8l-4-4m2 2v3h2',
  GasCan: 'M4 8l8-5h8v18H4ZM4 8l-2-3 5-3 1.5 3M13 7h4m-9 4 8 7m0-7-8 7',
  CarBattery: 'M2 7h20v13H2ZM5 7V4h4v3m6 0V4h4v3M5 13h4m6 0h4m-2-2v4',
  Headlights: 'M10 5Q22 5 22 12T10 19Q7 12 10 5ZM2 9l4-2m-4 6 4-2m-4 6 4-2',
  Lightning: 'M14 2 4 14h7l-1 8 10-12h-7Z',
  RoadHorizon: 'M2 6h20M9 6 3 21M15 6l6 15M12 9v2m0 4v4',
  Waveform: 'M2 10v4m4-9v14m4-17v20m4-15v10m4-12v14m4-10v6',
  Speedometer: 'M3 18a10 10 0 1 1 18 0M12 4v2m-7 1 2 2m-5 5h2m16 0h2M13 13l5-5M14 15a2 2 0 1 1-4 0 2 2 0 1 1 4 0M8 21h8',
  SpeakerHigh: 'M2 9h4l6-5v16l-6-5H2ZM16 8q4 4 0 8m3-11q6 7 0 14',
  ShieldCheck: 'M12 2l9 3v6q0 6-9 11-9-5-9-11V5ZM8 12l3 3 5-6',
  ClockClockwise: 'M21 9a9 9 0 1 0 0 6m0-11v5h-5m-4-2v6l3 2',
  Radio: 'M2 8h20v13H2Zm0 0 16-6M12 14.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 12h3m-3 4h3',
  SpeakerHifi: 'M5 2h14v20H5ZM16 15a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM14 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  Equalizer: 'M5 3v9m0 4v5m7-18v4m0 4v10m7-18v9m0 4v5M3 12h4v4H3Zm7-5h4v4h-4Zm7 5h4v4h-4Z',
  Coffee: 'M3 8h14v6a7 6 0 0 1-14 0ZM17 9h2a3 3 0 0 1 0 6h-2M2 22h17M6 3v2m4-3v3m4-2v2',
  Dog: 'M6 6q6-4 12 0m-12 0-2-1-3 8 4 2 2-7m11-2 2-1 3 8-4 2-2-7M5 15q0 6 7 6t7-6m-10-3v1m6-1v1m-4 3h2l-1 1Z',
  SprayBottle: 'M10 3h8v3h-2l-2 4h-4l2-4h-2ZM10 10l-4 6v6h10v-7l-2-5M6 16h10m4-12 2-1m-2 4 2 1',
};

export function TopicIcon({ name }) {
  return <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>;
}
