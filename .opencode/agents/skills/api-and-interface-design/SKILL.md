---
name: api-and-interface-design
description: Guidlines for designing APIs and interfaces, including RESTful APIs, GraphQL, and public interfaces for libraries and components. Focus on best practices for usability, consistency, versioning, and documentation.
metadata:
  stack: methodology
---

# API And Interface Design

Use this skill when designing or implementing HTTP APIs, service interfaces, or code-level interfaces (classes, modules, functions) that interact with external or internal APIs. Interface in this context means a server-side contract or a programmatic boundary — not a visual UI. The goal is a consistent, secure, and maintainable surface that behaves predictably for callers.

## Core Principle

Design the contract first. A well-named, well-scoped interface with clear inputs, outputs, and failure modes is more valuable than any implementation detail. Security is not optional — all data crossing an external boundary (public internet, third-party client, browser) must be treated as untrusted. Internal service-to-service calls within a trusted network still require authentication and input validation, but may use lighter-weight mechanisms such as shared secrets or mTLS rather than full user-level authorization checks.

## When To Use

- Designing or extending a RESTful or GraphQL API.
- Writing a service class, repository, or client object that wraps an external API.
- Defining request/response shapes or OpenAPI specifications.
- Reviewing or refactoring an existing API for consistency, security, or clarity.
- Adding new routes or controllers to a framework-based application.

## How To Work

1. Define the resource or operation in plain language before writing code.
2. Choose the HTTP method, URL, and status codes that match REST semantics.
3. Define the request and response shapes with explicit types and constraints.
4. Identify all failure modes and assign them appropriate error responses.
5. Apply authentication and authorization requirements before any other logic.
6. Validate and sanitize all input at the boundary before passing it inward.
7. Document the contract — either as OpenAPI spec, code-level docblocks, or inline schema definitions.
8. Implement and verify against the contract.

## REST Conventions

Follow standard REST semantics for predictable, interoperable APIs.

- Use nouns for resources, not verbs: `/users`, `/orders/{id}`, not `/getUser` or `/createOrder`.
- Use the correct HTTP method for the operation:
  - `GET` — read, must be safe and idempotent, no side effects.
  - `POST` — create or trigger a non-idempotent action.
  - `PUT` — replace a resource entirely (idempotent).
  - `PATCH` — partial update (describe the change, not the full state).
  - `DELETE` — remove a resource (idempotent).
- Use plural resource names consistently: `/articles`, not `/article`.
- Nest only one level deep when a resource only makes sense in context: `/users/{id}/posts`.
- Avoid deep nesting; flatten where the child resource has its own identity: `/comments/{id}`, not `/posts/{id}/comments/{id}`.
- Return the correct HTTP status code:
  - `200` — success with body.
  - `201` — resource created; include `Location` header pointing to new resource.
  - `204` — success with no body (DELETE, PATCH with no return value).
  - `400` — malformed request or validation failure.
  - `401` — not authenticated.
  - `403` — authenticated but not authorized.
  - `404` — resource not found; do not reveal existence of protected resources to unauthenticated callers.
  - `409` — conflict (duplicate key, state conflict).
  - `422` — request well-formed but semantically invalid.
  - `429` — rate limit exceeded.
  - `500` — unexpected server error; never expose stack traces or internal details.

## Security Requirements

Apply these rules at every external boundary. Do not defer or skip them.

**Authentication and authorization**

- Require authentication on every endpoint unless the resource is genuinely public.
- Check authorization at the record level, not just the route level. Resolve ownership from the authenticated session or token — never from a client-supplied ID.
- Use established mechanisms: JWT (short expiry), session tokens, or OAuth 2.0. Do not implement custom authentication schemes.

**Input validation**

- Treat all incoming data — query params, path params, headers, and body — as untrusted.
- Validate type, length, format, and range before passing data to business logic or the database. Use an allowlist: define what is permitted and reject everything else.
- Never interpolate user input into SQL, shell commands, file paths, or external service calls.
- Strip or reject unexpected fields from request bodies (mass assignment protection).

