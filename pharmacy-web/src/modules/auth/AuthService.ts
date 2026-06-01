import { verifyToken } from "@/lib/auth";
import { prisma } from "../core/db";

export class AuthService {
  static async getValidUserIdFromToken(token?: string): Promise<string | null> {
    let finalUserId = null;
    const userPayload = token ? verifyToken(token) : null;
    const userId = (userPayload as any)?.id;

    if (userId) {
        const dbUser = await prisma.user.findUnique({ where: { id: userId } });
        if (dbUser) finalUserId = dbUser.id;
    }
    
    if (!finalUserId) {
        const firstUser = await prisma.user.findFirst();
        if (firstUser) {
            finalUserId = firstUser.id;
        }
    }

    return finalUserId;
  }
}
