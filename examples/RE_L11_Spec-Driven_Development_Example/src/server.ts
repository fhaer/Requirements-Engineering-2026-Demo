import path from "node:path";
import { createApp } from "./api";
import { examples } from "./seed";
import { TodoStore } from "./store";

/** Application entry point: configure storage, create Express, listen for HTTP. */
const port = Number(process.env.PORT ?? 3000);
const file = process.env.DATA_FILE ?? path.resolve(process.cwd(), "data/todos.json");
const store = new TodoStore(file, examples);

createApp(store).listen(port, () => {
  console.log(`Tempo API is running at http://localhost:${port}`);
});