**Output and transport**

- Never expose stack traces, database errors, library versions, or infrastructure details in error responses.
- Return only the fields the caller needs; omit sensitive fields (password hashes, internal flags).
- Enforce HTTPS; set `X-Content-Type-Options: nosniff` on all responses.
- For browser-consumed APIs, configure CORS strictly — known origins only; never a wildcard on authenticated endpoints.
- Rate-limit authentication endpoints and any endpoint that triggers expensive or external operations.

**OWASP non-negotiables** (check each endpoint):

- Broken access control — object-level authorization, not just route guards.
- Injection — parameterize all queries; never interpolate input into SQL, GraphQL, or shell.
- Security misconfiguration — no debug routes, no stack traces in production, restricted CORS.
- Sensitive data exposure — encrypt at rest and in transit; do not log sensitive fields.
- Broken authentication — short-lived tokens, account lockout, session expiry.

## OpenAPI Specification

When a project uses OpenAPI (Swagger), treat the spec as the source of truth for the API contract.

- Define every path, method, request body, query parameter, and response in the spec.
- Use `$ref` to share common schemas rather than duplicating them inline.
- Annotate required vs optional fields explicitly.
- Use `enum` for fields with a fixed set of values.
- Document all possible response codes, not just the success case.
- Keep the spec in version control alongside the implementation and update it in the same commit as any contract change.
- Use schema validation middleware (where the framework supports it) to automatically reject requests that do not conform to the spec.

## Code-Level Interface Design

When writing a class, module, or function that wraps or exposes an API:

- Name methods after operations, not HTTP verbs: `UserRepository#find`, `PaymentService#charge`, not `get`, `post`.
- Accept a typed input object or explicit parameters, not a raw request object. Keep the interface independent of the HTTP layer.
- Return a typed result object that includes both the success value and a structured error path. Do not mix exceptions with return values inconsistently.
- Raise or return domain errors, not raw HTTP status codes or framework-specific error objects, from business logic.
- Keep side effects out of constructors and getters.
- Do not expose internal implementation details through the public interface. Use private methods and limit the public surface to what callers actually need.

## Versioning And Deprecation

**Introducing a new version**

- Version APIs only when a breaking change cannot be avoided: `/v1/`, `/v2/`.
- Prefer additive changes (new optional fields, new endpoints) over creating a new version.
- Never silently change the shape of an existing response on an unversioned or versioned endpoint.

**Deprecation lifecycle**
Follow a defined lifecycle so callers have time to migrate:

1. **Announce** — mark the endpoint or field as deprecated in the OpenAPI spec and in `Deprecation` + `Sunset` response headers (RFC 8594). Include the planned removal date.
2. **Maintain** — keep the deprecated version fully functional and monitored for active traffic throughout the sunset window. Do not introduce new bugs or reduce reliability in deprecated paths.
3. **Communicate** — surface the deprecation in changelogs, API documentation, and (where available) developer dashboards or email alerts.
4. **Migrate** — provide a clear migration guide: what the replacement is, what changed, and a working before/after example.
5. **Remove** — only after the sunset date has passed and traffic to the deprecated path has dropped to negligible levels. Log a 410 Gone response rather than 404 to distinguish intentional removal from a missing resource.

**Minimum sunset windows** (adjust to your user base):

- Internal APIs with a known set of callers: 2–4 weeks.
- External or public APIs: 3–6 months minimum.

**During the sunset window**

- Monitor usage of the deprecated path; reach out directly to callers that are still active close to the removal date.
- Do not break the deprecated path for any reason other than a critical security vulnerability.
- If a security issue requires earlier removal, communicate urgently and provide an emergency migration path.

## Framework-Specific Guidelines

### Rails

