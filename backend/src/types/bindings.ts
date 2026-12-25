import { R2Bucket } from "@cloudflare/workers-types";

export type Bindings = {
  BUCKET: R2Bucket;
  CLOUDFLARE_CACHE_PURGE_TOKEN: string;
};
