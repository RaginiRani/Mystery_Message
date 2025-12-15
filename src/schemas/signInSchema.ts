import z from "zod";

export const SignInSchema = z.object({
    identifier: z.string(), //identifier could be any variable like username, password
    password: z.string()
})