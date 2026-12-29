import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { ForbiddenError, NotAuthorizedError } from "@eduhublearning/common";
import { Iuser } from "../../domain/entities/user";
import { IUserRepository } from "../../domain/interfaces/user/repository/IuserRepository";
import { userRepository } from "../../infrastructure/di/DiContainer";
import { logger } from "../../shared/logger";

dotenv.config();

interface User {
  id: string,
  iat: number
}

interface AuthOptions {
  /** cookie that carries the JWT for this role */
  cookie: string;
  /** skip the isBlock gate (legacy admin behaviour: admins are not re-checked) */
  allowBlocked?: boolean;
  /** extra gate evaluated after the user is loaded */
  require?: (user: Iuser) => boolean;
}

// Single implementation behind all three role middlewares:
//   verify cookie -> load user through the IUserRepository port -> block gate
//   -> optional role gate.
// The old version was three ~30-line copies talking to userModel directly
// (presentation -> infrastructure leak); adding a role now costs one line.
const authenticate = (
  repo: IUserRepository,
  { cookie, allowBlocked = false, require }: AuthOptions
) => async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.cookies || !req.cookies[cookie]) {
      throw new NotAuthorizedError();
    }
    let check: User;
    try {
      check = jwt.verify(req.cookies[cookie], process.env.JWT_ACCESS_KEY!) as User;
    } catch {
      // invalid/expired token is an auth failure (401), not a server error
      throw new NotAuthorizedError();
    }
    const user = await repo.findById(check.id);
    if (!user) {
      throw new NotAuthorizedError();
    }
    if (!allowBlocked && user.isBlock) {
      throw new ForbiddenError();
    }
    if (require && !require(user)) {
      throw new NotAuthorizedError();
    }
    next();
  } catch (error) {
    logger.error({ err: error }, "authentication failed");
    next(error);
  }
};

export const isAuth = authenticate(userRepository, { cookie: "accessToken" });

export const isAdmin = authenticate(userRepository, {
  cookie: "accessAdminToken",
  allowBlocked: true,
  require: (user) => !!user.isAdmin,
});

export const isInstructor = authenticate(userRepository, {
  cookie: "accessInstructorToken",
  require: (user) => !!user.isInstructor,
});
