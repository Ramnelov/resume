import { R2Bucket } from "@cloudflare/workers-types";

export type Bindings = {
  BUCKET: R2Bucket;
};
