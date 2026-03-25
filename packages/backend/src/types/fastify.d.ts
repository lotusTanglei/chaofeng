import 'fastify';

type AuthenticatedUser = {
  id: string;
  email: string | null;
  name: string | null;
  image: string | null;
  apiKey: string | null;
  apiProvider: string | null;
  createdAt: Date;
  updatedAt: Date;
};

declare module 'fastify' {
  interface FastifyRequest {
    user: AuthenticatedUser;
    token: string;
  }
}
