# Architecture & SOLID Principles

This document describes how the codebase is structured and how SOLID principles are applied. No features are altered by this structure; it only organizes and clarifies responsibilities.

---

## Project Hierarchy

```
src/
├── constants/          # Domain literals and magic values (Single Responsibility)
├── config/             # Environment and app config
├── controllers/        # HTTP in/out only; delegate to services
├── services/           # Business logic; use repositories and constants
├── repositories/       # Data access only; use models
├── models/             # Mongoose schemas
├── middleware/         # Auth, validation, logging, error handling
├── validators/         # Request validation rules
├── helpers/            # Shared controller/response helpers
├── utils/              # Pure helpers (phone, logger)
├── database/           # Connection, Redis, seeding
├── cache/              # Cache abstraction
├── socket/             # WebSocket setup
├── routes/             # Route definitions
└── docs/               # OpenAPI references
```

---

## SOLID in Practice

### Single Responsibility (SRP)

- **Controllers**: Map HTTP request/response only. No business rules; they call services and use `responseHelper` to send results.
- **Services**: Contain business logic only. They call repositories and cache; they do not know about HTTP status codes.
- **Repositories**: Data access only. They use models and return data; they do not decide business outcomes.
- **Constants**: All failure reasons and cache timeouts live in `constants/` so one place owns “what can go wrong” and “how long we wait”.
- **Phone rules**: All phone normalization and variant generation live in `utils/phoneUtils.js` so one module owns “how we treat phone numbers”.

### Open/Closed (OCP)

- **New failure reasons**: Add a new reason in `constants/reasons.js` and (if needed) a mapping in `helpers/responseHelper.js`. Controllers stay unchanged; they call `handleServiceResult(res, result, { reasonMap })`.
- **New phone formats**: Extend `utils/phoneUtils.js` (e.g. new variants or normalization). Callers (controller, repository) stay unchanged.
- **New room operations**: Add a new service function and a new controller handler that uses `handleServiceResult` with the appropriate reason map.

### Liskov Substitution (LSP)

- Services return a consistent shape: `{ success: true, ...data }` or `{ success: false, reason }`. Controllers and response helper rely on this contract only.
- Repositories return plain data or null; they do not throw for “not found”. Callers can substitute any implementation that respects this contract.

### Interface Segregation (ISP)

- Controllers depend on a small response helper interface: `handleServiceResult(res, result, options)`. They do not depend on the full set of reason maps.
- Services receive minimal inputs (ids, strings, options) and return a single result shape. No broad “context” or “request” objects are passed into the service layer.

### Dependency Inversion (DIP)

- **High-level (controllers)** depend on **services**; they do not call repositories directly (except for narrow read-only helpers like checkPhone).
- **Services** depend on **repositories** and **constants**; they do not require HTTP or Express.
- **Entry point** (`index.js`) wires middleware, routes, and server. Business logic is in services/repositories so the app can be tested or reused without HTTP.

---

## Key Flows

1. **HTTP → Controller → Service → Repository → Model**  
   Controllers normalize input (e.g. phone via `phoneUtils.normalizeForLookup`), call one service method, then use `handleServiceResult` to send success or failure.

2. **Service result → Response**  
   `helpers/responseHelper.js` holds the mapping from `reason` to HTTP status and client message. Adding a new reason does not require changing controller branches.

3. **Phone lookup**  
   `utils/phoneUtils.js` provides normalization and variants. `userRepository` uses it for `findByPhone`; the controller uses `normalizeForLookup` before calling the service. One place owns phone rules.

4. **Cache**  
   Services call `chatCache` for reads/writes/invalidation. Cache timeout is in `constants/cache.js`. Services stay agnostic of the actual cache implementation.

---

## Naming and Consistency

- **Reasons**: Use constants (`RoomReason.USER_NOT_FOUND`, `AuthReason.USER_EXISTS`) instead of string literals in services and controllers.
- **JSDoc**: Public service and repository functions document parameters and return shape where it helps readability.
- **Files**: One primary responsibility per file; helpers and constants are in dedicated modules.

This structure keeps the codebase easy to extend (new reasons, new routes, new phone rules) without modifying existing controller or service logic unnecessarily.
