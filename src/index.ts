import { Elysia } from "elysia";
import { db } from "./db/db";
import { users } from "./db/schema";

const app = new Elysia()
  // GET / - Healthcheck & Welcome
  .get("/", () => {
    return {
      status: "success",
      message: "Welcome to ElysiaJS + Drizzle + MySQL Backend running on Bun!",
      timestamp: new Date().toISOString(),
    };
  })

  // GET /users - Fetch all users
  .get("/users", async ({ set }) => {
    try {
      const allUsers = await db.select().from(users);
      return {
        status: "success",
        data: allUsers,
      };
    } catch (error: any) {
      set.status = 500;
      return {
        status: "error",
        message: "Failed to connect to MySQL database. Please make sure MySQL is running and your .env configuration is correct.",
        details: error.message,
      };
    }
  })

  // POST /users - Add a new user
  .post("/users", async ({ body, set }) => {
    try {
      const { name, email } = body as { name?: string; email?: string };

      if (!name || !email) {
        set.status = 400;
        return {
          status: "error",
          message: "Name and Email are required fields.",
        };
      }

      const newUser = await db.insert(users).values({ name, email });
      
      return {
        status: "success",
        message: "User created successfully!",
        data: {
          id: newUser[0].insertId,
          name,
          email,
        },
      };
    } catch (error: any) {
      set.status = 500;
      return {
        status: "error",
        message: "Failed to create user in MySQL database. Please make sure MySQL is running and your .env configuration is correct.",
        details: error.message,
      };
    }
  })

  .listen(process.env.PORT || 3000);

console.log(
  `🚀 Server is running at http://${app.server?.hostname}:${app.server?.port}`
);
