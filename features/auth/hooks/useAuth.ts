import { useGetMeQuery, useLogoutMutation } from '../authApi';

export function useAuth() {
  const { data: response, isLoading, isError } = useGetMeQuery();
  const [logoutMutation] = useLogoutMutation();

  const user = response?.data;

  const logout = async () => {
    try {
      await logoutMutation().unwrap();
    } catch {
      // Even if the API call fails, still redirect
    } finally {
      window.location.replace('/login');
    }
  };

  return {
    user,
    isLoading,
    isAuthenticated: !!user && !isError,
    logout,
  };
}