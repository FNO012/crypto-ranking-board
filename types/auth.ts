import { User as PrismaUser } from "@prisma/client";

export type User = {
  id: string;
  email: string;
  name?: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type SafeUser = Omit<PrismaUser, "password">;

export type Credentials = {
  email: string;
  password: string;
};

export type SignUpData = {
  email: string;
  password: string;
  name?: string;
};

export type Session = {
  user: SafeUser;
  expires: string;
};
