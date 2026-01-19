export interface JwtPayload {
  id: string;
  email: string;
  trustLevel: "new" | "normal" | "trusted";
}
