import express, { Request, Response } from 'express';

export const app = express();

app.use(express.json());

// (Do not modify) Health check endpoint
app.get('/health', function (_, res) {
  res.sendStatus(200);
});

/** Parses a query parameter into a finite number, or null if invalid/empty. */
function parseNumber(value: unknown): number | null {
  if (typeof value !== 'string' || value.trim() === '') {
    return null;
  }
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

/** Extracts and validates numeric operands `a` and `b` from the request query. */
function parseOperands(req: Request): { a: number; b: number } | null {
  const a = parseNumber(req.query.a);
  const b = parseNumber(req.query.b);
  if (a === null || b === null) {
    return null;
  }
  return { a, b };
}

/** Creates an Express route handler for a binary arithmetic operation. */
function createArithmeticHandler(
  operation: (a: number, b: number) => number,
  options?: { rejectZeroDivisor?: boolean }
) {
  return (req: Request, res: Response): void => {
    const operands = parseOperands(req);
    if (!operands) {
      res.status(400).json({ error: 'Invalid operands' });
      return;
    }

    const { a, b } = operands;
    if (options?.rejectZeroDivisor && b === 0) {
      res.status(400).json({ error: 'Division by zero' });
      return;
    }

    const rawResult = operation(a, b);
    const result = rawResult === 0 ? 0 : rawResult;
    res.status(200).json({ result });
  };
}

app.get('/api/v1/add', createArithmeticHandler((a, b) => a + b));
app.get('/api/v1/subtract', createArithmeticHandler((a, b) => a - b));
app.get('/api/v1/multiply', createArithmeticHandler((a, b) => a * b));
app.get(
  '/api/v1/divide',
  createArithmeticHandler((a, b) => a / b, { rejectZeroDivisor: true })
);
