// Every figure on the site comes from this file (ADR 0003). Transcribed from the wsrv repo:
//   docs/BENCHMARKS.md  (run 2026-11-24, one laptop, Docker Desktop, median of 3 runs)
//   docs/EVIDENCE.md    (claims and last results)
//   docs/RELEASE.md and CHANGELOG.md (release)
// Pages compute ratios from the raw numbers with ratio() and pctFewer(); they never retype a figure.
// If a source disagrees with another in prose, BENCHMARKS.md wins and the displayed figure is computed here.

export type Contender = 'wsrv' | 'workerman' | 'swoole' | 'reverb';

export const contenders: Record<Contender, { label: string; detail: string }> = {
  wsrv: { label: 'wsrv', detail: 'wsrvd (C++ I/O, two loop threads) plus one PHP 8.3 worker over a Unix socket' },
  workerman: { label: 'Workerman 5', detail: 'one process on the event extension' },
  swoole: { label: 'Swoole', detail: 'one worker, the official phpswoole/swoole image (6.3.0RC2, a release candidate)' },
  reverb: { label: 'Laravel Reverb', detail: 'a fresh Laravel app with reverb:start (Pusher protocol)' },
};

export const release = {
  version: '1.3.0',
  date: '2026-12-25',
  image: 'ghcr.io/dimathjayasinghe/wsrvd:1.3.0',
  dockerHubImage: 'dimathjayasinghe/wsrvd',
  composer: 'wsrv/client',
  source: 'CHANGELOG.md [1.3.0]',
} as const;

export const benchRun = {
  id4: '2026-11-24-4cpu',
  id1: '2026-11-24-1cpu',
  env: 'one laptop (20 CPUs, 3.9 GB of memory), Docker Desktop, kernel 6.12.76-linuxkit, median of 3 runs, a load generator written by this project, small messages, no TLS',
  source: 'docs/BENCHMARKS.md',
  asOf: '2026-11-24',
  /** The wsrv that was measured (BENCHMARKS.md, versions). The comparison was not repeated on a later release. */
  wsrvBuild: 'commit c460f79, shortly before 1.0.0',
} as const;

/** A connection number for illustrations: since 1.2.0 numbering starts at a random point up to 2^40 (OPERATIONS.md 2.1). */
export const sampleConn = 604119873231;

interface EchoPoint {
  mps: number;
  min: number;
  max: number;
  p50: number;
  p99: number;
}
type EchoSet = Partial<Record<Contender, EchoPoint>>;

/** Echo, closed loop, 64-byte messages. messages per second; latencies in ms. */
export const echo: Record<'cpu4' | 'cpu1', Record<64 | 512, EchoSet>> = {
  cpu4: {
    64: {
      wsrv: { mps: 181952, min: 178844, max: 188565, p50: 0.33, p99: 0.65 },
      workerman: { mps: 101426, min: 99922, max: 106706, p50: 0.62, p99: 1.22 },
      swoole: { mps: 124595, min: 116502, max: 126108, p50: 0.49, p99: 1.08 },
    },
    512: {
      wsrv: { mps: 192036, min: 190747, max: 202415, p50: 2.61, p99: 5.02 },
      workerman: { mps: 100582, min: 91238, max: 107505, p50: 4.84, p99: 7.92 },
      swoole: { mps: 112610, min: 111571, max: 118367, p50: 4.46, p99: 6.79 },
    },
  },
  cpu1: {
    64: {
      wsrv: { mps: 100428, min: 95973, max: 101696, p50: 0.63, p99: 0.9 },
      workerman: { mps: 120234, min: 118859, max: 124326, p50: 0.52, p99: 1.01 },
      swoole: { mps: 134664, min: 131453, max: 139158, p50: 0.46, p99: 0.92 },
    },
    512: {
      wsrv: { mps: 99287, min: 97096, max: 99953, p50: 5.08, p99: 7.04 },
      workerman: { mps: 112135, min: 109946, max: 114581, p50: 4.5, p99: 6.49 },
      swoole: { mps: 126032, min: 124971, max: 135031, p50: 3.99, p99: 5.67 },
    },
  },
};

interface FanoutPoint {
  /** milliseconds to the last subscriber, median */
  p50: number;
  p99: number;
}

/** Fan-out: one 128-byte broadcast to every subscriber. Every row delivered 100 percent. */
export const fanout: Record<'cpu4' | 'cpu1', Record<1000 | 5000, Record<Contender, FanoutPoint>>> = {
  cpu4: {
    1000: {
      wsrv: { p50: 7.0, p99: 13.0 },
      workerman: { p50: 12.3, p99: 22.7 },
      swoole: { p50: 11.1, p99: 20.2 },
      reverb: { p50: 21.2, p99: 40.6 },
    },
    5000: {
      wsrv: { p50: 31.1, p99: 39.5 },
      workerman: { p50: 58.6, p99: 74.5 },
      swoole: { p50: 52.2, p99: 68.5 },
      reverb: { p50: 89.5, p99: 116.0 },
    },
  },
  cpu1: {
    1000: {
      wsrv: { p50: 8.6, p99: 14.9 },
      workerman: { p50: 9.7, p99: 19.6 },
      swoole: { p50: 8.4, p99: 12.3 },
      reverb: { p50: 16.3, p99: 41.0 },
    },
    5000: {
      wsrv: { p50: 40.9, p99: 52.5 },
      workerman: { p50: 44.4, p99: 64.3 },
      swoole: { p50: 40.7, p99: 51.7 },
      reverb: { p50: 92.1, p99: 109.7 },
    },
  },
};

