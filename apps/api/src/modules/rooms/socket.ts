import { clientEventSchemas, type ClientEvents, type RoomAck } from "@kamba/shared";
import type { FastifyInstance } from "fastify";
import { Server, type Socket } from "socket.io";
import { ZodError } from "zod";
import { SESSION_COOKIE, type SessionUser } from "../../plugins/session";
import { RoomManager } from "./manager";

type Ack = (response: RoomAck) => void;

const userChannel = (userId: string) => `user:${userId}`;

export async function roomSockets(app: FastifyInstance) {
  const { env } = app;
  const io = new Server(app.server, {
    cors: { origin: env.WEB_URL, credentials: true },
    // Small payloads only; nothing in this protocol needs more.
    maxHttpBufferSize: 16_000,
  });

  const manager = new RoomManager(
    app,
    {
      maxRooms: env.MAX_ROOMS,
      maxPrivateRooms: env.MAX_PRIVATE_ROOMS,
      maxOnlinePlayers: env.MAX_ONLINE_PLAYERS,
    },
    env.ROOM_MIN_PLAYERS,
    {
      state: (userId, room) =>
        io.to(userChannel(userId)).emit("room:state", room.snapshotFor(userId, Date.now())),
      queue: (userId, status) => io.to(userChannel(userId)).emit("queue:update", status),
      admitted: (userId, code) => io.to(userChannel(userId)).emit("queue:admitted", { code }),
      reaction: (userId, payload) => io.to(userChannel(userId)).emit("room:reaction", payload),
    },
  );

  io.use(async (socket, next) => {
    const cookies = app.parseCookie(socket.handshake.headers.cookie ?? "");
    const user = await app.userFromToken(cookies[SESSION_COOKIE]);
    if (!user) return next(new Error("not-authenticated"));
    socket.data.user = user;
    next();
  });

  io.on("connection", (socket: Socket) => {
    const user = socket.data.user as SessionUser;
    void socket.join(userChannel(user.id));
    manager.reconnected(user.id);

    function on<E extends keyof ClientEvents>(
      event: E,
      handler: (payload: ClientEvents[E]) => RoomAck | Promise<RoomAck>,
    ) {
      const listener = async (raw: unknown, ack?: Ack) => {
        try {
          const payload = clientEventSchemas[event].parse(raw ?? {}) as ClientEvents[E];
          const result = await handler(payload);
          if (typeof ack === "function") ack(result);
        } catch (error) {
          if (!(error instanceof ZodError)) app.log.error(error);
          if (typeof ack === "function") ack({ ok: false, error: "invalid-request" });
        }
      };
      socket.on(event as string, listener as (...args: unknown[]) => void);
    }

    on("room:quick-join", ({ level, memoryMb }) => manager.quickJoin(user, level, memoryMb));
    on("room:create", ({ level, memoryMb }) => manager.createPrivate(user, level, memoryMb));
    on("room:join", ({ code }) => manager.join(user, code));
    on("room:start", () => manager.start(user.id));
    on("room:react", ({ emoji }) => manager.react(user.id, emoji));
    on("room:leave", () => {
      manager.leave(user.id);
      return { ok: true, code: "" };
    });
    on("queue:leave", () => {
      manager.leave(user.id);
      return { ok: true, code: "" };
    });
    on("answer:submit", ({ variantId, value, tabHiddenCount }) =>
      manager.answer(user.id, variantId, value, tabHiddenCount),
    );

    socket.on("disconnect", () => {
      const stillOpen = io.sockets.adapter.rooms.get(userChannel(user.id))?.size ?? 0;
      if (stillOpen === 0) manager.disconnected(user.id);
    });
  });

  app.get("/online/stats", async () => manager.stats());
  app.get("/online/rooms", async () => manager.listPublicRooms());

  app.addHook("onClose", async () => {
    manager.closeAll();
    await io.close();
  });
}
