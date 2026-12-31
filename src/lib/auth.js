import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { getDb, getDbHandle } from "./mongodb.js";

const ALLOWED_SIGNUP_ROLES = new Set(["user", "seller"]);

const baseURL = (process.env.BETTER_AUTH_URL || "http://localhost:3000")
  .trim()
  .replace(/\/+$/, "");

const socialProviders =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        },
      }
    : {};

let authInstance = null;

/**
 * Lazily initializes Better Auth reusing the single process-wide MongoClient
 * Db handle from src/lib/mongodb.js. Prevents eager DB handshakes during
 * `next build` static collection.
 */
export function getAuth() {
  if (!authInstance) {
    authInstance = betterAuth({
      hooks: {
        before: createAuthMiddleware(async (context) => {
          if (context.path !== "/sign-up/email") return;
          const password = context.body?.password;
          if (
            typeof password !== "string" ||
            password.length < 6 ||
            !/[a-z]/.test(password) ||
            !/[A-Z]/.test(password)
          ) {
            throw new APIError("BAD_REQUEST", {
              message: "Password must be at least 6 characters and include uppercase and lowercase letters.",
            });
          }
        }),
      },
      baseURL,
      secret: process.env.BETTER_AUTH_SECRET,
      trustedOrigins: [baseURL],
      database: mongodbAdapter(getDbHandle()),
      emailAndPassword: {
        enabled: true,
        minPasswordLength: 6,
      },
      socialProviders,
      user: {
        modelName: "users",
        additionalFields: {
          role: {
            type: "string",
            required: false,
            defaultValue: "user",
            input: true,
          },
          sellerStatus: {
            type: "string",
            required: false,
            defaultValue: null,
            input: false,
          },
          isBanned: {
            type: "boolean",
            required: false,
            defaultValue: false,
            input: false,
          },
          profileImage: {
            type: "string",
            required: false,
            defaultValue: "",
            input: false,
          },
          phone: {
            type: "string",
            required: false,
            defaultValue: "",
            input: true,
          },
          businessName: {
            type: "string",
            required: false,
            defaultValue: "",
            input: true,
          },
          businessDescription: {
            type: "string",
            required: false,
            defaultValue: "",
            input: true,
          },
          address: {
            type: "string",
            required: false,
            defaultValue: "",
            input: true,
          },
        },
      },
      databaseHooks: {
        user: {
          create: {
            before: async (user) => {
              const requestedRole =
                typeof user.role === "string" && user.role.trim()
                  ? user.role.trim().toLowerCase()
                  : "user";
              const name = typeof user.name === "string" ? user.name.trim() : "";

              if (!ALLOWED_SIGNUP_ROLES.has(requestedRole)) {
                throw new APIError("BAD_REQUEST", {
                  message: "Invalid role. Only Buyer or Seller accounts can sign up.",
                });
              }
              if (name.length < 2) {
                throw new APIError("BAD_REQUEST", {
                  message: "Name must be at least 2 characters.",
                });
              }

              return {
                data: {
                  ...user,
                  name,
                  role: requestedRole,
                  sellerStatus: requestedRole === "seller" ? "pending" : null,
                  isBanned: false,
                  phone: typeof user.phone === "string" ? user.phone.trim() : "",
                  businessName: "",
                  businessDescription: "",
                  address: "",
                  profileImage: typeof user.image === "string" ? user.image : "",
                },
              };
            },
            after: async (user) => {
              if (user.role !== "seller") return;
              if (typeof user.id !== "string" || !user.id) {
                throw new Error("Cannot create seller application without a user ID");
              }

              const db = await getDb();
              await db.collection("sellerApplications").updateOne(
                { userId: user.id, applicationType: "registration", status: "pending" },
                {
                  $setOnInsert: {
                    userId: user.id,
                    userName: user.name,
                    userEmail: user.email,
                    businessName: "",
                    businessDescription: "",
                    applicationType: "registration",
                    status: "pending",
                    documentType: null,
                    documentSize: 0,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                  },
                },
                { upsert: true },
              );
            },
          },
          update: {
            before: async (data) => {
              if (data.role !== undefined || data.sellerStatus !== undefined || data.isBanned !== undefined) {
                throw new APIError("FORBIDDEN", {
                  message: "Account role and status cannot be changed here.",
                });
              }
            },
          },
        },
      },
      plugins: [jwt()],
      session: {
        expiresIn: 60 * 60 * 24 * 7,
        updateAge: 60 * 60 * 24,
      },
    });
  }
  return authInstance;
}

export const auth = {
  get handler() {
    return getAuth().handler;
  },
  get api() {
    return getAuth().api;
  },
  get options() {
    return getAuth().options;
  },
};