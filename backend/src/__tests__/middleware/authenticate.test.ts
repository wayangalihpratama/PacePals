import { Response, NextFunction } from "express";
import { authenticate } from "../../middleware/authenticate";
import { AuthRequest } from "../../types";
import jwt from "jsonwebtoken";

// Mock jsonwebtoken so we don't need a real secret
jest.mock("jsonwebtoken");
const mockVerify = jwt.verify as jest.MockedFunction<typeof jwt.verify>;

const mockRes = () => {
  const res: Partial<Response> = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res as Response;
};

const mockNext: NextFunction = jest.fn();

describe("authenticate middleware", () => {
  beforeEach(() => jest.clearAllMocks());

  it("responds 401 when Authorization header is missing", () => {
    const req = { headers: {} } as AuthRequest;
    const res = mockRes();

    authenticate(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: false }),
    );
    expect(mockNext).not.toHaveBeenCalled();
  });

  it("responds 403 when token is invalid", () => {
    const req = {
      headers: { authorization: "Bearer bad_token" },
    } as AuthRequest;
    const res = mockRes();
    mockVerify.mockImplementation(() => {
      throw new Error("invalid");
    });

    authenticate(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(mockNext).not.toHaveBeenCalled();
  });

  it("attaches userId and calls next() on valid token", () => {
    const req = {
      headers: { authorization: "Bearer valid_token" },
    } as AuthRequest;
    const res = mockRes();
    mockVerify.mockReturnValue({ userId: "user-123" } as any);

    authenticate(req, res, mockNext);

    expect(req.userId).toBe("user-123");
    expect(mockNext).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });
});
