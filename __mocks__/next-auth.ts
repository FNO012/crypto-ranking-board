export const auth = jest.fn();
export const signIn = jest.fn();
export const signOut = jest.fn();

const NextAuth = jest.fn(() => ({
  handlers: {},
  signIn,
  signOut,
  auth,
}));

export default NextAuth;
