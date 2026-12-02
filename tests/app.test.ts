import { describe, it, expect } from 'vitest';
import supertest from 'supertest';
import { app } from '../src/app.js';

const request = supertest(app);

// ============================================================
// Health endpoint — example provided, do not modify
// ============================================================
describe('GET /health', () => {
  it('should return 200 OK', async () => {
    const res = await request.get('/health');
    expect(res.statusCode).toEqual(200);
  });
});

async function expectSuccess(
  endpoint: string,
  query: Record<string, string>,
  expectedResult: number
) {
  const res = await request.get(endpoint).query(query);
  expect(res.statusCode).toEqual(200);
  expect(res.body).toEqual({ result: expectedResult });
}

async function expectBadRequest(
  endpoint: string,
  query: Record<string, string>,
  expectedError: string
) {
  const res = await request.get(endpoint).query(query);
  expect(res.statusCode).toEqual(400);
  expect(res.body).toEqual({ error: expectedError });
}

const arithmeticEndpoints = [
  {
    path: '/api/v1/add',
    happyLabel: 'should return the sum of two numbers',
    happyQuery: { a: '10', b: '5' },
    happyResult: 15,
    negativeQuery: { a: '-10', b: '4' },
    negativeResult: -6,
  },
  {
    path: '/api/v1/subtract',
    happyLabel: 'should return the difference of two numbers',
    happyQuery: { a: '10', b: '5' },
    happyResult: 5,
    negativeQuery: { a: '-10', b: '-4' },
    negativeResult: -6,
  },
  {
    path: '/api/v1/multiply',
    happyLabel: 'should return the product of two numbers',
    happyQuery: { a: '10', b: '5' },
    happyResult: 50,
    negativeQuery: { a: '-10', b: '5' },
    negativeResult: -50,
  },
  {
    path: '/api/v1/divide',
    happyLabel: 'should return the quotient of two numbers',
    happyQuery: { a: '10', b: '5' },
    happyResult: 2,
    negativeQuery: { a: '-10', b: '2' },
    negativeResult: -5,
    hasZeroDivisorTest: true,
  },
];

for (const endpoint of arithmeticEndpoints) {
  describe(`GET ${endpoint.path}`, () => {
    it(endpoint.happyLabel, async () => {
      await expectSuccess(endpoint.path, endpoint.happyQuery, endpoint.happyResult);
    });

    it('should handle negative numbers', async () => {
      await expectSuccess(endpoint.path, endpoint.negativeQuery, endpoint.negativeResult);
    });

    it('should return 400 if operands are missing', async () => {
      await expectBadRequest(endpoint.path, { a: '10' }, 'Invalid operands');
      await expectBadRequest(endpoint.path, { b: '5' }, 'Invalid operands');
      await expectBadRequest(endpoint.path, {}, 'Invalid operands');
    });

    it('should return 400 if operands are not numbers', async () => {
      await expectBadRequest(endpoint.path, { a: 'foo', b: '5' }, 'Invalid operands');
      await expectBadRequest(endpoint.path, { a: '10', b: 'bar' }, 'Invalid operands');
      await expectBadRequest(endpoint.path, { a: '', b: '5' }, 'Invalid operands');
      await expectBadRequest(endpoint.path, { a: '10', b: '   ' }, 'Invalid operands');
    });

    if (endpoint.hasZeroDivisorTest) {
      it('should return 400 when b is 0 (division by zero)', async () => {
        await expectBadRequest(endpoint.path, { a: '10', b: '0' }, 'Division by zero');
      });
    }
  });
}
