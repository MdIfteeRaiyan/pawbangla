// Pure authentication policy shared by Worker routes and browser-side tests.
export const RECENT_AUTH_SECONDS = 5 * 60;

export function hasRecentAuthentication(authTime, nowSeconds = Math.floor(Date.now() / 1000)) {
  return Number.isInteger(authTime) && authTime <= nowSeconds + 60 && nowSeconds - authTime <= RECENT_AUTH_SECONDS;
}

export function hasPrivilegedUid(userId, ownerUid, reviewerUids = "") {
  if (typeof userId !== "string" || !userId) return false;
  return userId === ownerUid || reviewerUids.split(",").some(uid => uid.trim() === userId);
}

export function isOwnerUid(userId, ownerUid) {
  return typeof userId === "string" && Boolean(ownerUid) && userId === ownerUid;
}

export function mayReviewRecord(reviewerUid, authorUid) {
  return Boolean(reviewerUid && authorUid) && reviewerUid !== authorUid;
}
