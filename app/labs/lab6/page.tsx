import Connection from "./Connection";
import Todos from "./Todos";
import Users from "./Users";
import { HTTP_SERVER } from "./client";

export default function Lab6() {
  return (
    <div id="wd-lab6" className="space-y-6 p-4">
      <h2 className="text-2xl font-bold">Lab 6 - MongoDB</h2>
      <a id="wd-lab6-server-link" className="text-blue-700 underline" href={HTTP_SERVER}>Express Server</a>
      <Connection />
      <Todos />
      <Users />
    </div>
  );
}
