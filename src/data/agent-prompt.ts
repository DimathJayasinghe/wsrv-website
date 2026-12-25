// The one-shot brief a user hands to an AI coding agent so it can add wsrv to a project.
// One source, rendered in three places: the landing section, /docs/ai-agents and /agent-prompt.txt.
// Every literal in AGENT_PROMPT_FACTS must appear verbatim in the synced docs (agent-prompt.test.ts), so the brief
// cannot drift from the documentation or invent a flag. URLs are built from the site origin at build time.

/** Commands, names and settings the brief quotes. The test checks each one against the synced docs. */
export const agentPromptFacts: string[] = [
  'composer require wsrv/client',
  'ghcr.io/dimathjayasinghe/wsrvd',
  'dimathjayasinghe/wsrvd',
  'wsrvd --generate-token=/run/wsrv/publish.token',
  '--ipc-socket=/tmp/wsrv/ipc.sock',
  '--allow-origin=http://localhost:8000',
  '--broker=true',
  '--publish-port=9200',
  '--publish-token-file=/run/wsrv/publish.token',
  '--handshake-hook=true',
  '--handshake-forward-header=Cookie',
  '--allow-missing-origin=true',
  'Supervisor::forSocket(\'/tmp/wsrv/ipc.sock\')',
  'use Wsrv\\{Connection, Supervisor, Worker};',
  '$c->subscribe($data)',
  'new Wsrv\\Publisher(\'http://127.0.0.1:9200\'',
  'isRetryable()',
  'PublishFailed',
  'php artisan wsrv:echo',
  'BROADCAST_CONNECTION=wsrv',
  'wsrv:work',
  'ClusterPublisher',
  'trusted_proxy',
  'client_ip_header = Forwarded',
  'proxy_protocol_from',
  'wsrvd --check-config',
  'ready_requires_application',
  'log_format = json',
  'allow_origin',
  'max_buffered_bytes',
  'tls_cert',
  'tls_key',
  'admin_port',
  '/metrics',
  '/healthz',
  '/readyz',
  'admin_token_file',
  'clients/js/src/client.js',
  'examples/docker',
  'uid 10001',
  'websocat',
  '$worker->on(\'authenticate\'',
];

