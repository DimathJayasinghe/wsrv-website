// The roadmap is only what the wsrv repo's own documents say (ADR 0005). Each entry carries the repo's words
// and the file they come from. No dates unless a document gives one; none of these do.

export type RoadmapStatus = 'planned' | 'later' | 'not-planned' | 'help-wanted';

export interface RoadmapItem {
  status: RoadmapStatus;
  title: string;
  /** The repo's own words. */
  quote: string;
  /** File in the wsrv repo the quote comes from. */
  source: string;
}

export const statusLabel: Record<RoadmapStatus, string> = {
  planned: 'Planned',
  later: 'Not built yet',
  'not-planned': 'Out of scope for v1',
  'help-wanted': 'Help wanted',
};

export const roadmap: RoadmapItem[] = [
  {
    status: 'planned',
    title: 'A native macOS server, then Windows',
    quote: 'a native macOS server (kqueue), then Windows (M13), planned for a later 1.x.',
    source: 'docs/RELEASE.md',
  },
  {
    status: 'planned',
    title: 'Rooms in the C ABI and the embedded PHP server',
    quote: 'The C ABI (`wsrv_publish` / `wsrv_subscribe`) and so the PHP-FFI embedded mode do not have rooms yet (ADR-0027 slice 2, planned as a later 1.x minor of the ABI).',
    source: 'docs/RELEASE.md',
  },
  {
    status: 'later',
    title: 'A loop-lag watchdog',
    quote: 'there is no loop-lag watchdog yet',
    source: 'docs/RELEASE.md',
  },
  {
    status: 'later',
    title: 'Room history, and rooms shared between daemons',
    quote: 'Optional per-room history with a sequence number and a resume point, and a way for several daemons to share rooms',
    source: 'docs/DELIVERY.md',
  },
  {
    status: 'later',
    title: 'Loop adapters for ReactPHP and Revolt',
    quote: 'Not done: loop adapters (ReactPHP, Revolt).',
    source: 'docs/RELEASE.md',
  },
  {
    status: 'later',
    title: 'The JavaScript client on npm',
    quote: 'the JavaScript client in `clients/js` (you copy its one file into your project; it is not on npm)',
    source: 'README.md',
  },
  {
    status: 'not-planned',
    title: 'Clustering and cross-node pub-sub',
    quote: 'Clustering / cross-node pub-sub (hooks provided; no implementation).',
    source: 'docs/PROJECT_PLAN.md',
  },
  {
    status: 'not-planned',
    title: 'WebSockets over HTTP/2 and HTTP/3',
    quote: 'HTTP/2 (RFC 8441) and HTTP/3 (RFC 9220) WebSockets.',
    source: 'docs/PROJECT_PLAN.md',
  },
  {
    status: 'help-wanted',
    title: 'A second language binding over the C ABI',
    quote: 'a second language over the C ABI (`include/wsrv/wsrv.h`, `examples/echo_c` is the reference consumer).',
    source: 'CONTRIBUTING.md',
  },
  {
    status: 'help-wanted',
    title: 'A worker client in another language',
    quote: 'a worker client for `wsrvd` in another language: `tests/conformance` checks one against a fake daemon and the real one.',
    source: 'CONTRIBUTING.md',
  },
  {
    status: 'help-wanted',
    title: 'A musl (Alpine) build in CI, or a macOS poller design note',
    quote: 'musl (Alpine) build in CI, or a macOS `IPoller` design note (ADR first).',
    source: 'CONTRIBUTING.md',
  },
  {
    status: 'help-wanted',
    title: 'PHP tests and a TLS example',
    quote: 'tests for `Wsrv\\Install\\LibraryInstaller` over a real local HTTPS server, a `Wsrv\\Embedded\\Server` example with TLS (`bindings/php`).',
    source: 'CONTRIBUTING.md',
  },
  {
    status: 'help-wanted',
    title: 'Edge-case rows marked "later"',
    quote: 'pick a row of `docs/PROTOCOL_EDGE_CASES.md` marked "later" and write its failing test first.',
    source: 'CONTRIBUTING.md',
  },
];
