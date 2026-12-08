# Project notes

This ZIP is a source-code starter implementation mapped to the supplied Set B paper. It has not been run against your local MongoDB, browser, or installed Node.js environment in this packaging session. Run the setup commands in README and verify the application locally.

Important implementation detail: the requested doctor/date/time clash check is implemented as a read-before-write check, as suggested by the question paper. In a multi-instance production deployment, concurrent requests can still race; the README scaling analysis explains why a shared/atomic reservation mechanism is needed.

For the viva, be prepared to explain:
- Why the server, not the browser, calculates appointment fees.
- Why registration always assigns role `patient`.
- Why `select: false` is used for password.
- Why the doctor cache is invalidated after availability changes.
- Why the EventEmitter reminder is not awaited by the HTTP request.
- Why local in-memory cache/events are not shared across multiple server instances.
