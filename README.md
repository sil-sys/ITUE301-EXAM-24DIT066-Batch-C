# MediSlot â€“ ITUE301 AWDF Set B

Student: 24DIT066 Â· Batch C
Stack: React (Vite), Express, MongoDB/Mongoose, JWT, bcrypt, node-cache, Node.js EventEmitter.

## Requirements

* Node.js 18+ and npm
* MongoDB local service or MongoDB Atlas URI
* Git

## Setup

### 1\. Backend

```bash
cd backend
cp .env.example .env
# Edit .env and set MONGO\_URI and a long random JWT\_SECRET
npm install
npm run seed
npm start
```

The API runs on `http://localhost:5000`. Health check: `GET http://localhost:5000/api/v1/health`.

Seeded doctors are created by `npm run seed`. The seed script prints their IDs. Create a doctor account separately by registering a patient, then changing that user's `role` to `doctor` in MongoDB Compass as required by the paper. Never expose the password hash in API responses.

### 2\. Frontend

In another terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open the Vite URL (normally `http://localhost:5173`).

## Environment

Backend `.env`:

```env
PORT=5000
MONGO\_URI=mongodb://127.0.0.1:27017/medislot
JWT\_SECRET=replace-with-a-long-random-secret
```

Frontend `.env`:

```env
VITE\_API\_URL=http://localhost:5000/api/v1
```

Do not commit either `.env` file. `.env.example` files contain placeholders only.

## API endpoints

|Method|Endpoint|Access|
|-|-|-|
|POST|`/api/v1/auth/register`|Public|
|POST|`/api/v1/auth/login`|Public|
|GET|`/api/v1/doctors`|Public (cached 60s)|
|PATCH|`/api/v1/doctors/:id`|Doctor|
|POST|`/api/v1/appointments`|Patient|
|GET|`/api/v1/appointments/my`|Patient|
|PATCH|`/api/v1/appointments/:id/cancel`|Owner only|
|PATCH|`/api/v1/appointments/:id/status`|Doctor|
|GET|`/api/v1/health`|Public health check|

All API responses use JSON. Protected routes require `Authorization: Bearer <token>`.

## Business rules

* Visit types: `in-person`, `video`.
* Allowed slots: `09:00, 09:30, 10:00, 10:30, 11:00, 11:30, 12:00, 12:30`.
* Video fee is 80% of consultation fee, rounded to the nearest rupee.
* The server ignores any client-supplied fee.
* A doctor must exist and be available.
* A non-cancelled appointment prevents another booking for the same doctor/date/slot.
* Cancellation is allowed only while status is `booked`.
* Status progression is strictly `booked â†’ checked-in â†’ in-consultation â†’ completed`.

## Richardson Maturity Model

This API reaches **Level 2**: resources have distinct URIs and use HTTP verbs/status codes to express operations and outcomes. It does not claim Level 3 because it does not implement HATEOAS links that guide clients through available transitions.

## Task 2 â€“ Bundle-size evidence

Record the actual build output from your environment. Suggested process:

1. Before lazy loading, temporarily replace the lazy DoctorPanel import with a normal static import and run `npm run build`; record the main JS bundle size.
2. Restore the `React.lazy` implementation and run `npm run build`; record the main bundle size and the separate DoctorPanel chunk.
3. Add your measured values here; do not copy invented sample values.

|Build|Main JS bundle size|DoctorPanel chunk|
|-|-:|-:|
|Before lazy loading|*record actual value*|bundled in main|
|After lazy loading|*record actual value*|*record actual value*|

Capture:

* Build output showing a separate DoctorPanel chunk.
* Browser DevTools Network tab with Slow 3G selected; show the DoctorPanel chunk loading only when `/doctor` is opened.

## Task 5 â€“ Cache response-time evidence

Use Postman/Thunder Client to call `GET /api/v1/doctors` three times with a cache cleared before each MISS series, then collect three HIT timings. The response header must show `X-Cache: MISS` or `HIT`.

|Request|X-Cache|Actual response time (ms)|
|-|-|-:|
|1|MISS|*measure*|
|2|HIT|*measure*|
|3|HIT|*measure*|
|4|MISS (after expiry/invalidation)|*measure*|
|5|HIT|*measure*|
|6|HIT|*measure*|

Calculate averages from your actual measurements and add one sentence interpreting the difference. Do not invent timing values.

## Task 5 â€“ asynchronous reminder evidence

After a successful booking, observe backend logs. The requestLogger line for `POST /api/v1/appointments` should appear before `\[REMINDER] done`, demonstrating that the HTTP response is not waiting for the simulated two-second reminder.

## Scaling analysis (3â€“5 lines)

With three backend instances, an in-memory `node-cache` is not shared, so use Redis or another shared cache and shared invalidation. An in-process EventEmitter only notifies listeners in the instance that handled the request; use a message broker/queue such as RabbitMQ, Redis Streams or Kafka for cross-instance delivery. A read-then-write slot clash check can race across instances; enforce a database-level unique reservation constraint/transaction or atomic reservation strategy. Keep API instances stateless and store shared state in external services.

## Screenshots / report checklist

Create your own evidence after running the application:

* MyAppointments page with AppointmentCards, status badges and both filters.
* Postman `POST /api/v1/appointments` returning 201.
* Postman double-booked slot returning 409.
* Build output with separate DoctorPanel chunk and Network tab under Slow 3G.
* `X-Cache: MISS` then `HIT` response headers.
* Console showing POST response logged before `\[REMINDER] done`.
* MongoDB Compass showing a saved Appointment document.

Final PDF filename: `24DIT066\_SetB\_Report.pdf`. Include the screenshots above and the actual measured tables. The PDF must be created and submitted by the student.

## Demo account notes

Register a patient through the UI. To create a doctor login, register an account, then set `role` to `doctor` in MongoDB Compass. The register endpoint intentionally ignores any submitted role. Use your own test password and do not commit credentials.
