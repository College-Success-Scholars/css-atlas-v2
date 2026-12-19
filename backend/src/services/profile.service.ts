
import { ConflictError } from "../utils/domain-error.js";
import { createScholarProfile, type CreateScholarProfileInput } from "./user.service.js";

/**
 * Create the caller's scholar profile. A duplicate key means the row exists
 * but was not visible on the caller's earlier read (e.g. an embed failure).
 */
export async function createOwnProfile(input: CreateScholarProfileInput) {
  try {
    return await createScholarProfile(input);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    if (/duplicate key|unique constraint|profiles_pkey/i.test(message)) {
      throw new ConflictError({ message: "Profile already exists" });
    }
    throw e;
  }
}
