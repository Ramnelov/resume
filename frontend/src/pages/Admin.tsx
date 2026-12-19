import { useAuth } from "../hooks/useAuth";

export function Admin() {
  const { user, loading, error } = useAuth();

  if (loading) return <p>Loading...</p>;

  if (error) return <p>{error}</p>;

  return (
    <main>
      <p>Logged in as: {user?.email}</p>
    </main>
  );
}
