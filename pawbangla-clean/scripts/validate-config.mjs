const LOCAL_PLACEHOLDER_ID = "00000000-0000-4000-8000-000000000000";

export function validateBuildConfig(values, hasD1) {
  if (values.PAWBANGLA_ENABLE_PREVIEW_AUTH) {
    throw new Error("Preview-header authentication is not supported in PawBangla builds.");
  }
  const databaseId = values.PAWBANGLA_D1_DATABASE_ID || LOCAL_PLACEHOLDER_ID;
  const productionBuild = values.WORKERS_CI === "1" || values.CI === "true";
  if (productionBuild && hasD1 && (!values.PAWBANGLA_D1_DATABASE_ID || databaseId === LOCAL_PLACEHOLDER_ID)) {
    throw new Error("Set PAWBANGLA_D1_DATABASE_ID in Cloudflare Workers Builds before deploying PawBangla.");
  }
  if (values.PAWBANGLA_D1_DATABASE_ID && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(databaseId)) {
    throw new Error("PAWBANGLA_D1_DATABASE_ID must be a UUID.");
  }
  return { databaseId, databaseName: values.PAWBANGLA_D1_DATABASE_NAME || "pawbangla-db" };
}