/** Memory of idle connections (all of the server's containers), four-CPU run. */
export const memory: Record<1000 | 10000, Record<Contender, { perConnKiB: number; peakMB: number }>> = {
  1000: {
    wsrv: { perConnKiB: 6.0, peakMB: 18 },
    workerman: { perConnKiB: 6.1, peakMB: 18 },
    swoole: { perConnKiB: 10.4, peakMB: 21 },
    reverb: { perConnKiB: 21.8, peakMB: 59 },
  },
  10000: {
    wsrv: { perConnKiB: 8.3, peakMB: 99 },
    workerman: { perConnKiB: 8.8, peakMB: 104 },
    swoole: { perConnKiB: 8.9, peakMB: 102 },
    reverb: { perConnKiB: 20.5, peakMB: 266 },
  },
};

interface Sourced<T> {
  value: T;
  source: string;
  asOf: string;
  /** What this figure does not show (EVIDENCE.md "Not shown"). */
  caveat?: string;
}

const ev = <T>(value: T, source: string, asOf: string, caveat?: string): Sourced<T> => ({ value, source, asOf, caveat });

export const evidence = {
  autobahnCases: ev(517, 'docs/EVIDENCE.md, Correctness (Autobahn|Testsuite sections 1-7, 9, 10, 12, 13; re-run on the 1.3.0 sources)', '2026-12-24', 'Autobahn tests the protocol, not your handler.'),
  autobahnFailed: ev(0, 'docs/EVIDENCE.md, Correctness', '2026-12-24', 'Plain and over wss://; run by hand before a release, not in CI.'),
  fuzzTargets: ev(19, 'docs/EVIDENCE.md, Safety (libFuzzer targets)', '2026-12-24', 'Five seconds per target per change is a smoke test; longer runs are weekly and by hand.'),
  limitsEnforced: ev(20, 'docs/EVIDENCE.md and docs/LIMITS_AUDIT.md', '2026-11-30', 'Limits are per process and per address.'),
  lineCoveragePct: ev(92.9, 'docs/EVIDENCE.md, Correctness (tools/coverage.sh, the 1.3.0 sources)', '2026-12-25', 'Coverage says lines ran, not that they were checked well.'),
  threatModelRows: ev(28, 'docs/EVIDENCE.md, Safety (SECURITY_DESIGN.md)', '2026-12-24', 'There has been no external security audit.'),
  tlsGrade: ev('A+', 'docs/EVIDENCE.md, Safety (testssl.sh, score 96, repeated on this date)', '2026-12-15', 'The grade is for the configuration wsrv sets, on one date and one testssl.sh version.'),
  soakHours: ev(2, 'docs/EVIDENCE.md, Staying up (200 clients, 162 faults, 26,400 reconnects)', '2026-11-25', 'By hand, not in CI; clients were this project\'s JavaScript client.'),
} as const;

/** a divided by b, rounded to two decimals. */
export function ratio(a: number, b: number): number {
  return Math.round((a / b) * 100) / 100;
}

/** How many percent `self` is below `other`, rounded to a whole number. */
export function pctFewer(self: number, other: number): number {
  return Math.round((1 - self / other) * 100);
}

export interface CompareRow {
  id: string;
  label: string;
  unit: string;
  higherIsBetter: boolean;
  values: Partial<Record<Contender, number>>;
  /** The best of the other contenders in this row. */
  bestOther: Exclude<Contender, 'wsrv'>;
  /** How many times better wsrv is than bestOther (above 1 is ahead), two decimals. */
  vsBest: number;
  verdict: 'ahead' | 'level' | 'behind';
}

function row(
  id: string,
  label: string,
  unit: string,
  higherIsBetter: boolean,
  values: Partial<Record<Contender, number>>,
): CompareRow {
  const others = (Object.keys(values) as Contender[]).filter((c): c is Exclude<Contender, 'wsrv'> => c !== 'wsrv');
  const pick = (a: Exclude<Contender, 'wsrv'>, b: Exclude<Contender, 'wsrv'>) => {
    const [x, y] = [values[a] as number, values[b] as number];
    return (higherIsBetter ? x >= y : x <= y) ? a : b;
  };
  const bestOther = others.reduce(pick);
  const mine = values.wsrv as number;
  const theirs = values[bestOther] as number;
  const vsBest = higherIsBetter ? ratio(mine, theirs) : ratio(theirs, mine);
  const verdict = vsBest > 1.02 ? 'ahead' : vsBest < 0.98 ? 'behind' : 'level';
  return { id, label, unit, higherIsBetter, values, bestOther, vsBest, verdict };
}

/** Rows of the landing comparison, computed from the records above. Losing rows stay in. */
export function compareRows(): CompareRow[] {
  const pickMps = (set: EchoSet) => Object.fromEntries(Object.entries(set).map(([k, v]) => [k, v.mps]));
  const pickMs = (set: Record<Contender, FanoutPoint>) => Object.fromEntries(Object.entries(set).map(([k, v]) => [k, v.p50]));
  const pickMem = (set: Record<Contender, { perConnKiB: number }>) =>
    Object.fromEntries(Object.entries(set).map(([k, v]) => [k, v.perConnKiB]));
  return [
    row('echo-4cpu-512', 'Echo, 512 connections, 4 CPUs', 'messages/s', true, pickMps(echo.cpu4[512])),
    row('echo-1cpu-512', 'Echo, 512 connections, 1 CPU', 'messages/s', true, pickMps(echo.cpu1[512])),
    row('fanout-4cpu-5000', 'Broadcast to 5,000 subscribers, 4 CPUs', 'ms to the last (median)', false, pickMs(fanout.cpu4[5000])),
    row('fanout-1cpu-5000', 'Broadcast to 5,000 subscribers, 1 CPU', 'ms to the last (median)', false, pickMs(fanout.cpu1[5000])),
    row('memory-10000', 'Memory per idle connection, 10,000 connections', 'KiB', false, pickMem(memory[10000])),
  ];
}
