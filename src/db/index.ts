import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const queryClient = postgres(process.env.DATABASE_URL!, {
  max: 20,  
  idle_timeout: 30000,         
  connect_timeout: 2000,      
});


export const db = drizzle(queryClient, { schema });