export async function checkResendConnection() {
  const { checkResendConnection: checkEdge } = await import("@/lib/integrations/edge-health");
  return checkEdge();
}
