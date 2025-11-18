import { account } from "./appwrite";

export const checkSession = async () => {
    try {
        const session = await account.get();
        return session;
    } catch {
        return null;
    }
};