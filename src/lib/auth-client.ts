import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

const baseURL =
  typeof window !== "undefined"
    ? window.location.origin
    : process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const authClient = createAuthClient({
  baseURL,
  basePath: "/api/auth",
  plugins: [
    jwtClient(),
    inferAdditionalFields({
      user: {
        role: {
          type: ["admin", "user", "seller"],
          required: false,
          defaultValue: "user",
        },
        sellerStatus: {
          type: ["pending", "approved", "rejected"],
          required: false,
        },
        isBanned: {
          type: "boolean",
          required: false,
          defaultValue: false,
        },
        phone: {
          type: "string",
          required: false,
        },
        address: {
          type: "string",
          required: false,
        },
        businessName: {
          type: "string",
          required: false,
        },
        businessDescription: {
          type: "string",
          required: false,
        },
        wishlist: {
          type: "string[]",
          required: false,
        },
      },
    }),
  ],
});

export type AuthSession = typeof authClient.$Infer.Session;
export type AuthClientUser = AuthSession["user"];
