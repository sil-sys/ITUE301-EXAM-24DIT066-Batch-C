# Set B implementation checklist

- [x] React pages, reusable AppointmentCard, AuthContext and protected routes
- [x] Lazy DoctorPanel with role guard and Suspense
- [x] Appointment fetching, loading/error states, filters, cancellation and booking
- [x] Eight required REST endpoints
- [x] requestLogger, authGuard, authorize, validateAppointment, 404 and error middleware
- [x] User, Doctor and Appointment Mongoose schemas with required validation/indexes
- [x] Doctor seed script (three doctors, one unavailable)
- [x] Server-side fee calculation, slot conflict and status progression rules
- [x] node-cache TTL, HIT/MISS header and invalidation
- [x] Shared AppointmentEvents instance and asynchronous reminder listener
- [ ] Run locally and verify all behavior with your MongoDB instance
- [ ] Record actual bundle sizes and Slow 3G evidence
- [ ] Record actual 3 MISS / 3 HIT timings and calculate averages
- [ ] Capture all required screenshots
- [ ] Prepare and submit 24DIT066_SetB_Report.pdf
- [ ] Commit and push to your own public GitHub repository