- Use strong parameters in every controller action to explicitly permit allowed attributes. Never pass `params` or `params.to_h` directly to model methods.
- Use `before_action` for authentication and authorization guards; place them at the top of the controller and be explicit about which actions they apply to.
- Return errors using a consistent JSON structure: `{ errors: [{ field: "email", message: "is invalid" }] }`.
- Use `render json:` with explicit status codes; do not rely on implicit `200` for mutation actions.
- Define routes with `resources` and `only:` or `except:` to avoid accidentally exposing routes that have no implementation.
- Use serializers or `jbuilder` templates to control which fields are included in responses; do not call `.to_json` on ActiveRecord objects without field filtering.
- Validate at the model level and surface validation errors as `422 Unprocessable Entity`.

### Laravel

- Use Form Requests for validation; never validate inline in the controller with `$request->validate()` for anything beyond trivial cases.
- Use Laravel Policies for authorization and `$this->authorize()` in controllers; never perform authorization checks inside models or services.
- Use `$request->validated()` to retrieve input after validation — never `$request->all()` or `$request->input()` before validation.
- Use API Resources to transform model data before returning it; never return Eloquent models directly from API controllers.
- Guard against mass assignment by defining `$fillable` on every model; do not use `$guarded = []`.
- Use route model binding for cleaner controllers and automatic 404 handling, but verify authorization after binding.
- Return JSON error responses using a consistent envelope; customize the exception handler to normalize validation and authentication exceptions.

### Next.js (API Routes / Route Handlers)

- Use Route Handlers in `app/api/` for App Router projects; validate the HTTP method explicitly at the top of the handler.
- Use `zod` or an equivalent schema library to validate request bodies and query parameters before acting on them.
- Do not expose server-side environment variables, database credentials, or internal service URLs in API responses or in code imported by client components.
- Use middleware (`middleware.ts`) for authentication guards rather than repeating auth checks in each handler.
- Return `NextResponse.json()` with an explicit status code; do not rely on implicit status codes.
- Treat API route files as thin adapters: move business logic into a dedicated service or repository layer, not inline in the handler.
- Avoid committing secrets to source control; use `.env.local` for development and environment variable injection for production.

## Handling Unexpected Input Types And Formats

Malformed or unexpected input must be rejected early, before it reaches business logic or the database.

- **Wrong `Content-Type`**: If the endpoint requires `application/json` and the request sends `text/plain` or `multipart/form-data`, return `415 Unsupported Media Type` immediately without attempting to parse the body.
- **Unparseable body**: If the body cannot be deserialized (malformed JSON, truncated payload), return `400 Bad Request` with a generic message. Do not surface the parser's error message, as it may expose internal library details.
- **Wrong field type**: If a field that must be an integer arrives as a string or array, treat it as a validation failure and return `422 Unprocessable Entity` with a field-level error indicating the expected type.
- **Unexpected or extra fields**: Strip unrecognized fields from the input before processing (allowlist approach). Do not error on extra fields unless strict mode is required by the contract; silently ignoring them is safe and more forward-compatible.
- **Missing required fields**: Return `422` with a field-level error for each missing required field. Do not attempt partial processing.
- **Oversized payloads**: Enforce a maximum request body size at the server or middleware level. Return `413 Content Too Large` and do not process the body.

Handle all of these at the validation layer, not inside business logic. Business logic should only receive clean, typed, validated data.

## Error Response Shape

Use a consistent error response format across all endpoints in a project. A good baseline:

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "One or more fields are invalid.",
    "details": [
      { "field": "email", "message": "must be a valid email address" }
    ]
  }
}
```

- `code` is a machine-readable constant the caller can branch on.
- `message` is a human-readable summary safe for logging.
- `details` is optional and lists field-level errors for validation failures.
- Never include internal error messages, exception class names, file paths, or stack traces in the response body.

## Done Criteria

An API endpoint or interface is complete when:

- The contract (inputs, outputs, status codes, errors) is explicitly defined.
- Authentication and authorization are enforced before any data is read or written.
- All inputs are validated and sanitized at the boundary.
- Error responses follow the project's standard shape and reveal no internal details.
- The implementation matches the documented spec or route definition.
- Security checklist (access control, injection, exposure, CORS, headers) has been reviewed.
