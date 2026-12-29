import { Response } from "express";

/**
 * Single source of truth for auth cookie flags.
 *
 * Was copy-pasted 19× across controllers (secure/sameSite/httpOnly/path/
 * maxAge hand-rolled each time) — one missed `secure` and a token leaks over
 * plain http. All set/clear calls now go through here, so the flags cannot
 * drift apart, and clearing uses the SAME flags+path as setting (a clearCookie
 * without path:"/" does not match a cookie set with path:"/" — browsers keep
 * the old cookie, which is exactly the bug the old logout code had).
 *
 * NODE_ENV semantics (unchanged): development = lax local cookies
 * (secure:false, sameSite:'strict'); anything else = cross-site over https
 * (secure:true, sameSite:'none').
 */
export const authCookieOptions = (maxAgeMs: number) => ({
    httpOnly: true,
    secure: process.env.NODE_ENV !== "development",
    sameSite: (process.env.NODE_ENV !== "development" ? "none" : "strict") as "none" | "strict",
    path: "/",
    maxAge: maxAgeMs,
});

/** Set an auth cookie with the standard flags. */
export const setAuthCookie = (
    res: Response,
    name: string,
    value: string,
    maxAgeMs: number
): void => {
    res.cookie(name, value, authCookieOptions(maxAgeMs));
};

/** Clear an auth cookie using identical flags/path so browsers actually drop it. */
export const clearAuthCookie = (res: Response, name: string): void => {
    const { maxAge: _maxAge, ...flags } = authCookieOptions(0);
    res.clearCookie(name, flags);
};
