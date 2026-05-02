import { cookies } from "next/headers";

export const ACCESS_COOKIE = "pvd_access";
export const ACCESS_COOKIE_VALUE = "granted";

export async function hasAccessCookie() {
  const cookieStore = await cookies();
  return cookieStore.get(ACCESS_COOKIE)?.value === ACCESS_COOKIE_VALUE;
}
