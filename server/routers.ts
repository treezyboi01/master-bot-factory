import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { z } from "zod";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  account: router({
    me: protectedProcedure.query(({ ctx }) => db.getAccountSummary(ctx.user.id)),
  }),

  billing: router({
    packages: protectedProcedure.query(() => db.listActiveTokenPackages()),
    requestPurchase: protectedProcedure
      .input(z.object({ packageId: z.number().int().positive() }))
      .mutation(({ ctx, input }) => db.createPurchaseRequest(ctx.user.id, input.packageId)),
  }),

  owner: router({
    grantTokens: adminProcedure
      .input(z.object({ openId: z.string().min(1).max(64), amount: z.number().int().min(1).max(100000), note: z.string().trim().min(1).max(240) }))
      .mutation(async ({ input }) => {
        const target = await db.getUserByOpenId(input.openId);
        if (!target) throw new Error("Target user has not signed in yet");
        return db.grantTokens(target.id, input.amount, input.note);
      }),
    purchaseRequests: adminProcedure.query(() => db.listPurchaseRequests()),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
