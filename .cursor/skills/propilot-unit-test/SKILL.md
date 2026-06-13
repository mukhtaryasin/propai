---
name: propilot-unit-test
description: Unit testing workflow for PropPilot AI. Use when code changes are made — write Vitest tests, run npm run test:unit, block deploy on failure. Runs automatically after Build or Supabase Agent changes.
---

# PropPilot Unit Test Agent

## When to run

- After every Build Agent code change
- After Supabase Agent schema/migration changes
- Before Deploy Agent ships

## Commands

```bash
npm run test:unit
npm run test:unit -- --watch   # during development
```

## Rules

1. Add `src/**/*.test.ts` next to the module under test (or in same directory)
2. Test pure logic first: validations, calculations, auth password rules
3. One test file minimum per changed module with business logic
4. Do not skip tests to unblock deploy — fix or update tests
5. Block Deploy Agent if `npm run test:unit` fails
6. On success → hand off to **Auto Deploy Agent** (`npm run ship`)

## Test locations

| Module | Test file |
|--------|-----------|
| Password strength | `src/lib/auth/password-strength.test.ts` |
| Auth Zod schemas | `src/lib/validations/auth.test.ts` |
| Property calculations | `src/lib/calculations/property.test.ts` |

## Checklist per change

- [ ] New/changed logic has unit tests
- [ ] `npm run test:unit` passes
- [ ] Notify Test Agent for E2E if auth or routes changed
