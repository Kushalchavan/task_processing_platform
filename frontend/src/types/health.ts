export interface LivenessResponse {
  status: "alive";
}

export interface ReadinessResponse {
  status: "ready" | "not_ready";
  postgres: "healthy" | "unhealthy";
  redis: "healthy" | "unhealthy";
}