const TEMPLATE = `# Task: add wsrv, a WebSocket server for PHP, to this project

You are an autonomous coding agent working inside the user's project. Read this whole brief before you change anything. Do the work yourself, and stop to ask your user only at the points marked CHECKPOINT. Everything below comes from wsrv's own documentation at {{origin}}. Where this brief and a docs page disagree, the docs page wins, and you tell your user about the difference.

## 1. What wsrv is

wsrv is a WebSocket server for PHP with a C++ core, licensed Apache-2.0. One small daemon, \`wsrvd\`, holds every browser connection. Your PHP code is a normal worker process: it reacts to events (a browser connected, a message arrived, a connection closed) and sends replies. PHP never holds a socket open, so a slow handler cannot block the others.

\`\`\`
browser <--WebSocket--> wsrvd <--Unix socket (TCP since 1.1)--> your PHP worker
controller / queue job / cron --HTTP POST /publish (token)--> wsrvd
\`\`\`

- Daemon: the image \`ghcr.io/dimathjayasinghe/wsrvd\` (also \`dimathjayasinghe/wsrvd\` on Docker Hub; amd64 and arm64), or the checksummed Linux binary from the GitHub releases.
- PHP package: \`composer require wsrv/client\` (PHP 8.2 or newer; the sidecar needs no extension).
- Browser side: a plain \`WebSocket\`, or the reconnecting client in \`clients/js\` (one file you copy; not on npm).

## 2. What it can do (documented, safe to build on)

- A full server side of the WebSocket protocol (RFC 6455); browsers connect to \`wsrvd\` directly, not through PHP.
- Rooms: with \`--broker=true\` the daemon keeps the rooms. The worker decides who joins which room (\`$c->subscribe(...)\`), and anything can publish to a room.
- Publishing from anywhere: a controller, queued job or cron script makes one short HTTP call with \`Wsrv\\Publisher\`; \`ClusterPublisher\` sends to several daemons.
- Authenticating the upgrade: an \`authenticate\` handler plus \`--handshake-hook=true\`. It fails closed. An origin allow-list (\`allow_origin\`) is on by default.
- A production worker loop: \`Supervisor::forSocket(...)\` reconnects with backoff and reports a throwing handler instead of dying.
- Laravel, two ways: your own rooms with a one-time ticket and \`wsrv:work\`; or Laravel Echo with \`broadcast(new Event)\`, \`Broadcast::channel()\`, the \`wsrv\` broadcasting driver and \`php artisan wsrv:echo\`.
- Operations: \`admin_port\` serves \`/metrics\`, \`/healthz\` and \`/readyz\`; one structured log line per event on stderr (JSON with \`log_format = json\`, since 1.2); \`wsrvd --check-config\` checks a configuration without opening a socket (since 1.2); TLS with \`tls_cert\` and \`tls_key\`, or terminate it at a proxy.

## 3. Limits: read these before you commit to it

- The daemon is Linux only (it is built on epoll). On macOS or Windows it runs in Docker Desktop or WSL2; the worker may run on the host over TCP, for development only (that link is not encrypted).
- Delivery is at most once. There is no message replay after a reconnect. What is and is not promised: {{origin}}/docs/delivery. Read it before you design anything where a lost message matters.
- There is no built-in message backplane between nodes: several daemons need \`ClusterPublisher\`, and rooms are per daemon.
- Workers are PHP only. No Node or Python worker client exists (the protocol is documented for someone who wants to write one), and the JavaScript client is for the browser side and is not on npm.
- With Laravel, one daemon serves one of the two ways (own rooms or Echo) at a time.
- Speed: the project's benchmarks come from one laptop, and with one CPU wsrv trailed Workerman and Swoole on echo throughput. Never promise your user a speedup. Point them at {{origin}}/benchmarks.

## 4. Step 0: inspect the project, then choose a path

Look before you write. Find out, and write down:

- the PHP version (\`php -v\`, and \`require\` in \`composer.json\`); wsrv/client needs 8.2 or newer;
- the framework: Laravel (the Echo path needs Laravel 11 or newer), another framework, or plain PHP;
- any existing real-time stack: Reverb, Pusher, Soketi, Ratchet, Workerman, Swoole, socket.io, Laravel Echo in the front end;
- how it runs (Docker or Compose, PHP-FPM, systemd) and on which OS: the daemon needs Linux;
- which browser origins will connect, with scheme, host and port (\`allow_origin\` needs the exact origin);
- what the user wants: events pushed to users, chat or rooms, a live dashboard, notifications, presence.

Choose exactly one path:

- A. Laravel, and the user uses or wants \`broadcast()\`, \`Broadcast::channel()\` and Echo: {{origin}}/docs/laravel-echo
- B. Laravel with its own rooms and login: {{origin}}/docs/laravel
- C. Plain PHP: {{origin}}/docs/getting-started (section 2) and {{origin}}/docs/php
- D. A controller, job or cron script only needs to push to browsers: {{origin}}/docs/getting-started (section 4)
- E. The production host is not Linux, the worker would have to be Node or Python, or the user needs cross-node delivery with replay: wsrv is not the right tool today. Say which limit applies, and stop.

CHECKPOINT 1. If the project already has a WebSocket stack, ask your user before replacing it, and do not remove it by default. The stock \`pusher\` and \`reverb\` Laravel drivers do not work against wsrv: it needs its own \`wsrv\` driver.

Report the path and your reasons in three lines, then continue.

## 5. Step 1: read the docs for your path (do not work from memory)

Fetch {{origin}}/llms-full.txt (every docs page in one file) or the pages for your path, plus {{origin}}/docs/operations (every daemon setting) and {{origin}}/docs/deployment (the production checklist). The index is {{origin}}/llms.txt.

Do not invent a flag, config key or method. If a name is not in the docs, it does not exist: search the docs again, then ask your user.

## 6. Step 2: run the daemon (development)

Docker is the least work. Copy the wiring from \`examples/docker\` in https://github.com/DimathJayasinghe/wsrv: the daemon and the worker share the socket directory, and both containers run as uid 10001, because the daemon refuses a peer with another uid.

Or with the binary, on Linux:

\`\`\`sh
mkdir -m 700 /tmp/wsrv                       # the socket directory is private and yours
wsrvd --ipc-socket=/tmp/wsrv/ipc.sock --listen-port=8080 --allow-origin=http://localhost:8000
\`\`\`

Put the dev origin of the user's page where \`http://localhost:8000\` is. For rooms and publishing, add the broker and the publish endpoint. The publish token is a file the daemon makes itself (since 1.1 it accepts no other):

\`\`\`sh
wsrvd --generate-token=/run/wsrv/publish.token
wsrvd --ipc-socket=/run/wsrv/ipc.sock --broker=true --publish-port=9200 --publish-token-file=/run/wsrv/publish.token
\`\`\`

Once the token file exists and before you start the daemon, run the start command with \`--check-config\` added: it opens nothing and prints the settings in effect, with secrets hidden, and what a start would warn about.

On the Echo path, use the daemon settings and the sizing table in the Echo guide instead of these.

## 7. Step 3: the worker, the publisher, the browser

Plain PHP: run \`composer require wsrv/client\`, then write \`worker.php\`. This is an echo worker; replace its body with the user's real logic.

\`\`\`php
<?php
require __DIR__ . '/vendor/autoload.php';

use Wsrv\\{Connection, Supervisor, Worker};

Supervisor::forSocket('/tmp/wsrv/ipc.sock')->run(function (Worker $worker): void {
    $worker->on('message', fn (Connection $c, string $data, bool $binary) =>
        $binary ? $c->sendBinary($data) : $c->send($data));
});
\`\`\`

Rooms: the worker decides who joins, anything else publishes.

\`\`\`php
// in the worker
$worker->on('message', function (Connection $c, string $data) {
    if (userMayJoin($c, $data)) { $c->subscribe($data); }      // e.g. "room.7"
});

// anywhere else: a controller, a queued job, cron
$publisher = new Wsrv\\Publisher('http://127.0.0.1:9200', trim(file_get_contents('/run/wsrv/publish.token')));
$result = $publisher->publish('room.7', json_encode(['text' => 'hello']));
// $result->subscribers, ->accepted, ->refused
\`\`\`

\`publish()\` throws \`PublishFailed\`; \`$e->isRetryable()\` is true for 429, 503 and an unreachable daemon.

Authenticating connections: start the daemon with \`--handshake-hook=true --handshake-forward-header=Cookie\` and register \`$worker->on('authenticate', ...)\`. It fails closed. In Laravel use the one-time ticket from {{origin}}/docs/laravel, not the session cookie (Laravel encrypts it). On the Echo path: \`composer require wsrv/client\`, set \`BROADCAST_CONNECTION=wsrv\`, run \`php artisan wsrv:echo\` next to the daemon, and follow the guide for channels.

Browser: \`new WebSocket('ws://localhost:8080/')\` works for a first test, but a bare WebSocket does not reconnect after a deploy or a daemon restart. For anything real, copy \`clients/js/src/client.js\` from the wsrv repository ({{origin}}/docs/browser-client).

Run the worker and the daemon under the project's own process management (the Compose file, systemd or Supervisor). A worker started by hand dies with your shell.

## 8. Step 4: prove it works (evidence, not assumption)

Do each of these and keep the real output:

1. The daemon is up and logs one structured line per event on stderr.
2. A browser page or a terminal client connects. A client such as \`websocat\` sends no \`Origin\` header and is refused with \`403\` unless the daemon runs with \`--allow-missing-origin=true\`: use that for a local test only.
3. You send \`hello\` and the worker's reply comes back.
4. Rooms: you publish, and the result shows \`subscribers\`, \`accepted\` and \`refused\`.
5. You restart the daemon. With the reconnecting client the page recovers and rejoins its rooms; with a bare WebSocket it does not, and you tell your user.
6. The project's existing tests still pass, and you added a test for what you added if the project has a suite.

If a step fails, read the "If it does not work" table in {{origin}}/docs/getting-started before you change anything.

## 9. Before this goes to production (tell your user; do not configure it silently)

- Origins: set \`allow_origin\` to the exact sites, and drop \`allow_missing_origin\` unless only non-browser clients connect.
- Behind a reverse proxy, set \`trusted_proxy\` to the proxy; otherwise every user looks like one address. If the proxy writes the standard \`Forwarded\` header instead of \`X-Forwarded-For\`, also set \`client_ip_header = Forwarded\` (since 1.3). Behind a TCP load balancer, use \`proxy_protocol\` with \`proxy_protocol_from\` (since 1.2).
- If the instance should leave the balancer while no worker is connected, set \`ready_requires_application\` (since 1.2).
- TLS: terminate it at the proxy, or give the daemon \`tls_cert\` and \`tls_key\`.
- Set \`max_buffered_bytes\` to about half of the memory you give the process.
- Keep \`admin_port\` on loopback or behind a network policy, and set \`admin_token_file\` if a scraper reaches it over a network.
- The publish port is plain HTTP: loopback or a private network only.

The full checklist is {{origin}}/docs/deployment.

## 10. Rules

- Make the smallest change that works. Do not refactor or reformat code you were not asked about.
- Never commit, print or log the publish token or any token file, and never put one in a world-readable \`.env\`.
- Never expose the publish port or the admin port to the internet.
- Never use \`--allow-missing-origin=true\` outside a local test.
- CHECKPOINT 2. Ask your user before you change production or deployment configuration, CI, or anything outside this project, and before you add a Composer dependency other than \`wsrv/client\`.
- If \`composer require wsrv/client\` cannot find the package, stop and report it. Do not substitute another package.
- If the docs and what you observe disagree, say so. Do not paper over it.

## 11. Final report (to your user)

1. The path you chose and why, and what you ruled out.
2. The files you created or changed, and the commands you ran.
3. The evidence from step 4, as real output.
4. What you did not verify, and which items in section 9 are still open.
5. Where the limits in section 3 matter for this project.

Follow-up reading: {{origin}}/llms.txt
`;

/** The full brief, with every {origin} replaced. `origin` has no trailing slash needed. */
export function agentPrompt(origin: string): string {
  return TEMPLATE.replaceAll('{{origin}}', origin.replace(/\/+$/, ''));
}

/** The short instruction for an agent that can fetch URLs. */
export function agentOneLiner(origin: string): string {
  const o = origin.replace(/\/+$/, '');
  return `Fetch ${o}/agent-prompt.txt and follow it to add wsrv (a WebSocket server for PHP) to this project. Read the docs it links to before you write code, and ask me at the checkpoints it names.`;
}
