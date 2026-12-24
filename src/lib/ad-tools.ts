import { cache } from "react";
import { headers } from "next/headers";
import { getPayload } from "payload";
import config from "@payload-config";

export const cms = cache(async () => getPayload({ config }));
export const viewer = cache(async () => {
  const payload = await cms();
  const { user } = await payload.auth({ headers: await headers() });
  return user;
});
