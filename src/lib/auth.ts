import "server-only";

import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { MongoClient, ObjectId, type Db } from "mongodb";

type AuthMongoCache = {
  uri: string;
  client: MongoClient;
  connection: Promise<MongoClient>;
};

const globalForAuth = globalThis as typeof globalThis & {
  caterProAuthMongo?: AuthMongoCache;
};

let authPromise: ReturnType<typeof createAuth> | undefined;

function requiredEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} must be configured before authentication starts.`);
  }
  return value;
}

function exactOrigin(value: string) {
  let url: URL;
  try {
    url = new URL(value);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error("Authentication origins must be absolute URLs.", {
        cause: error,
      });
    }
    throw error;
  }
  const localHttp =
    url.protocol === "http:" &&
    ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (
    value.includes("*") ||
    url.origin !== value ||
    (url.protocol !== "https:" && !localHttp)
  ) {
    throw new Error("Authentication origins must be exact HTTPS origins.");
  }
  return url.origin;
}

async function getAuthDatabase(): Promise<{ client: MongoClient; db: Db }> {
  const uri = requiredEnv("MONGODB_URI");
  const databaseName = requiredEnv("MONGODB_DB");
  if (globalForAuth.caterProAuthMongo?.uri !== uri) {
    const client = new MongoClient(uri);
    const connection = client.connect().catch((error: unknown) => {
      if (globalForAuth.caterProAuthMongo?.client === client) {
        globalForAuth.caterProAuthMongo = undefined;
      }
      throw error;
    });
    globalForAuth.caterProAuthMongo = { uri, client, connection };
  }

  const mongo = globalForAuth.caterProAuthMongo;
  if (!mongo) {
    throw new Error("The authentication database connection was not initialized.");
  }
  const client = await mongo.connection;
  return { client, db: client.db(databaseName) };
}

async function createAuth() {
  const baseURL = exactOrigin(
    process.env.BETTER_AUTH_URL?.trim() ||
      process.env.NEXT_PUBLIC_APP_URL?.trim() ||
      "",
  );
  const publicAppUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (publicAppUrl && exactOrigin(publicAppUrl) !== baseURL) {
    throw new Error("BETTER_AUTH_URL must match NEXT_PUBLIC_APP_URL.");
  }

  const trustedOrigins = [
    baseURL,
    ...(process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean)
      .map(exactOrigin),
  ];
  const audience = requiredEnv("BETTER_AUTH_AUDIENCE");
  const secret = requiredEnv("BETTER_AUTH_SECRET");
  const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (Boolean(googleClientId) !== Boolean(googleClientSecret)) {
    throw new Error("Configure both Google OAuth client credentials.");
  }

  const { client, db } = await getAuthDatabase();
  const socialProviders =
    googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        }
      : undefined;

  return betterAuth({
    appName: "CaterPro",
    baseURL,
    secret,
    trustedOrigins: [...new Set(trustedOrigins)],
    database: mongodbAdapter(db, { client }),
    emailAndPassword: { enabled: true },
    ...(socialProviders ? { socialProviders } : {}),
    user: {
      additionalFields: {
        role: { type: "string", defaultValue: "customer", input: false },
        isActive: { type: "boolean", defaultValue: true, input: false },
        phone: { type: "string", required: false },
        address: { type: "string", required: false },
        businessName: { type: "string", required: false },
        businessDescription: { type: "string", required: false },
        businessImage: { type: "string", required: false },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
    },
    databaseHooks: {
      session: {
        create: {
          before: async (session, context) => {
            // Better Auth creates the user and first session in one database
            // transaction during sign-up. A direct collection read here runs
            // outside that transaction and cannot see the new user yet.
            if (context?.path === "/sign-up/email") {
              return;
            }

            if (!ObjectId.isValid(session.userId)) {
              return false;
            }
            const user = await db.collection("user").findOne(
              { _id: new ObjectId(session.userId) },
              { projection: { isActive: 1 } },
            );
            return user && user.isActive !== false ? undefined : false;
          },
        },
      },
    },
    plugins: [
      jwt({
        jwt: {
          issuer: baseURL,
          audience,
          expirationTime: "15m",
          definePayload: ({ user }) => ({
            id: user.id,
            email: user.email,
            role: user.role ?? "customer",
            isActive: user.isActive !== false,
          }),
        },
      }),
      nextCookies(),
    ],
  });
}

export function getAuth() {
  if (!authPromise) {
    authPromise = createAuth().catch((error: unknown) => {
      authPromise = undefined;
      throw error;
    });
  }
  return authPromise;
}
